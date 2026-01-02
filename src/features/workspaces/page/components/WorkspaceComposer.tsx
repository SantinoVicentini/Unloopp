"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUp, Loader2, Paperclip, Sparkles, UploadCloud } from "lucide-react";

type WorkspaceComposerProps = {
  onSubmit: (message: string) => Promise<void> | void;
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  sending?: boolean;
  onAttach?: () => void;
  onUpload?: () => void;
  clearOnSubmit?: boolean;
};

export function WorkspaceComposer({
  onSubmit,
  placeholder = "Escribí acá lo que necesites trabajar con la IA…",
  value,
  onChange,
  sending,
  onAttach,
  onUpload,
  clearOnSubmit,
}: WorkspaceComposerProps) {
  const isControlled = typeof value === "string" && typeof onChange === "function";
  const [internalDraft, setInternalDraft] = useState(value ?? "");
  const [internalLoading, setInternalLoading] = useState(false);

  useEffect(() => {
    if (!isControlled && typeof value === "string") {
      setInternalDraft(value);
    }
  }, [isControlled, value]);

  const draft = isControlled ? value ?? "" : internalDraft;
  const setDraft = isControlled ? (onChange as (next: string) => void) : setInternalDraft;
  const loading = useMemo(
    () => (typeof sending === "boolean" ? sending : internalLoading),
    [sending, internalLoading]
  );
  const shouldClearOnSubmit = typeof clearOnSubmit === "boolean" ? clearOnSubmit : true;

  const handleSend = async () => {
    const value = draft.trim();
    if (!value || loading) return;
    try {
      if (typeof sending !== "boolean") {
        setInternalLoading(true);
      }
      await onSubmit(value);
      if (shouldClearOnSubmit) {
        setDraft("");
      }
    } finally {
      if (typeof sending !== "boolean") {
        setInternalLoading(false);
      }
    }
  };

  return (
    <div className="space-y-1.5 text-white/70">
      <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 shadow-[0_12px_35px_rgba(3,6,12,0.45)] backdrop-blur">
        <Sparkles className="h-4 w-4 text-white/60" />
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={placeholder}
          rows={1}
          className="h-9 w-full resize-none bg-transparent text-sm text-white placeholder:text-white/45 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={loading || draft.trim().length === 0}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-900 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
        </button>
      </div>
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/40">
        <div className="flex items-center gap-3">
          {onAttach ? (
            <button
              type="button"
              onClick={onAttach}
              className="inline-flex items-center gap-1 text-white/60 transition hover:text-white"
            >
              <Paperclip className="h-3 w-3" />
              Adjuntar
            </button>
          ) : null}
          {onUpload ? (
            <button
              type="button"
              onClick={onUpload}
              className="inline-flex items-center gap-1 text-white/60 transition hover:text-white"
            >
              <UploadCloud className="h-3 w-3" />
              Subir
            </button>
          ) : null}
          <span>Consejo: pedile resúmenes, planes o ideas.</span>
        </div>
        <span>Default</span>
      </div>
    </div>
  );
}
