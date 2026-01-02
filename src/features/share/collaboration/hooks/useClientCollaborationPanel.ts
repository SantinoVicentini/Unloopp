"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInlineToast } from "@/hooks/useInlineToast";
import { getErrorMessage, setRootOffset } from "../utils";
import { useShareInbox } from "./useShareInbox";

export function useClientCollaborationPanel(token: string, clientName?: string | null) {
  const [open, setOpen] = useState(false);
  const [panelWidth, setPanelWidth] = useState(520);

  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fileKey, setFileKey] = useState(0);

  const { toast, showError, showSuccess } = useInlineToast();

  const messageRef = useRef<HTMLTextAreaElement | null>(null);

  const { notes, uploads, loading, loadInbox, sendNote, uploadFiles } = useShareInbox(token);

  useEffect(() => {
    loadInbox().catch((err) =>
      showError(
        getErrorMessage(
          err,
          "No pudimos cargar la actividad. Intenta nuevamente."
        )
      )
    );
  }, [loadInbox, showError]);

  useEffect(() => {
    if (!open) {
      setRootOffset(0);
      return;
    }
    setRootOffset(panelWidth);
    return () => setRootOffset(0);
  }, [open, panelWidth]);

  const recomputeWidth = useCallback(() => {
    if (typeof window === "undefined") return;
    const ideal = Math.min(window.innerWidth * 0.46, 520);
    setPanelWidth(ideal);
    if (open) setRootOffset(ideal);
  }, [open]);

  useEffect(() => {
    recomputeWidth();
    if (typeof window === "undefined") return;
    const handler = () => recomputeWidth();
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [recomputeWidth]);

  useEffect(() => {
    if (!open) return;
    if (typeof window === "undefined") return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [open]);

  useEffect(() => {
    const control = messageRef.current;
    if (!control) return;
    control.style.height = "auto";
    control.style.height = `${Math.min(control.scrollHeight, 220)}px`;
  }, [message]);

  const orderedNotes = useMemo(
    () =>
      [...notes].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [notes]
  );

  const orderedUploads = useMemo(
    () =>
      [...uploads].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [uploads]
  );

  const firstName = useMemo(() => {
    if (!clientName) return null;
    const trimmed = clientName.trim();
    if (!trimmed) return null;
    return trimmed.split(/\s+/)[0];
  }, [clientName]);

  const headline = firstName
    ? `Hola ${firstName}, deja tus comentarios`
    : "Colabora con esta propuesta";

  const sendMessage = useCallback(async () => {
    if (!message.trim() || sending) return;
    setSending(true);
    try {
      await sendNote(message);
      setMessage("");
      showSuccess("Comentario enviado.");
    } catch (err) {
      showError(getErrorMessage(err, "No se pudo enviar el comentario."));
    } finally {
      setSending(false);
    }
  }, [message, sending, sendNote, showError, showSuccess]);

  const uploadSelectedFiles = useCallback(async () => {
    if (!files || files.length === 0 || uploading) return;
    setUploading(true);
    try {
      await uploadFiles(files);
      setFiles(null);
      setFileKey((prev) => prev + 1);
      showSuccess("Archivo recibido.");
    } catch (err) {
      showError(getErrorMessage(err, "No se pudo subir el archivo."));
    } finally {
      setUploading(false);
    }
  }, [files, uploadFiles, uploading, showError, showSuccess]);

  const composerDisabled = sending || message.trim().length === 0;

  return {
    open,
    setOpen,
    panelWidth,
    headline,
    orderedNotes,
    orderedUploads,
    loadingInbox: loading,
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
  };
}
