import type { RefObject } from "react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { Copy, Ellipsis, FolderDown, RefreshCw } from "lucide-react";
import type { SidebarChatMessage } from "../../types/chat";
import { normalizeChatMarkdown } from "../../utils/markdownMath";

export interface ConversationMessageProps {
  message: SidebarChatMessage;
  isStreamingMessage: boolean;
  onAssistantAction: () => void;
  messageIndex?: number;
  registerAssistantMessageRef?: (messageIndex: number, node: HTMLDivElement | null) => void;
  streamingTailRef?: RefObject<HTMLSpanElement | null>;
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

export function ConversationMessage({
  message,
  isStreamingMessage,
  onAssistantAction,
  messageIndex,
  registerAssistantMessageRef,
  streamingTailRef,
}: ConversationMessageProps) {
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={`chat-message ${message.role === "user" ? "user-message" : "assistant-message"}`}
      ref={
        isAssistant && registerAssistantMessageRef && typeof messageIndex === "number"
          ? (node) => registerAssistantMessageRef(messageIndex, node)
          : undefined
      }
    >
      {message.role === "user" ? (
        <p>{message.content}</p>
      ) : (
        <>
          <div className="markdown-response">
            <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
              {normalizeChatMarkdown(message.content)}
            </ReactMarkdown>
            {isStreamingMessage && streamingTailRef ? (
              <span className="streaming-tail-anchor" ref={streamingTailRef} aria-hidden="true" />
            ) : null}
          </div>

          {!isStreamingMessage ? <AssistantActionGroup onAction={onAssistantAction} /> : null}
        </>
      )}
    </div>
  );
}
