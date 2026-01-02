"use client";

import { useEffect, useMemo, useState } from "react";
import { UploadCloud, X, Trash2, Loader2 } from "lucide-react";
import { useSession } from "@clerk/nextjs";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { FILES_BUCKET } from "@/lib/services/files";

type Props = { clientId: string | number; compact?: boolean };

type DbFile = {
  id: string;
  name: string;
  path: string;
  size: number | null;
  mime: string | null;
  created_at: string;
};

export default function FileUploadArea({ clientId, compact }: Props) {
  const { session } = useSession();
  const supabase = useClerkSupabaseClient();

  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [items, setItems] = useState<DbFile[]>([]);

  const clientIdNum = useMemo(() => Number(clientId), [clientId]);

  // Helpers
  const fmtSize = (bytes?: number | null) => {
    if (!bytes && bytes !== 0) return "-";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  };

  // Fetch inicial de archivos del cliente
  const fetchFiles = async () => {
    setLoadingList(true);
    setError(null);
    try {
      const { data, error: dErr } = await supabase
        .from("client_files")
        .select("id,name,path,size,mime,created_at")
        .eq("client_id", clientIdNum)
        .order("created_at", { ascending: false });

      if (dErr) throw dErr;
      setItems(data || []);
    } catch (e: any) {
      const msg =
        e?.message ||
        e?.error_description ||
        e?.statusText ||
        JSON.stringify(e);
      setError(`No se pudieron cargar los archivos: ${msg}`);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientIdNum]);

  // Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.currentTarget.files;
    if (!fileList || fileList.length === 0) return;
    setFiles((prev) => [...prev, ...Array.from(fileList)]);
  };

  const handleRemoveSelected = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const token = await session?.getToken({ template: "supabase" });
      if (!token) {
        setError("No hay token de Clerk. Iniciá sesión y recargá la página.");
        return;
      }

      for (const file of files) {
        const uuid = crypto.randomUUID();
        const clean = file.name.replace(/\s+/g, "_");
        const path = `${clientId}/${uuid}-${clean}`;

        // 1) Subir a Storage
        const { error: sErr } = await supabase.storage
          .from(FILES_BUCKET)
          .upload(path, file, {
            upsert: false,
            contentType: file.type || undefined,
          });

        if (sErr) throw new Error(`storage: ${sErr.message}`);

        // 2) Insertar metadatos en DB
        const { error: dErr } = await supabase.from("client_files").insert({
          client_id: clientIdNum,
          name: file.name,
          path,
          size: file.size ?? null,
          mime: file.type || null,
        });

        if (dErr) throw new Error(`db: ${dErr.message}`);
      }

      setFiles([]);
      setSuccessMsg("Archivos subidos correctamente.");
      // refrescamos la lista propia
      await fetchFiles();
      // notificar al resto de la UI (picker central, sidebar)
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("client-files-updated", { detail: { clientId: clientIdNum } })
        );
      }
    } catch (e: any) {
      const msg =
        e?.message ||
        e?.error_description ||
        e?.statusText ||
        JSON.stringify(e);
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (row: DbFile) => {
    setDeletingId(row.id);
    setError(null);
    setSuccessMsg(null);

    try {
      // 1) Borrar del Storage
      const { error: sErr } = await supabase.storage
        .from(FILES_BUCKET)
        .remove([row.path]);

      if (sErr) throw new Error(`storage: ${sErr.message}`);

      // 2) Borrar fila de DB
      const { error: dErr } = await supabase
        .from("client_files")
        .delete()
        .eq("id", row.id);

      if (dErr) throw new Error(`db: ${dErr.message}`);

      // 3) Refrescar lista (optimista)
      setItems((prev) => prev.filter((it) => it.id !== row.id));
      setSuccessMsg("Archivo eliminado.");
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("client-files-updated", { detail: { clientId: clientIdNum } })
        );
      }
    } catch (e: any) {
      const msg =
        e?.message ||
        e?.error_description ||
        e?.statusText ||
        JSON.stringify(e);
      setError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="border rounded-xl p-6 text-sm text-foreground bg-card/60 backdrop-blur">
      {/* Mensajes */}
      {successMsg && (
        <div className="mb-4 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-emerald-300">
          {successMsg}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-md border border-red-500/20 bg-red-500/10 px-3 py-2 text-red-300">
          {error}
        </div>
      )}

      {/* Intro (opcional compact) */}
      {!compact && (
        <p className="mb-4 text-sm text-muted-foreground">
          Subí documentos, imágenes o cualquier archivo relevante para este proyecto. Nos ayuda a tener todo organizado desde el principio.
        </p>
      )}

      <label
        htmlFor="file-upload"
        className="flex flex-col items-center justify-center cursor-pointer p-6 border-2 border-dashed border-white/15 rounded-lg hover:bg-muted transition"
      >
        <UploadCloud className="w-8 h-8 text-slate-300 mb-2" />
        <span className="font-medium text-foreground">
          Arrastrá tus archivos o hacé clic para subir
        </span>
        <input
          id="file-upload"
          type="file"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </label>

      {/* Seleccionados (previos a subir) */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="font-semibold">Archivos seleccionados:</p>
          <ul className="space-y-1">
            {files.map((file, index) => (
              <li
                key={index}
                className="flex items-center justify-between bg-background/60 px-3 py-2 rounded"
              >
                <span className="truncate">
                  {file.name}{" "}
                  <span className="text-muted-foreground">· {fmtSize(file.size)}</span>
                </span>
                <button
                  onClick={() => handleRemoveSelected(index)}
                  className="text-muted-foreground hover:text-red-400"
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>

          <button
            onClick={handleUpload}
            disabled={uploading}
            className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded transition disabled:opacity-50 bg-[linear-gradient(90deg,#2563EB_0%,#60A5FA_100%)] text-white hover:opacity-90"
          >
            {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
            {uploading ? "Subiendo..." : "Subir archivos"}
          </button>
        </div>
      )}

      {/* Lista de archivos ya subidos */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-semibold">Archivos del cliente</p>
          {loadingList && (
            <span className="text-xs text-slate-500 inline-flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" /> cargando…
            </span>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-md border border-white/10 bg-background/40 px-3 py-2 text-muted-foreground">
            Aún no hay archivos cargados.
          </div>
        ) : (
          <ul className="space-y-2">
            {items.map((row) => (
              <li
                key={row.id}
                className="flex items-center justify-between rounded-md border border-white/10 bg-background/40 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{row.name}</p>
                  <p className="text-xs text-slate-500">
                    {fmtSize(row.size)} · {" "}
                    {new Date(row.created_at).toLocaleString("es-AR")}
                  </p>
                </div>

                <button
                  onClick={() => handleDelete(row)}
                  disabled={deletingId === row.id}
                  className="inline-flex items-center gap-2 rounded-md border border-white/10 px-2 py-1 text-foreground hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
                  title="Eliminar archivo"
                >
                  {deletingId === row.id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Eliminando…
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />
                      Eliminar
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
