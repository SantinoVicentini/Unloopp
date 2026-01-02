"use client";

import { useState } from "react";
import { buildProposalPrompt } from "@/utils/prompts/buildProposalPrompt";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { listClientFilesWithUrls } from "@/lib/services/files";
import type { WorkspaceAIDocument, WorkspaceAISections } from "@/types/ai";

type GenerateOptions = {
  workspaceId?: string;
  selectedFileIds?: string[];
  getContext?: () => string | null;
};

type GeneratePayload = {
  analysisModes?: string[];
};

type GenerateResult = {
  success: boolean;
  persistedDoc?: WorkspaceAIDocument | null;
};

export function useProposalGenerator(clientId: string, opts?: GenerateOptions) {
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = useClerkSupabaseClient();

  const generate = async (
    overrideSelectedIds?: string[],
    overrideNotes?: string | null,
    extra?: GeneratePayload
  ): Promise<GenerateResult> => {
    setLoading(true);
    setError(null);
    setResult(null);
    let success = false;
    let persistedDoc: WorkspaceAIDocument | null = null;

    try {
      const previousContent = opts?.getContext?.() ?? null;
      const promptNotes = typeof overrideNotes === "string" ? overrideNotes : notes;
      const prompt = buildProposalPrompt(promptNotes, previousContent, extra?.analysisModes);

      const selectedIds =
        Array.isArray(overrideSelectedIds) && overrideSelectedIds.length > 0
          ? overrideSelectedIds
          : opts?.selectedFileIds ?? [];

      const files =
        selectedIds.length > 0
          ? await listClientFilesWithUrls(supabase, clientId, 3600, selectedIds)
          : await listClientFilesWithUrls(supabase, clientId);

      const endpoint =
        process.env.NEXT_PUBLIC_AI_ENDPOINT ??
        "http://localhost:5678/webhook-test/unloopp-test";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId,
          workspaceId: opts?.workspaceId,
          prompt,
          notes: promptNotes,
          previousContent,
          analysisModes: Array.isArray(extra?.analysisModes)
            ? extra?.analysisModes
            : undefined,
          files: files.map((f) => ({
            id: f.id,
            name: f.name,
            url: f.url,
            mime: f.mime,
            size: f.size,
          })),
        }),
      });

      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);

      const data = await res.json();

      const sections = resolveSectionsPayload(data);

      if (opts?.workspaceId && sections) {
        const { data: insertedDoc, error: dbError } = await supabase
          .from("workspace_ai_documents")
          .insert({
            workspace_id: opts.workspaceId,
            model: data?.model ?? null,
            notes_text: promptNotes,
            sections,
          })
          .select()
          .single();
        if (dbError) throw dbError;
        persistedDoc = (insertedDoc as WorkspaceAIDocument) ?? null;
      }

      const resultPayload =
        persistedDoc && data && typeof data === "object"
          ? { ...data, persistedDoc }
          : persistedDoc
            ? { output: data, persistedDoc }
            : data;
      setResult(resultPayload);
      success = true;
    } catch (err: unknown) {
      console.error("[useProposalGenerator] Error:", err);
      const message = err instanceof Error ? err.message : "Error inesperado.";
      setError(message);
    } finally {
      setLoading(false);
    }

    return { success, persistedDoc };
  };

  return { notes, setNotes, generate, loading, result, error };
}

function resolveSectionsPayload(payload: unknown): WorkspaceAISections | null {
  if (payload == null) return null;

  if (typeof payload === "string") {
    const trimmed = payload.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(payload)) {
    return payload as WorkspaceAISections;
  }

  if (typeof payload === "object") {
    const record = payload as Record<string, unknown>;

    if ("sections" in record) {
      const nested = resolveSectionsPayload(record.sections);
      if (nested) return nested;
    }

    const candidates = ["output", "response", "result", "text", "content", "reply"];
    for (const key of candidates) {
      if (key in record) {
        const nested = resolveSectionsPayload(record[key]);
        if (nested) return nested;
      }
    }

    try {
      return JSON.parse(JSON.stringify(record)) as WorkspaceAISections;
    } catch {
      return record as WorkspaceAISections;
    }
  }

  return null;
}
