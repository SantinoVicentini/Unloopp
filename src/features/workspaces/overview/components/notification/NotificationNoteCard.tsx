import { Check, MessageSquareText, X } from "lucide-react";

import { formatDateTime } from "@/lib/formatters";
import type { WorkspaceClientNote } from "@/types/access";

type Props = {
  note: WorkspaceClientNote;
  isProcessing: boolean;
  onResolve: (status: "accepted" | "dismissed") => void;
};

export function NotificationNoteCard({ note, isProcessing, onResolve }: Props) {
  const rawAuthorName = note.author_name?.trim();
  const author = rawAuthorName && rawAuthorName.length > 0 ? rawAuthorName : "Invitado";

  const rawAuthorEmail = note.author_email?.trim();
  const authorEmail = rawAuthorEmail && rawAuthorEmail.length > 0 ? rawAuthorEmail : "";

  return (
    <article className="rounded-2xl border border-white/10 bg-white/6 p-5 text-sm text-white/80 shadow-[0_18px_45px_rgba(15,23,42,0.45)]">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
          <MessageSquareText className="h-3.5 w-3.5 text-sky-300" />
          Comentario
        </span>
        <span className="text-xs text-white/60">
          {formatDateTime(note.created_at, { fallback: "Sin fecha" })}
        </span>
      </header>
      <p className="mt-3 text-base text-white/90">{note.body}</p>
      <div className="mt-2 text-xs text-white/60">
        {author}
        {authorEmail ? ` - ${authorEmail}` : ""}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onResolve("accepted")}
          disabled={isProcessing}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200 hover:border-emerald-400 disabled:opacity-60"
        >
          <Check className="h-3.5 w-3.5" />
          {isProcessing ? "Guardando..." : "Integrar"}
        </button>
        <button
          type="button"
          onClick={() => onResolve("dismissed")}
          disabled={isProcessing}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/70 hover:border-white/35 disabled:opacity-60"
        >
          <X className="h-3.5 w-3.5" />
          {isProcessing ? "Actualizando..." : "Descartar"}
        </button>
      </div>
    </article>
  );
}
