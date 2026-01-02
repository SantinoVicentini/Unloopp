"use client";

import { useCallback, useMemo, useState } from "react";
import { BellRing } from "lucide-react";

import type { WorkspaceClientNote, WorkspaceClientUpload } from "@/types/access";
import type { ForwardUploadHandler, ResolveNoteHandler, ResolveUploadHandler } from "../types";
import { NotificationEventList } from "./notification/NotificationEventList";
import type { InboxEvent } from "./notification/types";

type Props = {
  notes: WorkspaceClientNote[];
  uploads: WorkspaceClientUpload[];
  loading: boolean;
  error: string | null;
  onResolveNote: ResolveNoteHandler;
  onResolveUpload: ResolveUploadHandler;
  onForwardUpload: ForwardUploadHandler | null;
  hasCollab: boolean;
};

export function NotificationCenter({
  notes,
  uploads,
  loading,
  error,
  onResolveNote,
  onResolveUpload,
  onForwardUpload,
  hasCollab,
}: Props) {
  const [processingId, setProcessingId] = useState<string | null>(null);

  const events = useMemo<InboxEvent[]>(() => {
    const noteEvents = notes.map((note) => ({ kind: "note", note }) as InboxEvent);
    const uploadEvents = uploads.map((upload) => ({ kind: "upload", upload }) as InboxEvent);
    return [...noteEvents, ...uploadEvents].sort((a, b) => {
      const aDate =
        a.kind === "note"
          ? new Date(a.note.created_at).getTime()
          : new Date(a.upload.created_at).getTime();
      const bDate =
        b.kind === "note"
          ? new Date(b.note.created_at).getTime()
          : new Date(b.upload.created_at).getTime();
      return bDate - aDate;
    });
  }, [notes, uploads]);

  const handleNote = useCallback(
    async (noteId: string, status: "accepted" | "dismissed") => {
      try {
        setProcessingId(`note-${noteId}`);
        return await onResolveNote(noteId, status);
      } finally {
        setProcessingId(null);
      }
    },
    [onResolveNote]
  );

  const handleUpload = useCallback(
    async (uploadId: string, status: "accepted" | "dismissed") => {
      try {
        setProcessingId(`upload-${uploadId}`);
        return await onResolveUpload(uploadId, status);
      } finally {
        setProcessingId(null);
      }
    },
    [onResolveUpload]
  );

  const handleForward = useCallback(
    async (upload: WorkspaceClientUpload) => {
      if (!onForwardUpload) return;
      try {
        setProcessingId(`forward-${upload.id}`);
        await onForwardUpload(upload.id);
      } finally {
        setProcessingId(null);
      }
    },
    [onForwardUpload]
  );

  return (
    <div className="flex h-full flex-col gap-5 rounded-3xl border border-white/10 bg-white/5 p-6 text-white shadow-[0_30px_75px_rgba(15,23,42,0.55)] backdrop-blur">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white/60">
          <BellRing className="h-3.5 w-3.5 text-sky-300" />
          Bandeja del cliente
        </div>
        <h2 className="text-2xl font-semibold text-white">Notas y archivos recibidos</h2>
        <p className="text-sm text-white/65">
          Integra feedback, comentarios y adjuntos que llegan desde el portal compartido. Cuando
          marques un elemento como resuelto, desaparece de esta lista.
        </p>
      </header>

      {error ? (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-100">
          {error}
        </div>
      ) : null}

      {!hasCollab ? (
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/5 p-10 text-center text-sm text-white/60">
          Genera primero el workspace colaborativo desde la vista
          <span className="mx-1 font-semibold text-white/70">Acceso cliente</span>
          para empezar a recibir comentarios y archivos en esta bandeja.
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto pr-1">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/5"
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-white/60">
              <p className="text-lg font-medium text-white">Todavia no hay novedades.</p>
              <p className="mt-2 text-sm text-white/60">
                Cuando el cliente deje un comentario o cargue un archivo, lo vas a ver aca
                automaticamente.
              </p>
            </div>
          ) : (
            <NotificationEventList
              events={events}
              processingId={processingId}
              onResolveNote={handleNote}
              onResolveUpload={handleUpload}
              onForwardUpload={onForwardUpload}
              onForwardUploadRequest={handleForward}
            />
          )}
        </div>
      )}
    </div>
  );
}
