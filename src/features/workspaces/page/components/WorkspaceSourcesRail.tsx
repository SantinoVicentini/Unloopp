"use client";

import clsx from "clsx";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import FileUploadModal from "@/features/workspaces/shared/components/FileUploadModal";
import { FILES_BUCKET } from "@/lib/services/files";
import {
  File as FileIcon,
  FileArchive,
  FileText,
  Info,
  Loader2,
  UploadCloud,
  Image as ImageIcon,
  Share2,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type SupabaseRow = {
  id: string;
  name: string;
  path: string;
  size: number | null;
  mime: string | null;
  created_at: string;
};

export type WorkspaceSourceItem = {
  id: string;
  name: string;
  extension: string;
  mime: string | null;
  size: number | null;
  createdAt: string;
  path: string;
};

type WorkspaceSourcesRailProps = {
  clientId: number | string;
  onSelectSource?: (source: WorkspaceSourceItem | null) => void;
  onSave: () => void;
  onPublish: () => void;
  saveDisabled?: boolean;
  publishDisabled?: boolean;
  saving?: boolean;
  publishing?: boolean;
  saveTooltip?: string;
  publishTooltip?: string;
};

export function WorkspaceSourcesRail({
  clientId,
  onSelectSource,
  onSave,
  onPublish,
  saveDisabled,
  publishDisabled,
  saving,
  publishing,
  saveTooltip,
  publishTooltip,
}: WorkspaceSourcesRailProps) {
  const supabase = useClerkSupabaseClient();
  const clientIdNum = useMemo(() => Number(clientId), [clientId]);
  const [files, setFiles] = useState<WorkspaceSourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const selected = useMemo(
    () => files.find((file) => file.id === selectedId) ?? null,
    [files, selectedId]
  );

  useEffect(() => {
    onSelectSource?.(selected ?? null);
  }, [onSelectSource, selected]);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("client_files")
        .select("id,name,path,size,mime,created_at")
        .eq("client_id", clientIdNum)
        .order("created_at", { ascending: false })
        .limit(100);
      if (!error) {
        setFiles((data as SupabaseRow[]).map(mapRowToSource));
      }
      setLoading(false);
    };

    run();

    const channel = supabase
      .channel(`workspace-sources-${clientIdNum}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "client_files", filter: `client_id=eq.${clientIdNum}` },
        run
      )
      .subscribe();

    return () => {
      try {
        supabase.removeChannel(channel);
      } catch {
        // ignore
      }
    };
  }, [clientIdNum, supabase]);

const deleteFile = async (file: WorkspaceSourceItem) => {
    try {
      setDeletingId(file.id);
      const { error: storageError } = await supabase.storage.from(FILES_BUCKET).remove([file.path]);
      if (storageError) throw storageError;
      const { error } = await supabase.from("client_files").delete().eq("id", file.id);
      if (error) throw error;
      setFiles((prev) => prev.filter((item) => item.id !== file.id));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <aside className="flex h-full flex-col gap-4 rounded-[22px] border border-white/10 bg-[#0d1015] p-4 text-white shadow-[0_24px_60px_rgba(15,23,42,0.5)] lg:min-w-[320px] lg:max-w-[360px]">
      <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-white">Fuentes y acciones</p>
            <p className="text-xs text-white/55">
              Gestioná archivos y publica propuestas sin salir del panel.
            </p>
          </div>
          <FileUploadModal
            clientId={clientId}
            renderTrigger={({ open }) => (
              <button
                type="button"
                onClick={open}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/80 transition hover:border-white/40 hover:text-white"
              >
                <UploadCloud className="h-4 w-4" />
                Upload
              </button>
            )}
          />
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={onSave}
            disabled={saveDisabled || saving}
            title={saveTooltip}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/10 disabled:cursor-not-allowed disabled:border-white/5 disabled:text-white/40"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Guardar
          </button>
          <button
            type="button"
            onClick={onPublish}
            disabled={publishDisabled || publishing}
            title={publishTooltip}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-300/40 bg-emerald-400/15 px-3 py-1.5 text-sm font-medium text-emerald-100 transition hover:border-emerald-200/70 hover:bg-emerald-400/25 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {publishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Share2 className="h-3.5 w-3.5" />}
            Publicar
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden rounded-2xl border border-white/10 bg-black/25">
        <div className="flex items-center justify-between border-b border-white/5 px-3 py-2 text-[11px] uppercase tracking-[0.24em] text-white/45">
          Fuentes
          <span className="text-white/60">{files.length}</span>
        </div>
        <div className="max-h-[360px] overflow-y-auto px-3 py-3">
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-white/60">
              <Loader2 className="h-4 w-4 animate-spin" /> Buscando archivos…
            </div>
          ) : files.length === 0 ? (
            <p className="text-sm text-white/55">Aún no hay archivos. Subí el primero para empezar.</p>
          ) : (
            <ul className="space-y-2">
              {files.map((file) => (
                <li key={file.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(file.id)}
                    className={clsx(
                      "flex w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition",
                      file.id === selectedId
                        ? "border-white/35 bg-white/10"
                        : "border-white/10 bg-black/30 hover:border-white/20 hover:bg-black/40"
                    )}
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/80">
                      {getIconForMime(file.mime)}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium text-white">{file.name}</span>
                      <span className="text-[11px] uppercase tracking-[0.2em] text-white/45">
                        {file.extension} · {formatBytes(file.size)}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
        {selected ? (
          <div className="space-y-2 text-sm text-white/80">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-white/45">
              <Info className="h-4 w-4" />
              Preview
            </div>
            <p className="text-base font-semibold">{selected.name}</p>
            <p className="text-xs text-white/60">
              Subido el {new Date(selected.createdAt).toLocaleString("es-AR")}
            </p>
            <p className="text-sm text-white/70">
              Usa este archivo como referencia directa al pedirle ideas a la IA. Describe con /generate qué necesitas.
            </p>
            <button
              type="button"
              onClick={() => deleteFile(selected)}
              disabled={deletingId === selected.id}
              className="text-xs text-red-300 underline-offset-4 hover:underline disabled:opacity-50"
            >
              {deletingId === selected.id ? "Eliminando…" : "Eliminar fuente"}
            </button>
          </div>
        ) : (
          <p className="text-sm text-white/60">Seleccioná un archivo para ver sus detalles.</p>
        )}
      </div>
    </aside>
  );
}

function mapRowToSource(row: SupabaseRow): WorkspaceSourceItem {
  const extension = row.name.includes(".")
    ? row.name.split(".").pop()?.toUpperCase() ?? "FILE"
    : row.mime?.split("/").pop()?.toUpperCase() ?? "FILE";
  return {
    id: row.id,
    name: row.name,
    extension,
    mime: row.mime,
    size: row.size,
    createdAt: row.created_at,
    path: row.path,
  };
}

function getIconForMime(mime?: string | null) {
  if (!mime) return <FileIcon className="h-4 w-4" />;
  if (mime.startsWith("image/")) return <ImageIcon className="h-4 w-4" />;
  if (mime.includes("pdf") || mime.includes("text")) return <FileText className="h-4 w-4" />;
  if (mime.includes("zip") || mime.includes("gzip")) return <FileArchive className="h-4 w-4" />;
  return <FileIcon className="h-4 w-4" />;
}

function formatBytes(bytes?: number | null) {
  if (!bytes) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
