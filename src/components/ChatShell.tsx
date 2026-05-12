import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { TopControls } from "./TopControls";
import type { SidebarChat } from "../types/chat";
import type { PreviewMode } from "../types/ui";

interface ChatShellProps {
  children: ReactNode;
  theme: "light" | "dark";
  previewMode: PreviewMode;
  selectedChatId?: string;
  onToggleTheme: () => void;
  onPreviewModeChange: (mode: PreviewMode) => void;
  onNewChat: () => void;
  onSelectChat: (chat: SidebarChat) => void;
}

export function ChatShell({
  children,
  theme,
  previewMode,
  selectedChatId,
  onToggleTheme,
  onPreviewModeChange,
  onNewChat,
  onSelectChat,
}: ChatShellProps) {
  return (
    <div className={`app-shell theme-${theme}`}>
      <Sidebar
        selectedChatId={selectedChatId}
        onNewChat={onNewChat}
        onSelectChat={onSelectChat}
      />
      <main className="main-section">
        <div className="main-toolbar">
          <TopControls
            theme={theme}
            previewMode={previewMode}
            onToggleTheme={onToggleTheme}
            onPreviewModeChange={onPreviewModeChange}
          />
        </div>
        <div className="main-content">{children}</div>
      </main>
    </div>
  );
}
