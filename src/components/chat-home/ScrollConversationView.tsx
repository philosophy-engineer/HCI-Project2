import { useEffect, type RefObject } from "react";
import type { SidebarChatMessage } from "../../types/chat";
import { ConversationMessage } from "./ConversationMessage";

export interface ScrollConversationViewProps {
  selectedChatId: string;
  renderedMessages: SidebarChatMessage[];
  isStreaming: boolean;
  streamingBottomBuffer: number;
  conversationScrollRef: RefObject<HTMLDivElement | null>;
  streamingTailRef: RefObject<HTMLSpanElement | null>;
  registerAssistantMessageRef: (messageIndex: number, node: HTMLDivElement | null) => void;
  onAssistantAction: () => void;
  onScrollVisibilityCheck: () => void;
  onStreamingResize: () => void;
}

export function ScrollConversationView({
  selectedChatId,
  renderedMessages,
  isStreaming,
  streamingBottomBuffer,
  conversationScrollRef,
  streamingTailRef,
  registerAssistantMessageRef,
  onAssistantAction,
  onScrollVisibilityCheck,
  onStreamingResize,
}: ScrollConversationViewProps) {
  useEffect(() => {
    const scrollContainer = conversationScrollRef.current;
    if (!scrollContainer) {
      return;
    }

    const handleScroll = () => {
      onScrollVisibilityCheck();
    };

    scrollContainer.addEventListener("scroll", handleScroll);
    return () => {
      scrollContainer.removeEventListener("scroll", handleScroll);
    };
  }, [conversationScrollRef, onScrollVisibilityCheck]);

  useEffect(() => {
    if (!isStreaming) {
      return;
    }

    const handleResize = () => {
      onStreamingResize();
      onScrollVisibilityCheck();
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [isStreaming, onStreamingResize, onScrollVisibilityCheck]);

  return (
    <div className="conversation-scroll" ref={conversationScrollRef}>
      <div className="conversation-inner">
        {renderedMessages.map((message, index) => (
          <ConversationMessage
            key={`${selectedChatId}-${message.role}-${index}`}
            message={message}
            messageIndex={index}
            isStreamingMessage={isStreaming && message.role === "assistant" && index === renderedMessages.length - 1}
            onAssistantAction={onAssistantAction}
            registerAssistantMessageRef={registerAssistantMessageRef}
            streamingTailRef={streamingTailRef}
          />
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
  );
}
