import { ClipboardCheck, Edit3, MessageSquare } from "lucide-react";
import { sidebarChats } from "../data/sidebarChats";
import type { SidebarChat } from "../types/chat";

interface SidebarProps {
  selectedChatId?: string;
  onNewChat: () => void;
  onSelectChat: (chat: SidebarChat) => void;
}

export function Sidebar({
  selectedChatId,
  onNewChat,
  onSelectChat,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-logo">HCI</span>
      </div>

      <nav className="sidebar-nav">
        <button type="button" className="sidebar-action" onClick={onNewChat}>
          <Edit3 className="h-5 w-5" />
          새 채팅
        </button>

        <div className="sidebar-button-group">
          <button type="button" className="sidebar-action">
            <ClipboardCheck className="h-5 w-5" />
            유저스터디 A
          </button>
          <button type="button" className="sidebar-action">
            <ClipboardCheck className="h-5 w-5" />
            유저스터디 B
          </button>
        </div>

        <div className="sidebar-divider" />
        <div className="sidebar-section-label">최근</div>
        <div className="sidebar-recent-list">
          {sidebarChats.map((chat) => (
            <button
              type="button"
              key={chat.id}
              className={`recent-chat ${selectedChatId === chat.id ? "active" : ""}`}
              onClick={() => onSelectChat(chat)}
            >
              <MessageSquare className="h-4 w-4" />
              <span>{chat.title}</span>
            </button>
          ))}
        </div>
      </nav>
    </aside>
  );
}
