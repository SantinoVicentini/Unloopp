import { ChangeEvent, Dispatch, RefObject, SetStateAction } from "react";
import { Loader2, MessageSquare, Paperclip, Upload } from "lucide-react";

import { formatSize } from "../utils";

interface ComposerProps {
  message: string;
  setMessage: Dispatch<SetStateAction<string>>;
  composerDisabled: boolean;
  sendMessage: () => Promise<void>;
  messageRef: RefObject<HTMLTextAreaElement | null>;
  files: FileList | null;
  setFiles: Dispatch<SetStateAction<FileList | null>>;
  uploadSelectedFiles: () => Promise<void>;
  uploading: boolean;
  sending: boolean;
  fileKey: number;
  variant?: "light" | "dark";
}

export function Composer({
  message,
  setMessage,
  composerDisabled,
  sendMessage,
  messageRef,
  files,
  setFiles,
  uploadSelectedFiles,
  uploading,
  sending,
  fileKey,
  variant = "light",
}: ComposerProps) {
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFiles(event.target.files);
  };

  const isDark = variant === "dark";

  return (
    <footer className={`px-6 py-5 ${isDark ? "border-t border-white/10" : "border-t border-slate-200"}`}>
      <div className="space-y-3">
        <label
          className={`block text-xs font-semibold uppercase tracking-[0.22em] ${
            isDark ? "text-white/55" : "text-slate-500"
          }`}
        >
          Tu comentario
        </label>
        <div
          className={`rounded-2xl border ${
            isDark ? "border-white/15 bg-black/30" : "border-slate-300 bg-white"
          }`}
        >
          <textarea
            ref={messageRef}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                void sendMessage();
              }
            }}
            placeholder="Escribí tus observaciones o preguntas..."
            rows={4}
            className={`w-full resize-none rounded-2xl bg-transparent px-4 py-3 text-sm outline-none ${
              isDark ? "text-white placeholder:text-white/40" : "text-slate-700 placeholder:text-slate-400"
            }`}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              isDark
                ? "border-white/20 bg-white/10 text-white/80 hover:border-white/40"
                : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"
            }`}
          >
            <Upload className="h-4 w-4" />
            Adjuntar archivos
            <input
              key={fileKey}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              void sendMessage();
            }}
            disabled={composerDisabled}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed ${
              isDark
                ? "bg-white/90 text-slate-900 hover:bg-white disabled:bg-white/20"
                : "bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-200"
            }`}
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MessageSquare className="h-4 w-4" />
            )}
            {sending ? "Enviando..." : "Enviar"}
          </button>
        </div>

        {files && files.length > 0 ? (
          <div
            className={`space-y-2 rounded-xl border border-dashed px-4 py-3 text-xs ${
              isDark ? "border-white/15 bg-white/5 text-white/70" : "border-slate-300 bg-slate-50 text-slate-600"
            }`}
          >
            {Array.from(files).map((file) => (
              <div
                key={`${file.name}-${file.size}`}
                className="flex items-center justify-between gap-3"
              >
                <span className={`truncate text-sm ${isDark ? "text-white" : "text-slate-700"}`}>
                  {file.name}
                </span>
                <span className={isDark ? "text-white/60" : "text-slate-500"}>
                  {formatSize(file.size)}
                </span>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                void uploadSelectedFiles();
              }}
              disabled={uploading}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-70 ${
                isDark ? "border-white/20 bg-white/10 text-white/80" : "border-slate-300 bg-white text-slate-600"
              }`}
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Paperclip className="h-3.5 w-3.5" />
              )}
              {uploading ? "Subiendo..." : "Confirmar subida"}
            </button>
          </div>
        ) : null}
      </div>
    </footer>
  );
}
