import { useCallback, useEffect, useState } from "react";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import type {
  WorkspaceClientNote,
  WorkspaceClientUpload,
  ClientFeedbackStatus,
} from "@/types/access";
import {
  listClientNotes,
  listClientUploads,
  updateClientNoteStatus,
  updateClientUploadStatus,
} from "@/lib/services/workspaces";
import { useUser } from "@clerk/nextjs";

export function useClientInbox(collabWorkspaceId?: string) {
  const supabase = useClerkSupabaseClient();
  const { user } = useUser();

  const [notes, setNotes] = useState<WorkspaceClientNote[]>([]);
  const [uploads, setUploads] = useState<WorkspaceClientUpload[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!collabWorkspaceId) return;
    setLoading(true);
    setError(null);
    try {
      const [noteRows, uploadRows] = await Promise.all([
        listClientNotes(supabase, collabWorkspaceId, "pending"),
        listClientUploads(supabase, collabWorkspaceId, "pending"),
      ]);
      setNotes(noteRows);
      setUploads(uploadRows);
    } catch (err: any) {
      setError(err?.message ?? "No se pudo cargar la bandeja.");
    } finally {
      setLoading(false);
    }
  }, [collabWorkspaceId, supabase]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const updateNote = useCallback(
    async (noteId: string, status: ClientFeedbackStatus) => {
      if (!collabWorkspaceId) return;
      try {
        const updated = await updateClientNoteStatus(supabase, {
          noteId,
          status,
          handledBy: user?.id ?? null,
        });
        setNotes((prev) => prev.filter((note) => note.id !== updated.id));
        return updated;
      } catch (err: any) {
        throw err;
      }
    },
    [collabWorkspaceId, supabase, user?.id]
  );

  const updateUpload = useCallback(
    async (
      uploadId: string,
      status: ClientFeedbackStatus,
      options?: { forwardedFileId?: string | null; rejectedReason?: string | null }
    ) => {
      if (!collabWorkspaceId) return;
      try {
        const updated = await updateClientUploadStatus(supabase, {
          uploadId,
          status,
          userId: user?.id ?? null,
          forwardedFileId: options?.forwardedFileId ?? null,
          rejectedReason: options?.rejectedReason ?? null,
        });
        setUploads((prev) => prev.filter((upload) => upload.id !== updated.id));
        return updated;
      } catch (err: any) {
        throw err;
      }
    },
    [collabWorkspaceId, supabase, user?.id]
  );

  return {
    notes,
    uploads,
    loading,
    error,
    refetch: fetchAll,
    updateNote,
    updateUpload,
  };
}
