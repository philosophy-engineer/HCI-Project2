import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Copy, Ellipsis, FolderDown, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import type { DocumentBlock, DocumentPage } from "../../utils/pagination";
import { normalizeChatMarkdown } from "../../utils/markdownMath";

const PAGE_WHEEL_DEBOUNCE_MS = 260;
const PAGE_CONTENT_HEIGHT_SAFETY_PX = 12;
const DEFAULT_THUMBNAIL_PAPER_RATIO = 140 / 188;

interface DocumentBlockViewProps {
  block: DocumentBlock;
}

type PageRenderItem =
  | { kind: "user"; block: DocumentBlock }
  | { kind: "assistant"; blocks: DocumentBlock[] };

export interface PageConversationViewProps {
  documentPages: DocumentPage[];
  measurementBlocks: DocumentBlock[];
  pageIndex: number;
  pageDirection: "forward" | "backward";
  onNavigatePage: (nextPageIndex: number) => void;
  onAssistantAction: () => void;
  onPaginationMetricsChange: (payload: {
    metricsSignature: string;
    maxPageContentHeightPx: number;
    blockHeightsPx: Record<string, number>;
    assistantGroupHeightsPx: Record<string, number>;
  }) => void;
}

function AssistantActionGroup({ onAction }: { onAction: () => void }) {
  return (
    <div className="assistant-action-group" aria-label="assistant message actions">
      <button type="button" className="assistant-action-button" aria-label="Copy response" onClick={onAction}>
        <Copy className="h-4 w-4" />
      </button>
      <button type="button" className="assistant-action-button" aria-label="Export response" onClick={onAction}>
        <FolderDown className="h-4 w-4" />
      </button>
      <button type="button" className="assistant-action-button" aria-label="Regenerate response" onClick={onAction}>
        <RefreshCw className="h-4 w-4" />
      </button>
      <button type="button" className="assistant-action-button" aria-label="More actions" onClick={onAction}>
        <Ellipsis className="h-4 w-4" />
      </button>
    </div>
  );
}

function DocumentBlockView({
  block,
}: DocumentBlockViewProps) {
  if (block.role !== "user") {
    return null;
  }

  return (
    <div className="chat-message user-message document-user-message">
      <p>{block.content}</p>
    </div>
  );
}

function AssistantGroupView({
  blocks,
  showAssistantActions = false,
  onAssistantAction,
}: {
  blocks: DocumentBlock[];
  showAssistantActions?: boolean;
  onAssistantAction?: () => void;
}) {
  return (
    <section className="document-assistant-block">
      {blocks.map((block) => (
        <div className="markdown-response" key={block.id}>
          <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
            {normalizeChatMarkdown(block.content)}
          </ReactMarkdown>
        </div>
      ))}
      {showAssistantActions && onAssistantAction ? <AssistantActionGroup onAction={onAssistantAction} /> : null}
    </section>
  );
}

function MeasurementBlockView({ block }: { block: DocumentBlock }) {
  if (block.role === "user") {
    return (
      <div className="chat-message user-message document-user-message">
        <p>{block.content}</p>
      </div>
    );
  }

  return (
    <div className="markdown-response page-measurement-assistant-content">
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
        {normalizeChatMarkdown(block.content)}
      </ReactMarkdown>
    </div>
  );
}

function MeasurementAssistantGroupView({ blocks }: { blocks: DocumentBlock[] }) {
  return (
    <section className="document-assistant-block">
      {blocks.map((block) => (
        <div className="markdown-response" key={`measure-group-${block.id}`}>
          <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
            {normalizeChatMarkdown(block.content)}
          </ReactMarkdown>
        </div>
      ))}
    </section>
  );
}

function buildPageRenderItems(page?: DocumentPage) {
  if (!page) {
    return [] as PageRenderItem[];
  }

  const items: PageRenderItem[] = [];
  let assistantGroup: DocumentBlock[] = [];

  const flushAssistantGroup = () => {
    if (!assistantGroup.length) {
      return;
    }
    items.push({ kind: "assistant", blocks: assistantGroup });
    assistantGroup = [];
  };

  page.blocks.forEach((block) => {
    if (block.role === "assistant") {
      if (!assistantGroup.length || assistantGroup[0].sourceMessageIndex === block.sourceMessageIndex) {
        assistantGroup.push(block);
      } else {
        flushAssistantGroup();
        assistantGroup.push(block);
      }
      return;
    }

    flushAssistantGroup();
    items.push({ kind: "user", block });
  });

  flushAssistantGroup();
  return items;
}

export function PageConversationView({
  documentPages,
  measurementBlocks,
  pageIndex,
  pageDirection,
  onNavigatePage,
  onAssistantAction,
  onPaginationMetricsChange,
}: PageConversationViewProps) {
  const pageViewportRef = useRef<HTMLDivElement | null>(null);
  const pageSheetRef = useRef<HTMLDivElement | null>(null);
  const pageSheetContentRef = useRef<HTMLDivElement | null>(null);
  const pageThumbnailListRef = useRef<HTMLDivElement | null>(null);
  const pageThumbnailRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const measurementRootRef = useRef<HTMLDivElement | null>(null);
  const measurementSignatureRef = useRef("");
  const lastWheelNavigationAtRef = useRef(0);
  const [thumbnailPaperRatio, setThumbnailPaperRatio] = useState(DEFAULT_THUMBNAIL_PAPER_RATIO);
  const [thumbnailScale, setThumbnailScale] = useState(1);
  const [thumbnailCanvasSize, setThumbnailCanvasSize] = useState({ width: 1, height: 1 });
  const [thumbnailCanvasPadding, setThumbnailCanvasPadding] = useState({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  });
  const currentPage = documentPages[pageIndex];
  const measurementAssistantGroups = useMemo(() => {
    const groups = new Map<number, DocumentBlock[]>();
    measurementBlocks.forEach((block) => {
      if (block.role !== "assistant") {
        return;
      }
      const existing = groups.get(block.sourceMessageIndex);
      if (!existing) {
        groups.set(block.sourceMessageIndex, [block]);
        return;
      }
      existing.push(block);
    });
    return groups;
  }, [measurementBlocks]);
  const lastAssistantBlockIds = useMemo(() => {
    const lastByMessageIndex = new Map<number, string>();
    documentPages.forEach((page) => {
      page.blocks.forEach((block) => {
        if (block.role === "assistant") {
          lastByMessageIndex.set(block.sourceMessageIndex, block.id);
        }
      });
    });

    return new Set(lastByMessageIndex.values());
  }, [documentPages]);
  const pageRenderItems = useMemo(() => buildPageRenderItems(currentPage), [currentPage]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const targetTag = target?.tagName.toLowerCase();
      if (targetTag === "input" || targetTag === "textarea" || target?.isContentEditable) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        onNavigatePage(pageIndex + 1);
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onNavigatePage(pageIndex - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onNavigatePage, pageIndex]);

  useEffect(() => {
    const viewport = pageViewportRef.current;
    if (!viewport) {
      return;
    }

    const handleWheel = (event: WheelEvent) => {
      const dominantDelta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;

      if (Math.abs(dominantDelta) < 18) {
        return;
      }

      const now = Date.now();
      if (now - lastWheelNavigationAtRef.current < PAGE_WHEEL_DEBOUNCE_MS) {
        event.preventDefault();
        return;
      }

      lastWheelNavigationAtRef.current = now;
      event.preventDefault();
      onNavigatePage(pageIndex + (dominantDelta > 0 ? 1 : -1));
    };

    viewport.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      viewport.removeEventListener("wheel", handleWheel);
    };
  }, [onNavigatePage, pageIndex]);

  useEffect(() => {
    const sheet = pageSheetRef.current;
    const content = pageSheetContentRef.current;
    const measurementRoot = measurementRootRef.current;
    if (!sheet || !content || !measurementRoot) {
      return;
    }

    const updateMetrics = () => {
      const contentWidth = Math.max(1, content.clientWidth);
      const contentHeight = Math.max(1, content.clientHeight - PAGE_CONTENT_HEIGHT_SAFETY_PX);
      measurementRoot.style.width = `${contentWidth}px`;

      const blocks = Array.from(measurementRoot.querySelectorAll<HTMLElement>("[data-measure-block-id]"));
      const blockHeightsPx: Record<string, number> = {};
      blocks.forEach((element) => {
        const id = element.dataset.measureBlockId;
        if (!id) {
          return;
        }
        blockHeightsPx[id] = Math.ceil(element.getBoundingClientRect().height);
      });
      const groups = Array.from(measurementRoot.querySelectorAll<HTMLElement>("[data-measure-group-id]"));
      const assistantGroupHeightsPx: Record<string, number> = {};
      groups.forEach((element) => {
        const id = element.dataset.measureGroupId;
        if (!id) {
          return;
        }
        assistantGroupHeightsPx[id] = Math.ceil(element.getBoundingClientRect().height);
      });

      const signature = `${contentHeight}|${Object.entries(blockHeightsPx)
        .map(([id, px]) => `${id}:${px}`)
        .join(",")}|${Object.entries(assistantGroupHeightsPx)
        .map(([id, px]) => `${id}:${px}`)
        .join(",")}`;
      if (signature === measurementSignatureRef.current) {
        return;
      }
      measurementSignatureRef.current = signature;

      onPaginationMetricsChange({
        metricsSignature: signature,
        maxPageContentHeightPx: contentHeight,
        blockHeightsPx,
        assistantGroupHeightsPx,
      });
    };

    updateMetrics();
    const resizeObserver = new ResizeObserver(() => {
      window.requestAnimationFrame(updateMetrics);
    });
    resizeObserver.observe(sheet);
    resizeObserver.observe(content);

    return () => {
      resizeObserver.disconnect();
    };
  }, [measurementBlocks, measurementAssistantGroups, onPaginationMetricsChange, pageIndex]);

  useEffect(() => {
    const mainSheet = pageSheetRef.current;
    const thumbnailList = pageThumbnailListRef.current;
    if (!mainSheet || !thumbnailList) {
      return;
    }

    const updateThumbnailScale = () => {
      const mainRect = mainSheet.getBoundingClientRect();
      const sampleThumbnailContent = thumbnailList.querySelector<HTMLElement>(".page-thumbnail-content");

      if (!sampleThumbnailContent || mainRect.width <= 0 || mainRect.height <= 0) {
        return;
      }

      const thumbnailRect = sampleThumbnailContent.getBoundingClientRect();
      if (thumbnailRect.width <= 0 || thumbnailRect.height <= 0) {
        return;
      }

      setThumbnailCanvasSize((previous) => {
        const nextWidth = Math.ceil(mainRect.width);
        const nextHeight = Math.ceil(mainRect.height);
        if (previous.width === nextWidth && previous.height === nextHeight) {
          return previous;
        }
        return { width: nextWidth, height: nextHeight };
      });

      const mainSheetStyles = window.getComputedStyle(mainSheet);
      const nextPadding = {
        top: Math.max(0, Number.parseFloat(mainSheetStyles.paddingTop || "0")),
        right: Math.max(0, Number.parseFloat(mainSheetStyles.paddingRight || "0")),
        bottom: Math.max(0, Number.parseFloat(mainSheetStyles.paddingBottom || "0")),
        left: Math.max(0, Number.parseFloat(mainSheetStyles.paddingLeft || "0")),
      };
      setThumbnailCanvasPadding((previous) => {
        const isSame =
          Math.abs(previous.top - nextPadding.top) < 0.1 &&
          Math.abs(previous.right - nextPadding.right) < 0.1 &&
          Math.abs(previous.bottom - nextPadding.bottom) < 0.1 &&
          Math.abs(previous.left - nextPadding.left) < 0.1;
        if (isSame) {
          return previous;
        }
        return nextPadding;
      });

      const nextScale = Math.min(thumbnailRect.width / mainRect.width, thumbnailRect.height / mainRect.height);
      setThumbnailScale((previous) => {
        if (Math.abs(previous - nextScale) < 0.001) {
          return previous;
        }
        return nextScale;
      });
    };

    updateThumbnailScale();
    const resizeObserver = new ResizeObserver(() => {
      window.requestAnimationFrame(updateThumbnailScale);
    });
    resizeObserver.observe(mainSheet);
    resizeObserver.observe(thumbnailList);

    const sampleThumbnailContent = thumbnailList.querySelector<HTMLElement>(".page-thumbnail-content");
    if (sampleThumbnailContent) {
      resizeObserver.observe(sampleThumbnailContent);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [documentPages.length, pageIndex]);

  useEffect(() => {
    const sheet = pageSheetRef.current;
    if (!sheet) {
      return;
    }

    const updatePaperRatio = () => {
      const rect = sheet.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }

      const nextRatio = rect.width / rect.height;
      setThumbnailPaperRatio((previous) => {
        if (Math.abs(previous - nextRatio) < 0.001) {
          return previous;
        }
        return nextRatio;
      });
    };

    updatePaperRatio();
    const resizeObserver = new ResizeObserver(() => {
      window.requestAnimationFrame(updatePaperRatio);
    });
    resizeObserver.observe(sheet);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const activeThumbnail = pageThumbnailRefs.current.get(pageIndex);
    if (!activeThumbnail) {
      return;
    }

    activeThumbnail.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "auto",
    });
  }, [pageIndex, documentPages.length]);

  return (
    <div className="page-mode-stage">
      <div className="page-mode-layout">
        <div className="page-mode-main">
          <div className="page-mode-viewport" ref={pageViewportRef}>
            <div className="page-sheet" role="region" aria-label="Page preview" ref={pageSheetRef}>
              {currentPage ? (
                <div
                  ref={pageSheetContentRef}
                  className={`page-sheet-content ${
                    pageDirection === "forward" ? "page-motion-forward" : "page-motion-backward"
                  }`}
                >
                  {pageRenderItems.map((item) => {
                    if (item.kind === "user") {
                      return <DocumentBlockView key={item.block.id} block={item.block} />;
                    }

                    const lastGroupBlock = item.blocks[item.blocks.length - 1];
                    const showAssistantActions =
                      lastGroupBlock.streamState === "stable" && lastAssistantBlockIds.has(lastGroupBlock.id);

                    return (
                      <AssistantGroupView
                        key={item.blocks.map((block) => block.id).join("-")}
                        blocks={item.blocks}
                        showAssistantActions={showAssistantActions}
                        onAssistantAction={onAssistantAction}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="page-empty-state">표시할 문서 페이지가 없습니다.</div>
              )}
            </div>
          </div>
        </div>

        <aside
          className="page-thumbnail-panel"
          aria-label="페이지 썸네일"
          style={{ "--thumbnail-paper-ratio": `${thumbnailPaperRatio}` } as CSSProperties}
        >
          <div className="page-thumbnail-list" ref={pageThumbnailListRef}>
            {documentPages.map((page, index) => (
              <button
                type="button"
                key={page.id}
                className={`page-thumbnail-item ${index === pageIndex ? "active" : ""}`}
                onClick={() => onNavigatePage(index)}
                aria-label={`Page ${index + 1}`}
                aria-current={index === pageIndex ? "page" : undefined}
                ref={(node) => {
                  if (node) {
                    pageThumbnailRefs.current.set(index, node);
                    return;
                  }

                  pageThumbnailRefs.current.delete(index);
                }}
              >
                <div className="page-thumbnail-sheet">
                  <div className="page-thumbnail-content">
                    <div
                      className="page-thumbnail-scale-root"
                      style={
                        {
                          "--thumbnail-scale": `${thumbnailScale}`,
                          "--thumbnail-canvas-width": `${thumbnailCanvasSize.width}`,
                          "--thumbnail-canvas-height": `${thumbnailCanvasSize.height}`,
                          "--thumbnail-canvas-padding-top": `${thumbnailCanvasPadding.top}`,
                          "--thumbnail-canvas-padding-right": `${thumbnailCanvasPadding.right}`,
                          "--thumbnail-canvas-padding-bottom": `${thumbnailCanvasPadding.bottom}`,
                          "--thumbnail-canvas-padding-left": `${thumbnailCanvasPadding.left}`,
                        } as CSSProperties
                      }
                    >
                      <div className="page-thumbnail-canvas">
                        <div className="page-sheet-content">
                          {buildPageRenderItems(page).map((item) => {
                            if (item.kind === "user") {
                              return <DocumentBlockView key={`${page.id}-${item.block.id}`} block={item.block} />;
                            }

                            return (
                              <AssistantGroupView
                                key={`${page.id}-${item.blocks.map((block) => block.id).join("-")}`}
                                blocks={item.blocks}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <span className="page-thumbnail-number">{index + 1}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>
      <div className="page-measurement-root" ref={measurementRootRef} aria-hidden="true">
        {measurementBlocks.map((block) => (
          <div className="page-measurement-item" data-measure-block-id={block.id} key={`measure-${block.id}`}>
            <MeasurementBlockView block={block} />
          </div>
        ))}
        {Array.from(measurementAssistantGroups.entries()).map(([sourceMessageIndex, blocks]) => (
          <div
            className="page-measurement-item"
            data-measure-group-id={sourceMessageIndex}
            key={`measure-group-${sourceMessageIndex}`}
          >
            <MeasurementAssistantGroupView blocks={blocks} />
          </div>
        ))}
      </div>
    </div>
  );
}
