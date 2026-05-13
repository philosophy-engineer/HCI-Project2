import type { SidebarChatMessage } from "../types/chat";

const PAGE_CHAR_BUDGET = 2800;
const OVERSIZED_BLOCK_CHAR_BUDGET = 1900;
const ESTIMATED_LINE_HEIGHT_PX = 30;
const MIN_BLOCK_HEIGHT_PX = 44;
const ASSISTANT_MIN_BLOCK_HEIGHT_PX = 24;
const ASSISTANT_GROUP_GAP_PX = 7;
const BLOCK_MARGIN_PX = 14;
const ASSISTANT_GROUP_MARGIN_PX = 14;
const DEFAULT_ASSISTANT_GROUP_SCALE = 1;

export type DocumentBlockRole = "user" | "assistant";
export type DocumentBlockType = "question" | "content";

export interface DocumentBlock {
  id: string;
  role: DocumentBlockRole;
  blockType: DocumentBlockType;
  sourceMessageIndex: number;
  streamState: "stable" | "streaming";
  content: string;
}

export interface DocumentPage {
  id: string;
  pageIndex: number;
  blocks: DocumentBlock[];
  charCount: number;
  previewSnippet: string;
  sourceMessageIndices: number[];
}

export interface PaginationOptions {
  maxPageContentHeightPx?: number;
  blockHeightsPx?: Record<string, number>;
  assistantGroupHeightsPx?: Record<string, number>;
  targetFillRatio?: number;
}

function splitPlainTextBlocks(text: string) {
  return text
    .split(/\n\s*\n/g)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
}

function splitMarkdownBlocks(markdown: string) {
  const lines = markdown.split("\n");
  const blocks: string[] = [];
  let buffer: string[] = [];
  let inFence = false;

  for (const line of lines) {
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      buffer.push(line);
      continue;
    }

    if (!inFence && /^#{2,3}\s+/.test(line) && buffer.length) {
      blocks.push(buffer.join("\n").trim());
      buffer = [line];
      continue;
    }

    if (!inFence && line.trim() === "") {
      if (buffer.length) {
        blocks.push(buffer.join("\n").trim());
        buffer = [];
      }
      continue;
    }

    buffer.push(line);
  }

  if (buffer.length) {
    blocks.push(buffer.join("\n").trim());
  }

  return blocks.filter(Boolean);
}

function splitOversizedBlock(content: string) {
  if (content.length <= OVERSIZED_BLOCK_CHAR_BUDGET) {
    return [content];
  }

  const lines = content.split("\n");
  const chunks: string[] = [];
  let current: string[] = [];

  for (const line of lines) {
    const next = current.length ? `${current.join("\n")}\n${line}` : line;

    if (next.length > OVERSIZED_BLOCK_CHAR_BUDGET && current.length) {
      chunks.push(current.join("\n").trim());
      current = [line];
      continue;
    }

    current.push(line);
  }

  if (current.length) {
    chunks.push(current.join("\n").trim());
  }

  return chunks.filter(Boolean);
}

function splitBySentence(content: string) {
  const normalized = content.replace(/\n+/g, " ").trim();
  if (!normalized) {
    return [];
  }

  return normalized.split(/(?<=[.!?])\s+/).filter(Boolean);
}

function splitBlockForPageHeight(
  block: DocumentBlock,
  blockHeightPx: number,
  limitHeightPx: number,
): { block: DocumentBlock; heightPx: number }[] {
  if (blockHeightPx <= limitHeightPx || limitHeightPx <= 0) {
    return [{ block, heightPx: blockHeightPx }];
  }

  const targetRatio = Math.min(1, limitHeightPx / blockHeightPx);
  const roughChunkCharBudget = Math.max(120, Math.floor(block.content.length * targetRatio * 0.88));
  const lineUnits = block.content.split("\n");
  let segments = lineUnits.length > 1 ? lineUnits : splitBySentence(block.content);
  if (!segments.length) {
    segments = [block.content];
  }

  const chunks: string[] = [];
  let current = "";

  for (const segment of segments) {
    const next = current ? `${current}\n${segment}` : segment;
    if (next.length > roughChunkCharBudget && current) {
      chunks.push(current.trim());
      current = segment;
      continue;
    }
    current = next;
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  if (chunks.length <= 1) {
    chunks.length = 0;
    for (let index = 0; index < block.content.length; index += roughChunkCharBudget) {
      chunks.push(block.content.slice(index, index + roughChunkCharBudget));
    }
  }

  const safeChunks = chunks.filter(Boolean);
  if (!safeChunks.length) {
    return [{ block, heightPx: blockHeightPx }];
  }

  return safeChunks.map((content, index) => {
    const ratio = Math.max(0.12, content.length / Math.max(1, block.content.length));
    return {
      block: {
        ...block,
        id: `${block.id}-fit-${index}`,
        content,
      },
      heightPx: Math.max(MIN_BLOCK_HEIGHT_PX, Math.floor(blockHeightPx * ratio)),
    };
  });
}

function normalizePreviewText(text: string) {
  return text
    .replace(/`{1,3}/g, "")
    .replace(/[#>*_\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildPage(pageIndex: number, blocks: DocumentBlock[], charCount: number): DocumentPage {
  const previewSource = blocks.map((block) => block.content).join(" ");
  const previewSnippet = normalizePreviewText(previewSource).slice(0, 120) || `Page ${pageIndex + 1}`;
  const sourceMessageIndices = Array.from(new Set(blocks.map((block) => block.sourceMessageIndex)));

  return {
    id: `doc-page-${pageIndex}`,
    pageIndex,
    blocks,
    charCount,
    previewSnippet,
    sourceMessageIndices,
  };
}

function areBlocksEqual(left: DocumentBlock, right: DocumentBlock) {
  return (
    left.id === right.id &&
    left.role === right.role &&
    left.blockType === right.blockType &&
    left.sourceMessageIndex === right.sourceMessageIndex &&
    left.content === right.content
  );
}

function paginateFromIndex(
  allBlocks: DocumentBlock[],
  startIndex: number,
  lockedPages: DocumentPage[],
  options?: PaginationOptions,
): DocumentPage[] {
  const pages: DocumentPage[] = [...lockedPages];
  let currentBlocks: DocumentBlock[] = [];
  let currentChars = 0;
  let currentHeightPx = 0;

  const maxPageContentHeightPx = options?.maxPageContentHeightPx;
  const blockHeightsPx = options?.blockHeightsPx ?? {};
  const assistantGroupHeightsPx = options?.assistantGroupHeightsPx ?? {};
  const targetFillRatio = Math.min(0.99, Math.max(0.5, options?.targetFillRatio ?? 0.9));
  const useHeightPagination = typeof maxPageContentHeightPx === "number" && maxPageContentHeightPx > 0;
  const blocksById = new Map(allBlocks.map((block) => [block.id, block]));

  const resolveRawBlockHeight = (block: DocumentBlock) => {
    const measured = blockHeightsPx[block.id];
    if (typeof measured === "number" && Number.isFinite(measured) && measured > 0) {
      return measured;
    }
    const estimatedLines = Math.max(1, block.content.split("\n").length);
    const estimatedByChars = Math.ceil(block.content.length / 110);
    return Math.max(MIN_BLOCK_HEIGHT_PX, Math.max(estimatedLines, estimatedByChars) * ESTIMATED_LINE_HEIGHT_PX);
  };

  const assistantGroupScaleByMessage = new Map<number, number>();
  if (useHeightPagination) {
    const blockIdsByMessage = new Map<number, string[]>();
    allBlocks.forEach((block) => {
      if (block.role !== "assistant") {
        return;
      }
      const ids = blockIdsByMessage.get(block.sourceMessageIndex);
      if (!ids) {
        blockIdsByMessage.set(block.sourceMessageIndex, [block.id]);
        return;
      }
      ids.push(block.id);
    });

    blockIdsByMessage.forEach((ids, sourceMessageIndex) => {
      const measuredGroupHeight = assistantGroupHeightsPx[sourceMessageIndex];
      if (!(typeof measuredGroupHeight === "number" && measuredGroupHeight > 0)) {
        assistantGroupScaleByMessage.set(sourceMessageIndex, DEFAULT_ASSISTANT_GROUP_SCALE);
        return;
      }

      const contentHeight = ids.reduce((sum, id) => {
        const block = blocksById.get(id);
        if (!block) {
          return sum;
        }
        return sum + resolveRawBlockHeight(block);
      }, 0);
      const gapHeight = Math.max(0, ids.length - 1) * ASSISTANT_GROUP_GAP_PX;
      const nominalHeight = Math.max(1, contentHeight + gapHeight);
      assistantGroupScaleByMessage.set(
        sourceMessageIndex,
        Math.min(1.1, Math.max(0.5, measuredGroupHeight / nominalHeight)),
      );
    });
  }

  const getAssistantGroupScale = (sourceMessageIndex: number) =>
    assistantGroupScaleByMessage.get(sourceMessageIndex) ?? DEFAULT_ASSISTANT_GROUP_SCALE;

  const getLastCurrentBlock = () => currentBlocks[currentBlocks.length - 1];
  const isAssistantGroupStart = (block: DocumentBlock) => {
    if (block.role !== "assistant") {
      return false;
    }
    const last = getLastCurrentBlock();
    return !last || last.role !== "assistant" || last.sourceMessageIndex !== block.sourceMessageIndex;
  };

  const getEffectiveBlockHeight = (block: DocumentBlock, rawHeightPx: number, groupStart: boolean) => {
    if (block.role !== "assistant") {
      return rawHeightPx + BLOCK_MARGIN_PX;
    }

    const groupScale = getAssistantGroupScale(block.sourceMessageIndex);
    const scaledRawHeight = Math.max(ASSISTANT_MIN_BLOCK_HEIGHT_PX, Math.ceil(rawHeightPx * groupScale));
    const scaledGap = Math.ceil(ASSISTANT_GROUP_GAP_PX * groupScale);

    return scaledRawHeight + (groupStart ? ASSISTANT_GROUP_MARGIN_PX : scaledGap);
  };

  const finalizeCurrentPage = () => {
    pages.push(buildPage(pages.length, currentBlocks, currentChars));
    currentBlocks = [];
    currentChars = 0;
    currentHeightPx = 0;
  };

  for (let index = startIndex; index < allBlocks.length; index += 1) {
    const queue: DocumentBlock[] = [allBlocks[index]];

    while (queue.length) {
      const block = queue.shift();
      if (!block) {
        continue;
      }

      const blockLength = block.content.length;
      if (!useHeightPagination) {
        if (currentChars + blockLength > PAGE_CHAR_BUDGET && currentBlocks.length) {
          finalizeCurrentPage();
        }
        currentBlocks.push(block);
        currentChars += blockLength;
        continue;
      }

      const groupStart = isAssistantGroupStart(block);
      const rawHeight = resolveRawBlockHeight(block);
      const effectiveHeight = getEffectiveBlockHeight(block, rawHeight, groupStart);
      const availableHeight = Math.max(0, maxPageContentHeightPx - currentHeightPx);

      if (currentHeightPx + effectiveHeight <= maxPageContentHeightPx) {
        currentBlocks.push(block);
        currentChars += blockLength;
        currentHeightPx += effectiveHeight;
        continue;
      }

      if (!currentBlocks.length) {
        const splitLimit = Math.max(
          MIN_BLOCK_HEIGHT_PX,
          block.role === "assistant"
            ? Math.floor(maxPageContentHeightPx / getAssistantGroupScale(block.sourceMessageIndex)) -
                (groupStart ? 0 : ASSISTANT_GROUP_GAP_PX)
            : maxPageContentHeightPx,
        );
        const splitParts = splitBlockForPageHeight(block, rawHeight, splitLimit);
        if (splitParts.length <= 1) {
          currentBlocks.push(block);
          currentChars += blockLength;
          currentHeightPx += effectiveHeight;
          finalizeCurrentPage();
          continue;
        }

        queue.unshift(...splitParts.slice(1).map((part) => part.block));
        queue.unshift(splitParts[0].block);
        continue;
      }

      const currentFillRatio = currentHeightPx / maxPageContentHeightPx;
      const rawAvailableHeight = Math.max(
        0,
        block.role === "assistant"
          ? Math.floor(availableHeight / getAssistantGroupScale(block.sourceMessageIndex)) -
              (groupStart ? 0 : ASSISTANT_GROUP_GAP_PX)
          : availableHeight,
      );

      const minFillBlockHeight =
        block.role === "assistant" ? ASSISTANT_MIN_BLOCK_HEIGHT_PX : MIN_BLOCK_HEIGHT_PX;

      if (rawAvailableHeight >= minFillBlockHeight && currentFillRatio < targetFillRatio) {
        let adaptiveLimit = rawAvailableHeight;
        let selectedFirstSplit: DocumentBlock | null = null;
        let remainingSplits: DocumentBlock[] = [];

        for (let attempt = 0; attempt < 5 && adaptiveLimit >= minFillBlockHeight; attempt += 1) {
          const splitParts = splitBlockForPageHeight(block, rawHeight, adaptiveLimit);
          if (splitParts.length <= 1) {
            break;
          }

          const firstSplit = splitParts[0].block;
          const firstRawHeight = resolveRawBlockHeight(firstSplit);
          const firstEffectiveHeight = getEffectiveBlockHeight(firstSplit, firstRawHeight, groupStart);

          if (currentHeightPx + firstEffectiveHeight <= maxPageContentHeightPx) {
            selectedFirstSplit = firstSplit;
            remainingSplits = splitParts.slice(1).map((part) => part.block);
            break;
          }

          adaptiveLimit = Math.floor(adaptiveLimit * 0.82);
        }

        if (selectedFirstSplit) {
          currentBlocks.push(selectedFirstSplit);
          currentChars += selectedFirstSplit.content.length;
          currentHeightPx += getEffectiveBlockHeight(
            selectedFirstSplit,
            resolveRawBlockHeight(selectedFirstSplit),
            groupStart,
          );
          finalizeCurrentPage();
          queue.unshift(...remainingSplits);
          continue;
        }
      }

      finalizeCurrentPage();
      queue.unshift(block);
    }
  }

  if (currentBlocks.length || !pages.length) {
    pages.push(buildPage(pages.length, currentBlocks, currentChars));
  }

  return pages;
}

export function prepareDocumentBlocksForPagination(blocks: DocumentBlock[]): DocumentBlock[] {
  const prepared: DocumentBlock[] = [];

  blocks.forEach((block) => {
    const blockParts = splitOversizedBlock(block.content).map((part, partIndex) => ({
      ...block,
      id: `${block.id}-part-${partIndex}`,
      content: part,
    }));
    prepared.push(...blockParts);
  });

  return prepared;
}

export function buildConversationDocumentBlocks(
  messages: SidebarChatMessage[],
  isStreaming: boolean,
): DocumentBlock[] {
  const blocks: DocumentBlock[] = [];

  messages.forEach((message, messageIndex) => {
    if (message.role === "user") {
      const questionBlocks = splitPlainTextBlocks(message.content.trim());
      if (!questionBlocks.length) {
        questionBlocks.push(message.content.trim() || " ");
      }

      questionBlocks.forEach((content, blockIndex) => {
        blocks.push({
          id: `m${messageIndex}-u-${blockIndex}`,
          role: "user",
          blockType: "question",
          sourceMessageIndex: messageIndex,
          streamState: "stable",
          content,
        });
      });

      return;
    }

    const assistantBlocks = splitMarkdownBlocks(message.content.trim());
    if (!assistantBlocks.length) {
      assistantBlocks.push(message.content.trim() || " ");
    }

    const isStreamingMessage = isStreaming && messageIndex === messages.length - 1;

    assistantBlocks.forEach((content, blockIndex) => {
      blocks.push({
        id: `m${messageIndex}-a-${blockIndex}`,
        role: "assistant",
        blockType: "content",
        sourceMessageIndex: messageIndex,
        streamState: isStreamingMessage ? "streaming" : "stable",
        content,
      });
    });
  });

  return blocks;
}

export function paginateConversationDocument(
  blocks: DocumentBlock[],
  previousPages: DocumentPage[] = [],
  options?: PaginationOptions,
): DocumentPage[] {
  if (!blocks.length) {
    return [];
  }

  if (!previousPages.length) {
    return paginateFromIndex(blocks, 0, [], options);
  }

  const lockedPages = previousPages.slice(0, -1);
  const lockedBlocks = lockedPages.flatMap((page) => page.blocks);

  if (lockedBlocks.length > blocks.length) {
    return paginateFromIndex(blocks, 0, [], options);
  }

  for (let index = 0; index < lockedBlocks.length; index += 1) {
    if (!areBlocksEqual(lockedBlocks[index], blocks[index])) {
      return paginateFromIndex(blocks, 0, [], options);
    }
  }

  return paginateFromIndex(blocks, lockedBlocks.length, lockedPages, options);
}
