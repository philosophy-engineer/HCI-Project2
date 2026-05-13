import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { PromptComposer } from "../PromptComposer";
import type { SidebarChat, SidebarChatMessage } from "../../types/chat";
import type { PreviewMode } from "../../types/ui";
import {
  buildConversationDocumentBlocks,
  paginateConversationDocument,
  prepareDocumentBlocksForPagination,
  type PaginationOptions,
  type DocumentPage,
} from "../../utils/pagination";
import { PageConversationView } from "./PageConversationView";
import { ScrollConversationView } from "./ScrollConversationView";

const STREAM_INTERVAL_MS = 10;
const STREAM_CHARS_PER_TICK = 10;

interface ChatHomeProps {
  previewMode: PreviewMode;
  selectedChat?: SidebarChat;
}

interface ModalState {
  title: string;
  detail: string;
}

function findInitialTurn(messages: SidebarChatMessage[]) {
  const firstUserIndex = messages.findIndex((message) => message.role === "user");
  if (firstUserIndex === -1) {
    return {
      initialMessages: [] as SidebarChatMessage[],
      nextAssistantCursor: 0,
    };
  }

  const firstAssistantIndex = messages.findIndex(
    (message, index) => index > firstUserIndex && message.role === "assistant",
  );

  if (firstAssistantIndex === -1) {
    return {
      initialMessages: [messages[firstUserIndex]],
      nextAssistantCursor: firstUserIndex + 1,
    };
  }

  return {
    initialMessages: [messages[firstUserIndex], messages[firstAssistantIndex]],
    nextAssistantCursor: firstAssistantIndex + 1,
  };
}

function findNextAssistantIndex(messages: SidebarChatMessage[], startIndex: number) {
  for (let index = Math.max(0, startIndex); index < messages.length; index += 1) {
    if (messages[index].role === "assistant") {
      return index;
    }
  }

  return -1;
}

function findAssistantAnchorMessageIndex(renderedMessages: SidebarChatMessage[], page?: DocumentPage) {
  if (!page) {
    return null;
  }

  for (let index = page.sourceMessageIndices.length - 1; index >= 0; index -= 1) {
    const messageIndex = page.sourceMessageIndices[index];
    if (renderedMessages[messageIndex]?.role === "assistant") {
      return messageIndex;
    }
  }

  return null;
}

export function ChatHome({ previewMode, selectedChat }: ChatHomeProps) {
  const [renderedMessages, setRenderedMessages] = useState<SidebarChatMessage[]>([]);
  const [nextAssistantCursor, setNextAssistantCursor] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [showJumpToStreaming, setShowJumpToStreaming] = useState(false);
  const [streamingBottomBuffer, setStreamingBottomBuffer] = useState(0);
  const [isAutoCentering, setIsAutoCentering] = useState(false);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageDirection, setPageDirection] = useState<"forward" | "backward">("forward");
  const [pageStreamingTargetIndex, setPageStreamingTargetIndex] = useState<number | null>(null);
  const [pendingScrollToMessageIndex, setPendingScrollToMessageIndex] = useState<number | null>(null);
  const [documentPages, setDocumentPages] = useState<DocumentPage[]>([]);
  const [paginationOptions, setPaginationOptions] = useState<PaginationOptions | null>(null);
  const [paginationMetricsSignature, setPaginationMetricsSignature] = useState("");

  const streamingTimerRef = useRef<number | null>(null);
  const autoCenteringTimeoutRef = useRef<number | null>(null);
  const conversationScrollRef = useRef<HTMLDivElement | null>(null);
  const streamingTailRef = useRef<HTMLSpanElement | null>(null);
  const shouldCenterOnStreamStartRef = useRef(false);
  const isAutoCenteringRef = useRef(false);
  const assistantMessageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const previousPreviewModeRef = useRef(previewMode);
  const previousPaginationSignatureRef = useRef("");

  const documentBlocks = useMemo(
    () => buildConversationDocumentBlocks(renderedMessages, isStreaming),
    [renderedMessages, isStreaming],
  );
  const paginationBlocks = useMemo(
    () => prepareDocumentBlocksForPagination(documentBlocks),
    [documentBlocks],
  );

  const messagePageIndicesMap = useMemo(() => {
    const indicesMap = new Map<number, number[]>();

    documentPages.forEach((page, index) => {
      page.sourceMessageIndices.forEach((messageIndex) => {
        const existing = indicesMap.get(messageIndex);
        if (!existing) {
          indicesMap.set(messageIndex, [index]);
          return;
        }
        if (existing[existing.length - 1] !== index) {
          existing.push(index);
        }
      });
    });

    return indicesMap;
  }, [documentPages]);

  const stopStreaming = useCallback(() => {
    if (streamingTimerRef.current !== null) {
      window.clearInterval(streamingTimerRef.current);
      streamingTimerRef.current = null;
    }
    if (autoCenteringTimeoutRef.current !== null) {
      window.clearTimeout(autoCenteringTimeoutRef.current);
      autoCenteringTimeoutRef.current = null;
    }
    isAutoCenteringRef.current = false;
    setIsAutoCentering(false);
    setIsStreaming(false);
  }, []);

  const navigateToPage = useCallback(
    (nextPageIndex: number) => {
      if (!documentPages.length) {
        setPageIndex(0);
        return;
      }

      const clamped = Math.min(Math.max(0, nextPageIndex), documentPages.length - 1);
      setPageDirection((previousDirection) => {
        if (clamped > pageIndex) {
          return "forward";
        }
        if (clamped < pageIndex) {
          return "backward";
        }
        return previousDirection;
      });
      setPageIndex(clamped);
    },
    [documentPages.length, pageIndex],
  );

  const registerAssistantMessageRef = useCallback((messageIndex: number, node: HTMLDivElement | null) => {
    if (node) {
      assistantMessageRefs.current.set(messageIndex, node);
      return;
    }

    assistantMessageRefs.current.delete(messageIndex);
  }, []);

  const findPageIndexNearViewportCenter = useCallback(() => {
    const container = conversationScrollRef.current;
    if (!container || !documentPages.length) {
      return null;
    }

    const containerRect = container.getBoundingClientRect();
    const centerY = containerRect.top + containerRect.height / 2;

    let nearestMessageIndex: number | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;
    let nearestRatio = 0;

    assistantMessageRefs.current.forEach((node, messageIndex) => {
      const rect = node.getBoundingClientRect();
      if (rect.height <= 0) {
        return;
      }

      const midpoint = rect.top + rect.height / 2;
      const distance = Math.abs(midpoint - centerY);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestMessageIndex = messageIndex;
        nearestRatio = Math.min(Math.max((centerY - rect.top) / rect.height, 0), 0.999);
      }
    });

    if (nearestMessageIndex === null) {
      return null;
    }

    const pageIndices = messagePageIndicesMap.get(nearestMessageIndex);
    if (!pageIndices?.length) {
      return null;
    }

    const pageOffset = Math.min(pageIndices.length - 1, Math.floor(nearestRatio * pageIndices.length));
    return pageIndices[pageOffset];
  }, [documentPages.length, messagePageIndicesMap]);

  const centerStreamingTail = useCallback((behavior: ScrollBehavior) => {
    const scrollContainer = conversationScrollRef.current;
    const streamingTailElement = streamingTailRef.current;

    if (!scrollContainer || !streamingTailElement) {
      return false;
    }

    const containerRect = scrollContainer.getBoundingClientRect();
    const containerStyles = window.getComputedStyle(scrollContainer);
    const paddingTop = Number.parseFloat(containerStyles.paddingTop || "0");
    const paddingBottom = Number.parseFloat(containerStyles.paddingBottom || "0");
    const targetRect = streamingTailElement.getBoundingClientRect();
    const targetTopInContainer = scrollContainer.scrollTop + (targetRect.top - containerRect.top);
    const readableHeight = Math.max(1, scrollContainer.clientHeight - paddingTop - paddingBottom);
    const targetCenterTop = targetTopInContainer - (paddingTop + readableHeight / 2) + targetRect.height / 2;
    const maxTop = Math.max(0, scrollContainer.scrollHeight - scrollContainer.clientHeight);
    const nextTop = Math.min(Math.max(0, targetCenterTop), maxTop);

    scrollContainer.scrollTo({
      top: nextTop,
      behavior,
    });

    return true;
  }, []);

  const updateStreamingVisibility = useCallback(() => {
    if (previewMode !== "scroll") {
      return;
    }

    if (!isStreaming) {
      setShowJumpToStreaming(false);
      return;
    }
    if (isAutoCenteringRef.current || isAutoCentering) {
      setShowJumpToStreaming(false);
      return;
    }

    const scrollContainer = conversationScrollRef.current;
    const streamingTailElement = streamingTailRef.current;

    if (!scrollContainer || !streamingTailElement) {
      setShowJumpToStreaming(false);
      return;
    }

    const containerRect = scrollContainer.getBoundingClientRect();
    const targetRect = streamingTailElement.getBoundingClientRect();
    const isVisible = targetRect.bottom > containerRect.top && targetRect.top < containerRect.bottom;

    setShowJumpToStreaming(!isVisible);
  }, [previewMode, isStreaming, isAutoCentering]);

  const updateStreamingBottomBuffer = useCallback(() => {
    if (previewMode !== "scroll" || !isStreaming) {
      setStreamingBottomBuffer(0);
      return;
    }

    const scrollContainer = conversationScrollRef.current;
    if (!scrollContainer) {
      return;
    }

    const containerStyles = window.getComputedStyle(scrollContainer);
    const paddingTop = Number.parseFloat(containerStyles.paddingTop || "0");
    const paddingBottom = Number.parseFloat(containerStyles.paddingBottom || "0");
    const readableHeight = Math.max(1, scrollContainer.clientHeight - paddingTop - paddingBottom);
    setStreamingBottomBuffer(Math.ceil(readableHeight / 2));
  }, [previewMode, isStreaming]);

  const handlePaginationMetricsChange = useCallback(
    (payload: {
      metricsSignature: string;
      maxPageContentHeightPx: number;
      blockHeightsPx: Record<string, number>;
      assistantGroupHeightsPx: Record<string, number>;
    }) => {
      setPaginationMetricsSignature(payload.metricsSignature);
      setPaginationOptions((previous) => {
        const previousHeight = previous?.maxPageContentHeightPx ?? 0;
        const nextHeight = payload.maxPageContentHeightPx;
        if (previousHeight !== nextHeight) {
          return {
            maxPageContentHeightPx: nextHeight,
            blockHeightsPx: payload.blockHeightsPx,
            assistantGroupHeightsPx: payload.assistantGroupHeightsPx,
            targetFillRatio: 0.99,
          };
        }

        const previousHeights = previous?.blockHeightsPx ?? {};
        const prevEntries = Object.entries(previousHeights);
        const nextEntries = Object.entries(payload.blockHeightsPx);
        if (prevEntries.length !== nextEntries.length) {
          return {
            maxPageContentHeightPx: nextHeight,
            blockHeightsPx: payload.blockHeightsPx,
            assistantGroupHeightsPx: payload.assistantGroupHeightsPx,
            targetFillRatio: 0.99,
          };
        }

        for (const [id, px] of nextEntries) {
          if (previousHeights[id] !== px) {
            return {
              maxPageContentHeightPx: nextHeight,
              blockHeightsPx: payload.blockHeightsPx,
              assistantGroupHeightsPx: payload.assistantGroupHeightsPx,
              targetFillRatio: 0.99,
            };
          }
        }

        const previousGroupHeights = previous?.assistantGroupHeightsPx ?? {};
        const previousGroupEntries = Object.entries(previousGroupHeights);
        const nextGroupEntries = Object.entries(payload.assistantGroupHeightsPx);
        if (previousGroupEntries.length !== nextGroupEntries.length) {
          return {
            maxPageContentHeightPx: nextHeight,
            blockHeightsPx: payload.blockHeightsPx,
            assistantGroupHeightsPx: payload.assistantGroupHeightsPx,
            targetFillRatio: 0.99,
          };
        }

        for (const [id, px] of nextGroupEntries) {
          if (previousGroupHeights[id] !== px) {
            return {
              maxPageContentHeightPx: nextHeight,
              blockHeightsPx: payload.blockHeightsPx,
              assistantGroupHeightsPx: payload.assistantGroupHeightsPx,
              targetFillRatio: 0.99,
            };
          }
        }

        return previous;
      });
    },
    [],
  );

  useEffect(() => {
    const shouldRebuildAll =
      Boolean(paginationOptions) && paginationMetricsSignature !== previousPaginationSignatureRef.current;

    setDocumentPages((previousPages) =>
      paginateConversationDocument(
        paginationBlocks,
        shouldRebuildAll ? [] : previousPages,
        paginationOptions ?? undefined,
      ),
    );

    if (shouldRebuildAll) {
      previousPaginationSignatureRef.current = paginationMetricsSignature;
    }
  }, [paginationBlocks, paginationOptions, paginationMetricsSignature]);

  useEffect(() => {
    stopStreaming();
    setModal(null);
    setShowJumpToStreaming(false);
    setStreamingBottomBuffer(0);
    setPageIndex(0);
    setPageDirection("forward");
    setPageStreamingTargetIndex(null);
    setPendingScrollToMessageIndex(null);
    setDocumentPages([]);
    setPaginationOptions(null);
    setPaginationMetricsSignature("");
    previousPaginationSignatureRef.current = "";

    if (!selectedChat) {
      setRenderedMessages([]);
      setNextAssistantCursor(0);
      return;
    }

    const { initialMessages, nextAssistantCursor: initialCursor } = findInitialTurn(selectedChat.messages);
    setRenderedMessages(initialMessages);
    setNextAssistantCursor(initialCursor);
  }, [selectedChat, stopStreaming]);

  useEffect(() => {
    return () => {
      if (streamingTimerRef.current !== null) {
        window.clearInterval(streamingTimerRef.current);
      }
      if (autoCenteringTimeoutRef.current !== null) {
        window.clearTimeout(autoCenteringTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setPageIndex((previous) => {
      if (!documentPages.length) {
        return 0;
      }
      return Math.min(previous, documentPages.length - 1);
    });
  }, [documentPages.length]);

  useEffect(() => {
    const previousMode = previousPreviewModeRef.current;
    if (previousMode === previewMode) {
      return;
    }

    if (previewMode === "page") {
      const syncedPageIndex = findPageIndexNearViewportCenter();
      if (syncedPageIndex !== null) {
        navigateToPage(syncedPageIndex);
      }
    } else {
      const currentPage = documentPages[pageIndex];
      const anchorMessageIndex = findAssistantAnchorMessageIndex(renderedMessages, currentPage);

      if (anchorMessageIndex !== null) {
        setPendingScrollToMessageIndex(anchorMessageIndex);
      }
    }

    previousPreviewModeRef.current = previewMode;
  }, [
    previewMode,
    documentPages,
    findPageIndexNearViewportCenter,
    navigateToPage,
    pageIndex,
    renderedMessages,
  ]);

  useEffect(() => {
    if (previewMode !== "scroll" || pendingScrollToMessageIndex === null) {
      return;
    }

    const requestId = window.requestAnimationFrame(() => {
      const target = assistantMessageRefs.current.get(pendingScrollToMessageIndex);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      setPendingScrollToMessageIndex(null);
    });

    return () => {
      window.cancelAnimationFrame(requestId);
    };
  }, [pendingScrollToMessageIndex, previewMode]);

  useEffect(() => {
    updateStreamingVisibility();
  }, [renderedMessages, isStreaming, updateStreamingVisibility]);

  useEffect(() => {
    if (previewMode !== "scroll") {
      return;
    }

    if (!isStreaming || !shouldCenterOnStreamStartRef.current || streamingBottomBuffer <= 0) {
      return;
    }

    isAutoCenteringRef.current = true;
    setIsAutoCentering(true);
    setShowJumpToStreaming(false);
    const moved = centerStreamingTail("smooth");
    if (!moved) {
      isAutoCenteringRef.current = false;
      setIsAutoCentering(false);
      return;
    }

    shouldCenterOnStreamStartRef.current = false;
    if (autoCenteringTimeoutRef.current !== null) {
      window.clearTimeout(autoCenteringTimeoutRef.current);
    }
    autoCenteringTimeoutRef.current = window.setTimeout(() => {
      isAutoCenteringRef.current = false;
      setIsAutoCentering(false);
      updateStreamingVisibility();
    }, 420);
  }, [
    previewMode,
    isStreaming,
    renderedMessages,
    streamingBottomBuffer,
    centerStreamingTail,
    updateStreamingVisibility,
  ]);

  useEffect(() => {
    updateStreamingBottomBuffer();
  }, [isStreaming, renderedMessages, updateStreamingBottomBuffer]);

  useEffect(() => {
    if (previewMode !== "page") {
      return;
    }

    if (!isStreaming) {
      setPageStreamingTargetIndex(null);
      setShowJumpToStreaming(false);
      return;
    }

    if (!documentPages.length) {
      setPageStreamingTargetIndex(null);
      setShowJumpToStreaming(false);
      return;
    }

    const targetIndex = documentPages.length - 1;
    setPageStreamingTargetIndex(targetIndex);
    setShowJumpToStreaming(targetIndex !== pageIndex);
  }, [previewMode, isStreaming, documentPages.length, pageIndex]);

  function openModal(title: string, detail: string) {
    setModal({ title, detail });
  }

  function closeModal() {
    setModal(null);
  }

  function handleAssistantActionClick() {
    openModal(
      "아직 구현되지 않았습니다.",
      "해당 버튼 기능은 아직 연결되지 않았습니다. 지금은 UI 반응만 제공됩니다.",
    );
  }

  function handleJumpToStreaming() {
    if (previewMode === "page") {
      if (pageStreamingTargetIndex !== null) {
        navigateToPage(pageStreamingTargetIndex);
      }
      return;
    }

    centerStreamingTail("smooth");
  }

  function handleSubmitPrompt(promptText: string) {
    if (isStreaming) {
      return;
    }

    if (!selectedChat) {
      openModal("지금은 LLM 연동이 되지 않았습니다.", "선택된 기록 대화가 없습니다.");
      return;
    }

    const assistantIndex = findNextAssistantIndex(selectedChat.messages, nextAssistantCursor);
    if (assistantIndex === -1) {
      openModal("지금은 LLM 연동이 되지 않았습니다.", "기록된 데이터가 끝났습니다.");
      return;
    }

    const assistantMessage = selectedChat.messages[assistantIndex];
    let currentCharIndex = 0;

    if (previewMode === "scroll") {
      shouldCenterOnStreamStartRef.current = true;
      isAutoCenteringRef.current = true;
      setIsAutoCentering(true);
    } else {
      shouldCenterOnStreamStartRef.current = false;
      isAutoCenteringRef.current = false;
      setIsAutoCentering(false);
    }

    setShowJumpToStreaming(false);
    setIsStreaming(true);
    setRenderedMessages((previous) => [
      ...previous,
      { role: "user", content: promptText },
      { role: "assistant", content: "" },
    ]);

    streamingTimerRef.current = window.setInterval(() => {
      currentCharIndex += STREAM_CHARS_PER_TICK;
      const nextText = assistantMessage.content.slice(0, currentCharIndex);

      setRenderedMessages((previous) => {
        if (!previous.length) {
          return previous;
        }

        const nextMessages = [...previous];
        const lastIndex = nextMessages.length - 1;

        if (nextMessages[lastIndex]?.role !== "assistant") {
          return previous;
        }

        nextMessages[lastIndex] = {
          ...nextMessages[lastIndex],
          content: nextText,
        };

        return nextMessages;
      });

      if (currentCharIndex >= assistantMessage.content.length) {
        if (streamingTimerRef.current !== null) {
          window.clearInterval(streamingTimerRef.current);
          streamingTimerRef.current = null;
        }
        if (autoCenteringTimeoutRef.current !== null) {
          window.clearTimeout(autoCenteringTimeoutRef.current);
          autoCenteringTimeoutRef.current = null;
        }
        isAutoCenteringRef.current = false;
        setIsAutoCentering(false);
        setPageStreamingTargetIndex(null);
        setNextAssistantCursor(assistantIndex + 1);
        setIsStreaming(false);
      }
    }, STREAM_INTERVAL_MS);
  }

  const modalLayer = modal ? (
    <div className="modal-backdrop" role="presentation">
      <div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="global-modal-title">
        <h2 id="global-modal-title">{modal.title}</h2>
        <p>{modal.detail}</p>
        <button type="button" className="primary-button" onClick={closeModal}>
          확인
        </button>
      </div>
    </div>
  ) : null;

  if (selectedChat) {
    return (
      <>
        <div className={`chat-conversation ${previewMode === "page" ? "chat-conversation-page" : ""}`}>
          <div className="conversation-content-area">
            {previewMode === "scroll" ? (
              <ScrollConversationView
                selectedChatId={selectedChat.id}
                renderedMessages={renderedMessages}
                isStreaming={isStreaming}
                streamingBottomBuffer={streamingBottomBuffer}
                conversationScrollRef={conversationScrollRef}
                streamingTailRef={streamingTailRef}
                registerAssistantMessageRef={registerAssistantMessageRef}
                onAssistantAction={handleAssistantActionClick}
                onScrollVisibilityCheck={updateStreamingVisibility}
                onStreamingResize={updateStreamingBottomBuffer}
              />
            ) : (
              <PageConversationView
                documentPages={documentPages}
                measurementBlocks={paginationBlocks}
                pageIndex={pageIndex}
                pageDirection={pageDirection}
                onNavigatePage={navigateToPage}
                onAssistantAction={handleAssistantActionClick}
                onPaginationMetricsChange={handlePaginationMetricsChange}
              />
            )}

            {showJumpToStreaming && !(previewMode === "scroll" && isAutoCentering) ? (
              <div className="jump-streaming-wrapper">
                <button type="button" className="jump-streaming-button" onClick={handleJumpToStreaming}>
                  <ArrowDown className="h-4 w-4" />
                  스트리밍 위치로 이동
                </button>
              </div>
            ) : null}
          </div>

          <div className="conversation-composer">
            <PromptComposer
              placeholder="HCI 연구 프로토타입에 메시지 보내기"
              onSubmitPrompt={handleSubmitPrompt}
              disabled={isStreaming}
            />
          </div>
        </div>

        {modalLayer}
      </>
    );
  }

  return (
    <>
      <div className="chat-home">
        <div className="chat-home-inner">
          <h1>지금 무슨 생각을 하시나요?</h1>
          <p className="chat-home-subtitle">
            현재 프리뷰 모드는 {previewMode === "scroll" ? "연속스크롤" : "페이지"}입니다.
          </p>

          <div className="chat-home-composer">
            <PromptComposer
              placeholder="HCI 연구 프로토타입에 메시지 보내기"
              onSubmitPrompt={handleSubmitPrompt}
            />
          </div>
        </div>
      </div>

      {modalLayer}
    </>
  );
}
