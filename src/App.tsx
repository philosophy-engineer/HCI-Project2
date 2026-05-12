import { useState } from "react";
import { ChatHome } from "./components/ChatHome";
import { ChatShell } from "./components/ChatShell";
import { SidebarChat } from "./data/sidebarChats";
import { PreviewMode } from "./types/ui";

function App() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("scroll");
  const [selectedChat, setSelectedChat] = useState<SidebarChat | undefined>();

  function handleNewChat() {
    setSelectedChat(undefined);
  }

  function handleSelectChat(chat: SidebarChat) {
    setSelectedChat(chat);
  }

  return (
    <ChatShell
      theme={theme}
      previewMode={previewMode}
      selectedChatId={selectedChat?.id}
      onToggleTheme={() => setTheme((previous) => (previous === "light" ? "dark" : "light"))}
      onPreviewModeChange={setPreviewMode}
      onNewChat={handleNewChat}
      onSelectChat={handleSelectChat}
    >
      <ChatHome previewMode={previewMode} selectedChat={selectedChat} />
    </ChatShell>
  );
}

export default App;
