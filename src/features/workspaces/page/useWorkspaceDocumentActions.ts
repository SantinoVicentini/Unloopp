"use client";

import { useState, useCallback } from "react";
import { useUser } from "@clerk/nextjs";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { useInlineToast } from "@/hooks/useInlineToast";
import { publishWorkspaceDocument } from "@/lib/services/workspaces";
import type { WorkspaceAIDocument } from "@/types/ai";

type UseWorkspaceDocumentActionsOptions = {
  document: WorkspaceAIDocument | null;
  clientId?: number | string | null;
  workspaceId: string;
  collabWorkspaceId?: string | null;
  documentName?: string | null;
};

export function useWorkspaceDocumentActions({
  document,
  clientId,
  workspaceId,
  collabWorkspaceId,
  documentName,
}: UseWorkspaceDocumentActionsOptions) {
  const supabase = useClerkSupabaseClient();
  const { user } = useUser();
  const { showError, showSuccess, toast } = useInlineToast();

  const [publishing, setPublishing] = useState(false);
  const [saving, setSaving] = useState(false);

  const canPublish = Boolean(collabWorkspaceId);

  const publish = useCallback(async () => {
    if (!document || !canPublish || !collabWorkspaceId) {
      showError("No hay propuesta lista para publicar.");
      return;
    }
    if (!user?.id) {
      showError("Necesitas iniciar sesión para publicar.");
      return;
    }
    setPublishing(true);
    try {
      await publishWorkspaceDocument(supabase, {
        documentId: document.id,
        privateWorkspaceId: document.workspace_id,
        collabWorkspaceId,
        approvedBy: user.id,
      });
      showSuccess("Propuesta publicada para el cliente.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo publicar la propuesta.";
      showError(message);
    } finally {
      setPublishing(false);
    }
  }, [
    document,
    canPublish,
    collabWorkspaceId,
    user?.id,
    supabase,
    showError,
    showSuccess,
  ]);

  const save = useCallback(async (overrideName?: string) => {
    if (!document) {
      showError("No hay contenido para guardar.");
      return;
    }
    const suggestedName =
      documentName ?? `Propuesta - ${new Date().toLocaleDateString("es-AR")}`;
    const trimmed = (overrideName ?? suggestedName ?? "").trim();
    if (!trimmed) {
      showError("El nombre no puede estar vacío.");
      return;
    }

    setSaving(true);
    try {
      const maybeClientId = clientId != null ? Number(clientId) : null;
      const client_id =
        typeof maybeClientId === "number" && Number.isFinite(maybeClientId)
          ? maybeClientId
          : null;

      const payload = {
        workspace_id: workspaceId,
        client_id,
        output: {
          name: trimmed,
          sections: document.sections,
          source_document_id: document.id,
          saved_at: new Date().toISOString(),
        },
      };

      const { error } = await supabase.from("proposals").insert(payload);
      if (error) throw error;

      window.dispatchEvent(
        new CustomEvent("workspace-proposals-updated", {
          detail: { workspaceId },
        })
      );
      showSuccess("Propuesta guardada.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudo guardar.";
      console.error("[useWorkspaceDocumentActions] save error:", error);
      showError(message);
    } finally {
      setSaving(false);
    }
  }, [document, clientId, workspaceId, documentName, showError, showSuccess, supabase]);

  return {
    publish,
    canPublish,
    publishing,
    save,
    saving,
    toast,
  };
}
