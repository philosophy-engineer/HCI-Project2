import type { SidebarChat } from "../types/chat";
import { physicsProblemSolving } from "./chats/physicsProblemSolving";
import { chatgptPageUiResearch } from "./chats/chatgptPageUiResearch";
import { computerScienceConcurrencyResearch } from "./chats/computerScienceResearch";
import { modernFilmResearch } from "./chats/modernFilmResearch";
import { modernKoreanNovelResearch } from "./chats/modernKoreanNovelResearch";

export const sidebarChats: SidebarChat[] = [
  physicsProblemSolving,
  chatgptPageUiResearch,
  computerScienceConcurrencyResearch,
  modernFilmResearch,
  modernKoreanNovelResearch,
];
