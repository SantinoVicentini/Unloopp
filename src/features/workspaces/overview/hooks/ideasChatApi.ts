import type { ChatMessage } from "./ideasChatTypes";

type ChatApiRequest = {
  endpoint: string;
  threadId: string | null;
  message: string;
  workspaceId: string;
  history: ChatMessage[];
};

type ChatApiResponse = {
  reply: string;
  threadId: string | null;
};

export async function requestIdeasChatReply({
  endpoint,
  threadId,
  message,
  workspaceId,
  history,
}: ChatApiRequest): Promise<ChatApiResponse> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      threadId,
      message,
      workspaceId,
      history,
    }),
  });

  const rawText = await response.text();
  const payload = parsePayload(rawText);

  if (!response.ok) {
    const errorMessage =
      typeof payload.error === "string"
        ? payload.error
        : `HTTP ${response.status}`;
    throw new Error(errorMessage);
  }

  const reply =
    typeof payload.reply === "string" ? payload.reply : "Sin respuesta";
  const nextThreadId =
    typeof payload.threadId === "string" || payload.threadId === null
      ? (payload.threadId ?? null)
      : null;

  return { reply, threadId: nextThreadId };
}

function parsePayload(rawText: string): Record<string, unknown> {
  if (!rawText) {
    return {};
  }

  try {
    return JSON.parse(rawText) as Record<string, unknown>;
  } catch {
    return { reply: rawText };
  }
}
