import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, FolderDown, RefreshCw, Ellipsis, ArrowDown } from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { PromptComposer } from "./PromptComposer";
import type { SidebarChat, SidebarChatMessage } from "../types/chat";
import type { PreviewMode } from "../types/ui";
import { normalizeChatMarkdown } from "../utils/markdownMath";

const STREAM_INTERVAL_MS = 18;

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

export function ChatHome({ previewMode, selectedChat }: ChatHomeProps) {
  const [renderedMessages, setRenderedMessages] = useState<SidebarChatMessage[]>([]);
  const [nextAssistantCursor, setNextAssistantCursor] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [showJumpToStreaming, setShowJumpToStreaming] = useState(false);
  const [streamingBottomBuffer, setStreamingBottomBuffer] = useState(0);
  const [isAutoCentering, setIsAutoCentering] = useState(false);
  const [modal, setModal] = useState<ModalState | null>(null);
  const streamingTimerRef = useRef<number | null>(null);
  const autoCenteringTimeoutRef = useRef<number | null>(null);
  const conversationScrollRef = useRef<HTMLDivElement | null>(null);
  const streamingTailRef = useRef<HTMLSpanElement | null>(null);
  const shouldCenterOnStreamStartRef = useRef(false);
  const isAutoCenteringRef = useRef(false);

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

  useEffect(() => {
    stopStreaming();
    setModal(null);
    setShowJumpToStreaming(false);
    setStreamingBottomBuffer(0);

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

  const updateStreamingVisibility = useCallback(() => {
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
  }, [isStreaming, isAutoCentering]);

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

  const updateStreamingBottomBuffer = useCallback(() => {
    if (!isStreaming) {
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
  }, [isStreaming]);

  useEffect(() => {
    updateStreamingVisibility();
  }, [renderedMessages, isStreaming, updateStreamingVisibility]);

  useEffect(() => {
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
  }, [isStreaming, renderedMessages, streamingBottomBuffer, centerStreamingTail, updateStreamingVisibility]);

  useEffect(() => {
    updateStreamingBottomBuffer();
  }, [isStreaming, renderedMessages, updateStreamingBottomBuffer]);

  useEffect(() => {
    if (!isStreaming) {
      return;
    }

    const handleResize = () => {
      updateStreamingBottomBuffer();
      updateStreamingVisibility();
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [isStreaming, updateStreamingBottomBuffer, updateStreamingVisibility]);

  useEffect(() => {
    const scrollContainer = conversationScrollRef.current;
    if (!scrollContainer) {
      return;
    }

    const handleScroll = () => {
      updateStreamingVisibility();
    };

    scrollContainer.addEventListener("scroll", handleScroll);
    return () => {
      scrollContainer.removeEventListener("scroll", handleScroll);
    };
  }, [updateStreamingVisibility]);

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

    shouldCenterOnStreamStartRef.current = true;
    isAutoCenteringRef.current = true;
    setIsAutoCentering(true);
    setShowJumpToStreaming(false);
    setIsStreaming(true);
    setRenderedMessages((previous) => [
      ...previous,
      { role: "user", content: promptText },
      { role: "assistant", content: "" },
    ]);

    streamingTimerRef.current = window.setInterval(() => {
      currentCharIndex += 1;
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
        <div className="chat-conversation">
          <div className="conversation-scroll" ref={conversationScrollRef}>
            <div className="conversation-inner">
              {renderedMessages.map((message, index) => (
                <div
                  className={`chat-message ${message.role === "user" ? "user-message" : "assistant-message"}`}
                  key={`${selectedChat.id}-${message.role}-${index}`}
                >
                  {message.role === "user" ? (
                    <p>{message.content}</p>
                  ) : (
                    <>
                      <div className="markdown-response">
                        <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                          {normalizeChatMarkdown(message.content)}
                        </ReactMarkdown>
                        {isStreaming && index === renderedMessages.length - 1 ? (
                          <span className="streaming-tail-anchor" ref={streamingTailRef} aria-hidden="true" />
                        ) : null}
                      </div>

                      {!(isStreaming && index === renderedMessages.length - 1) ? (
                        <div className="assistant-action-group" aria-label="assistant message actions">
                          <button
                            type="button"
                            className="assistant-action-button"
                            aria-label="Copy response"
                            onClick={handleAssistantActionClick}
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            className="assistant-action-button"
                            aria-label="Export response"
                            onClick={handleAssistantActionClick}
                          >
                            <FolderDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            className="assistant-action-button"
                            aria-label="Regenerate response"
                            onClick={handleAssistantActionClick}
                          >
                            <RefreshCw className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            className="assistant-action-button"
                            aria-label="More actions"
                            onClick={handleAssistantActionClick}
                          >
                            <Ellipsis className="h-4 w-4" />
                          </button>
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              ))}
              {isStreaming ? (
                <div
                  className="streaming-center-buffer"
                  style={{ height: `${streamingBottomBuffer}px` }}
                  aria-hidden="true"
                />
              ) : null}
            </div>
          </div>

          <div className="conversation-composer">
            {showJumpToStreaming && !isAutoCentering ? (
              <div className="jump-streaming-wrapper">
                <button type="button" className="jump-streaming-button" onClick={handleJumpToStreaming}>
                  <ArrowDown className="h-4 w-4" />
                  스트리밍 위치로 이동
                </button>
              </div>
            ) : null}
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
