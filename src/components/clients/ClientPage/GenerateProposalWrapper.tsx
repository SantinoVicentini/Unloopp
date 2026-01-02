"use client";

import { useCallback, useEffect, useRef } from "react";

import { useProposalGenerator } from "@/hooks/proposal/useProposalGenerator";
import { useAnalysisSelection } from "@/stores/useAnalysisSelection";

import NotesTextarea from "./NotesTextArea";
import GenerateButton from "./GenerateButton";

interface Props {
  clientId: string;
  workspaceId?: string;
  externalTrigger?: boolean;
  variant?: "light" | "dark";
  textareaClassName?: string;
}

export default function GenerateProposalWrapper({
  clientId,
  workspaceId,
  externalTrigger = false,
  variant = "light",
  textareaClassName,
}: Props) {
  const selectedSet = useAnalysisSelection(
    (state) => state.selectedByClient[Number(clientId)]
  );
  const selectedFileIds = selectedSet ? Array.from(selectedSet) : undefined;

  const { notes, setNotes, generate, loading, result, error } =
    useProposalGenerator(clientId, { workspaceId, selectedFileIds });

  const prevLoadingRef = useRef(loading);

  const emitStart = useCallback(() => {
    window.dispatchEvent(new CustomEvent("generate-proposal:start"));
    window.dispatchEvent(new CustomEvent("ai-generating-start"));
  }, []);

  const emitDone = useCallback((ok: boolean) => {
    window.dispatchEvent(
      new CustomEvent("generate-proposal:done", { detail: { ok } })
    );
    window.dispatchEvent(
      new CustomEvent("ai-generating-done", { detail: { ok } })
    );
  }, []);

  const emitError = useCallback((message?: string) => {
    window.dispatchEvent(
      new CustomEvent("generate-proposal:error", { detail: { message } })
    );
    window.dispatchEvent(
      new CustomEvent("ai-generating-error", { detail: { message } })
    );
  }, []);

  useEffect(() => {
    const prev = prevLoadingRef.current;
    if (!prev && loading) {
      emitStart();
    }
    if (prev && !loading) {
      const ok = !!result && !error;
      emitDone(ok);
      if (!ok && error) emitError(error);
    }
    prevLoadingRef.current = loading;
  }, [loading, result, error, emitStart, emitDone, emitError]);

  useEffect(() => {
    if (!externalTrigger) return;

    const handler = async () => {
      try {
        await generate();
      } catch (error: unknown) {
        emitError(
          error instanceof Error ? error.message : "Error desconocido al generar."
        );
      }
    };

    window.addEventListener("generate-proposal", handler as EventListener);
    return () => {
      window.removeEventListener("generate-proposal", handler as EventListener);
    };
  }, [externalTrigger, generate, emitError]);

  return (
    <div className="flex h-full flex-col gap-6" aria-busy={loading || undefined}>
      <NotesTextarea
        value={notes}
        onChange={setNotes}
        variant={variant}
        className={textareaClassName}
      />

      {!externalTrigger && (
        <GenerateButton
          onClick={generate}
          loading={loading}
          disabled={!notes.trim() || loading}
        />
      )}

      {error && (
        <div className="mt-2 text-sm font-medium text-red-500">Error: {error}</div>
      )}
    </div>
  );
}

