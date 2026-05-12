export interface SidebarChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface SidebarChat {
  id: string;
  title: string;
  messages: SidebarChatMessage[];
}
