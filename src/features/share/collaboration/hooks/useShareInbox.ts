import { useCallback, useState } from "react";

import type { ClientNote, ClientUpload } from "@/types/share";

export function useShareInbox(token: string) {
  const [notes, setNotes] = useState<ClientNote[]>([]);
  const [uploads, setUploads] = useState<ClientUpload[]>([]);
  const [loading, setLoading] = useState(false);

  const loadInbox = useCallback(async () => {
    setLoading(true);
    try {
      const [notesRes, uploadsRes] = await Promise.all([
        fetch(`/api/share/${token}/notes`, { cache: "no-store" }),
        fetch(`/api/share/${token}/uploads`, { cache: "no-store" }),
      ]);

      if (!notesRes.ok) {
        const data = await notesRes.json().catch(() => ({}));
        throw new Error(data?.error ?? "No se pudieron cargar los comentarios.");
      }

      if (!uploadsRes.ok) {
        const data = await uploadsRes.json().catch(() => ({}));
        throw new Error(data?.error ?? "No se pudieron cargar los archivos.");
      }

      const notesJson = (await notesRes.json()) as { notes?: ClientNote[] };
      const uploadsJson = (await uploadsRes.json()) as { uploads?: ClientUpload[] };

      setNotes(notesJson.notes ?? []);
      setUploads(uploadsJson.uploads ?? []);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const sendNote = useCallback(
    async (body: string) => {
      const response = await fetch(`/api/share/${token}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.error ?? "No se pudo enviar el comentario.");
      }

      await loadInbox();
    },
    [loadInbox, token]
  );

  const uploadFiles = useCallback(
    async (files: FileList) => {
      const form = new FormData();
      Array.from(files).forEach((file) => form.append("files", file));

      const response = await fetch(`/api/share/${token}/uploads`, {
        method: "POST",
        body: form,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.error ?? "No se pudo subir el archivo.");
      }

      await loadInbox();
    },
    [loadInbox, token]
  );

  return {
    notes,
    uploads,
    loading,
    loadInbox,
    sendNote,
    uploadFiles,
  };
}
