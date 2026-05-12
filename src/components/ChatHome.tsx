import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { PromptComposer } from "./PromptComposer";
import type { SidebarChat } from "../types/chat";
import type { PreviewMode } from "../types/ui";
import { normalizeChatMarkdown } from "../utils/markdownMath";

interface ChatHomeProps {
  previewMode: PreviewMode;
  selectedChat?: SidebarChat;
}

export function ChatHome({ previewMode, selectedChat }: ChatHomeProps) {
  if (selectedChat) {
    return (
      <div className="chat-conversation">
        <div className="conversation-scroll">
          <div className="conversation-inner">
            {selectedChat.messages.map((message, index) => (
              <div
                className={`chat-message ${message.role === "user" ? "user-message" : "assistant-message"}`}
                key={`${selectedChat.id}-${message.role}-${index}`}
              >
                {message.role === "user" ? (
                  <p>{message.content}</p>
                ) : (
                  <div className="markdown-response">
                    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                      {normalizeChatMarkdown(message.content)}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="conversation-composer">
          <PromptComposer placeholder="HCI 연구 프로토타입에 메시지 보내기" />
        </div>
      </div>
    );
  }

  return (
    <div className="chat-home">
      <div className="chat-home-inner">
        <h1>지금 무슨 생각을 하시나요?</h1>
        <p className="chat-home-subtitle">
          현재 프리뷰 모드는 {previewMode === "scroll" ? "연속스크롤" : "페이지"}입니다.
        </p>

        <div className="chat-home-composer">
          <PromptComposer placeholder="HCI 연구 프로토타입에 메시지 보내기" />
        </div>
      </div>
    </div>
  );
}
