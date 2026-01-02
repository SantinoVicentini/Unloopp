"use client";

import { MessageSquare, X } from "lucide-react";
import clsx from "clsx";

import {
  Composer,
  NotesList,
  UploadsList,
  useClientCollaborationPanel,
} from "@/features/share/collaboration";

type Props = {
  token: string;
  clientName?: string | null;
};

export default function ClientCollaborationPanel({ token, clientName }: Props) {
  const {
    open,
    setOpen,
    panelWidth,
    headline,
    orderedNotes,
    orderedUploads,
    loadingInbox,
    message,
    setMessage,
    sending,
    sendMessage,
    files,
    setFiles,
    uploadSelectedFiles,
    uploading,
    fileKey,
    toast,
    messageRef,
    composerDisabled,
    loadInbox,
  } = useClientCollaborationPanel(token, clientName);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={clsx(
          "fixed left-6 top-6 z-40 flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white shadow-[0_20px_45px_rgba(5,8,15,0.65)] backdrop-blur transition hover:border-white/40",
          open && "pointer-events-none opacity-0"
        )}
        aria-label="Abrir panel de comentarios"
      >
        <MessageSquare className="h-5 w-5" />
      </button>

      <div
        className={clsx(
          "fixed inset-y-0 left-0 z-40 flex w-full max-w-[90vw] transform bg-transparent transition-transform duration-300 ease-out md:max-w-none",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        style={{ width: panelWidth }}
        aria-hidden={!open}
      >
        <aside className="flex h-full w-full flex-col border-r border-white/10 bg-[#05070f] shadow-[0_40px_80px_rgba(3,6,12,0.65)] backdrop-blur">
          <header className="flex items-start justify-between border-b border-white/10 px-6 py-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/50">
                Comentarios & archivos
              </p>
              <h2 className="mt-2 text-xl font-semibold text-white">{headline}</h2>
              <p className="mt-1 text-sm text-white/60">
                Tus comentarios se comparten automáticamente con la agencia.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border border-white/20 p-1.5 text-white/70 transition hover:border-white/50 hover:bg-white/5"
              aria-label="Cerrar panel"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <section className="flex-1 overflow-y-auto px-6 py-6">
            <NotesList loading={loadingInbox} notes={orderedNotes} variant="dark" />
            <UploadsList uploads={orderedUploads} onRefresh={loadInbox} variant="dark" />
          </section>

          <Composer
            message={message}
            setMessage={setMessage}
            composerDisabled={composerDisabled}
            sendMessage={sendMessage}
            messageRef={messageRef}
            files={files}
            setFiles={setFiles}
            uploadSelectedFiles={uploadSelectedFiles}
            uploading={uploading}
            sending={sending}
            fileKey={fileKey}
            variant="dark"
          />
        </aside>
      </div>

      {toast ? (
        <div
          className={clsx(
            "fixed bottom-6 right-6 z-50 rounded-full px-4 py-2 text-sm font-medium shadow-lg transition",
            toast.variant === "success"
              ? "bg-emerald-400/15 text-emerald-200"
              : "bg-rose-400/15 text-rose-200"
          )}
        >
          {toast.text}
        </div>
      ) : null}
    </>
  );
}
