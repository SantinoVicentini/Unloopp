"use client";

import { useCallback, useMemo, useState } from "react";
import type { ChatMessage } from "./ideasChatTypes";
import { requestIdeasChatReply } from "./ideasChatApi";
import { useIdeasChatStorage } from "./useIdeasChatStorage";

type UseIdeasChatResult = {
  chat: ChatMessage[];
  input: string;
  sending: boolean;
  setInput: (value: string) => void;
  send: (messageOverride?: string) => Promise<void>;
  loadFromIdea: (text: string) => void;
};

export function useIdeasChat(workspaceId: string): UseIdeasChatResult {
  const {
    chat,
    setChat,
    threadId,
    setThreadId,
    input,
    setInput,
    hydrated,
  } = useIdeasChatStorage(workspaceId);

  const [sending, setSending] = useState(false);

  const chatEndpoint = useMemo(
    () => `/api/workspaces/${workspaceId}/ideas/chat`,
    [workspaceId]
  );

  const send = useCallback(async (messageOverride?: string) => {
    const messageSource = typeof messageOverride === "string" ? messageOverride : input;
    const message = messageSource.trim();
    if (!message || sending) {
      return;
    }

    const now = new Date().toISOString();
    const userMessage: ChatMessage = {
      role: "user",
      content: message,
      at: now,
    };

    const pendingHistory = [...chat, userMessage];

    setSending(true);
    setChat((previous) => [...previous, userMessage]);
    setInput("");

    try {
      const { reply, threadId: nextThreadId } = await requestIdeasChatReply({
        endpoint: chatEndpoint,
        threadId,
        message,
        workspaceId,
        history: pendingHistory,
      });

      if (hydrated) {
        setThreadId(nextThreadId);
      }

      setChat((previous) => [
        ...previous,
        {
          role: "assistant",
          content: reply,
          at: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error("Chat IA fallo", error);
      const errorMessage =
        error instanceof Error ? error.message : "Error inesperado";
      setChat((previous) => [
        ...previous,
        {
          role: "assistant",
          content: `No pudimos contactar al servicio de IA. ${errorMessage}`,
          at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  }, [
    chat,
    chatEndpoint,
    hydrated,
    input,
    sending,
    setChat,
    setInput,
    setThreadId,
    threadId,
    workspaceId,
  ]);

  const loadFromIdea = useCallback(
    (text: string) => {
      setInput(text);
    },
    [setInput]
  );

  return {
    chat,
    input,
    sending,
    setInput,
    send,
    loadFromIdea,
  };
}
