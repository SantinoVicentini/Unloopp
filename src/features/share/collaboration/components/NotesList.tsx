import type { ClientNote } from "@/types/share";
import { formatDate, initialsFrom } from "../utils";

interface NotesListProps {
  loading: boolean;
  notes: ClientNote[];
  variant?: "light" | "dark";
}

export function NotesList({ loading, notes, variant = "light" }: NotesListProps) {
  const isDark = variant === "dark";
  const border = isDark ? "border-white/10" : "border-slate-200";
  const bg = isDark ? "bg-black/30 text-white/80" : "bg-white text-slate-700";

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className={`h-20 animate-pulse rounded-2xl border ${border} ${
              isDark ? "bg-white/5" : "bg-slate-100/60"
            }`}
          />
        ))}
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div
        className={`rounded-2xl border border-dashed px-6 py-12 text-center text-sm ${
          isDark ? "border-white/15 bg-white/5 text-white/70" : "border-slate-200 bg-slate-50 text-slate-500"
        }`}
      >
        Todavía no hay comentarios. Empezá la conversación desde acá.
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {notes.map((note) => (
        <li key={note.id} className={`rounded-2xl border ${border} ${bg} px-4 py-3 shadow-sm`}>
          <div
            className={`flex items-center justify-between text-xs ${
              isDark ? "text-white/50" : "text-slate-500"
            }`}
          >
            <div className="flex items-center gap-2">
              <div
                className={`grid h-8 w-8 place-items-center rounded-full text-sm font-semibold ${
                  isDark ? "bg-white/15 text-white" : "bg-slate-200 text-slate-700"
                }`}
              >
                {initialsFrom(note.authorName)}
              </div>
              <div className="leading-tight">
                <p className={`font-semibold ${isDark ? "text-white" : "text-slate-800"}`}>
                  {note.authorName ?? "Invitado"}
                </p>
                {note.authorEmail ? (
                  <p className={isDark ? "text-white/60" : "text-slate-500"}>{note.authorEmail}</p>
                ) : null}
              </div>
            </div>
            <span>{formatDate(note.createdAt)}</span>
          </div>
          <p className={`mt-3 text-sm ${isDark ? "text-white/80" : "text-slate-700"}`}>{note.body}</p>
        </li>
      ))}
    </ul>
  );
}
