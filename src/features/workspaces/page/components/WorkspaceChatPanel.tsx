"use client";

import { useMemo } from "react";
import { Bot, Loader2, MessageSquare, User } from "lucide-react";
import type { ChatMessage } from "@/features/workspaces/overview/hooks/ideasChatTypes";

type WorkspaceChatPanelProps = {
  messages: ChatMessage[];
  sending?: boolean;
};

export function WorkspaceChatPanel({ messages, sending = false }: WorkspaceChatPanelProps) {
  const formattedMessages = useMemo(
    () =>
      messages.map((item, index) => ({
        ...item,
        id: `${item.role}-${index}-${item.at}`,
        time: formatTime(item.at),
      })),
    [messages]
  );

  return (
    <section className="flex h-full flex-col rounded-[28px] border border-white/10 bg-white/5 p-4 text-white shadow-[0_30px_70px_rgba(15,23,42,0.55)] backdrop-blur">
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/25 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/80 to-indigo-500/80">
            <MessageSquare className="h-4 w-4 text-white" />
          </span>
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-white">Cerebro Unloopp</p>
            <span className="text-[11px] uppercase tracking-[0.32em] text-white/60">
              Analiza tu contexto
            </span>
          </div>
        </div>
        <span className="text-xs text-white/55">{messages.length} mensajes</span>
      </div>

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/10">
        {formattedMessages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/20 px-4 py-12 text-center text-sm text-white/55">
            <MessageSquare className="mb-3 h-6 w-6 text-white/50" />
            Todavía no hay conversación. Pedile a la IA que conecte archivos, resuma notas
            o proponga mejoras sobre la propuesta.
          </div>
        ) : (
          formattedMessages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))
        )}

        {sending ? (
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-xs text-white/60">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            La IA está pensando…
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ChatBubble({ message }: { message: ChatMessage & { id: string; time: string } }) {
  const isAssistant = message.role === "assistant";

  return (
    <article
      className={`flex flex-col gap-2 rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
        isAssistant
          ? "border-white/10 bg-white/10 text-white shadow-[0_18px_45px_rgba(56,189,248,0.18)]"
          : "border-white/5 bg-black/30 text-white/90"
      }`}
    >
      <header className="flex items-center gap-2 text-xs text-white/65">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-black/20">
          {isAssistant ? (
            <Bot className="h-3.5 w-3.5 text-sky-300" />
          ) : (
            <User className="h-3.5 w-3.5 text-white/70" />
          )}
        </span>
        <span className="font-semibold uppercase tracking-[0.28em]">
          {isAssistant ? "IA" : "Vos"}
        </span>
        <span className="text-white/40">· {message.time}</span>
      </header>
      <p className="whitespace-pre-wrap text-sm text-white/80">{message.content}</p>
    </article>
  );
}

function formatTime(timestamp: string) {
  try {
    return new Date(timestamp).toLocaleTimeString("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

