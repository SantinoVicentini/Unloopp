import { useEffect, useMemo, useState } from "react";
import type { ChatMessage, StoredChatPayload } from "./ideasChatTypes";

type UseIdeasChatStorageResult = {
  chat: ChatMessage[];
  setChat: (updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => void;
  threadId: string | null;
  setThreadId: (value: string | null) => void;
  input: string;
  setInput: (value: string) => void;
  hydrated: boolean;
};

export function useIdeasChatStorage(
  workspaceId: string
): UseIdeasChatStorageResult {
  const [threadId, setThreadId] = useState<string | null>(null);
  const [chat, setChatState] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [hydrated, setHydrated] = useState(false);

  const storageKey = useMemo(
    () => `workspace-ideas-chat:${workspaceId}`,
    [workspaceId]
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    setHydrated(false);

    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw) as StoredChatPayload;

      if (Array.isArray(parsed.chat)) {
        setChatState(normalizeMessages(parsed.chat));
      }

      if (
        typeof parsed.threadId === "string" ||
        parsed.threadId === null
      ) {
        setThreadId(parsed.threadId ?? null);
      }

      if (typeof parsed.input === "string") {
        setInput(parsed.input);
      }
    } catch (error) {
      console.error("No se pudo restaurar el chat local", error);
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") {
      return;
    }

    try {
      const payload: StoredChatPayload & { savedAt: string } = {
        chat,
        threadId,
        input,
        savedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch (error) {
      console.error("No se pudo persistir el chat local", error);
    }
  }, [chat, threadId, input, storageKey, hydrated]);

  const setChat = (updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
    setChatState((prev) =>
      typeof updater === "function"
        ? (updater as (prev: ChatMessage[]) => ChatMessage[])(prev)
        : updater
    );
  };

  return {
    chat,
    setChat,
    threadId,
    setThreadId,
    input,
    setInput,
    hydrated,
  };
}

function normalizeMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages
    .map((message) => ({
      role: message.role === "assistant" ? "assistant" : "user",
      content:
        typeof message.content === "string" ? message.content : "",
      at:
        typeof message.at === "string"
          ? message.at
          : new Date().toISOString(),
    }))
    .filter((message) => message.content.trim().length > 0);
}
