export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
  at: string;
};

export type StoredChatPayload = {
  chat?: ChatMessage[];
  threadId?: string | null;
  input?: string;
};
