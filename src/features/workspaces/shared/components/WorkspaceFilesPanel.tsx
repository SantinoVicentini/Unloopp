"use client";

import { useEffect, useMemo, useState } from "react";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { Paperclip, FileText, Image as ImageIcon, FileArchive, File, CheckSquare, Square, Trash2 } from "lucide-react";
import { FILES_BUCKET } from "@/lib/services/files";
import FileUploadModal from "./FileUploadModal";
import { useAnalysisSelection } from "@/stores/useAnalysisSelection";

type Row = {
  id: string;
  name: string;
  path: string;
  size: number | null;
  mime: string | null;
  created_at: string;
};

function iconFor(mime?: string | null) {
  if (!mime) return File;
  if (mime?.startsWith("image/")) return ImageIcon;
  if (mime?.includes("pdf") || mime?.includes("text")) return FileText;
  if (mime?.includes("zip") || mime?.includes("gzip")) return FileArchive;
  return File;
}

export default function WorkspaceFilesPanel({ clientId }: { clientId: number | string }) {
  const supabase = useClerkSupabaseClient();
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const clientIdNum = useMemo(() => Number(clientId), [clientId]);

  const toggle = useAnalysisSelection((s) => s.toggle);
  const setMany = useAnalysisSelection((s) => s.setMany);
  const clear = useAnalysisSelection((s) => s.clear);
  const selectedSet = useAnalysisSelection((s) => s.selectedByClient[clientIdNum]);
  const selected = selectedSet ? Array.from(selectedSet) : [];
  const isChecked = (id: string) => !!selectedSet && selectedSet.has(id);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("client_files")
        .select("id,name,path,size,mime,created_at")
        .eq("client_id", clientIdNum)
        .order("created_at", { ascending: false })
        .limit(50);
      if (!error) setItems(data || []);
      setLoading(false);
    };
    run();

    const channel = supabase
      .channel(`files-sidebar-${clientIdNum}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_files', filter: `client_id=eq.${clientIdNum}` }, () => run())
      .subscribe();
    const onUpdated = (e: any) => {
      const cid = e?.detail?.clientId;
      if (Number(cid) === clientIdNum) run();
    };
    if (typeof window !== 'undefined') window.addEventListener('client-files-updated', onUpdated);

    return () => {
      try { supabase.removeChannel(channel); } catch {}
      if (typeof window !== 'undefined') window.removeEventListener('client-files-updated', onUpdated);
    };
  }, [clientIdNum, supabase]);

  const deleteFile = async (row: Row) => {
    try {
      setDeletingId(row.id);
      const { error: sErr } = await supabase.storage.from(FILES_BUCKET).remove([row.path]);
      if (sErr) throw sErr;
      const { error: dErr } = await supabase.from("client_files").delete().eq("id", row.id);
      if (dErr) throw dErr;
      setItems((prev) => prev.filter((i) => i.id !== row.id));
      clear(clientIdNum);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Paperclip className="h-4 w-4 text-primary" /> Archivos
          <span className="text-xs text-muted-foreground">{items.length}</span>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground">Cargando…</div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border bg-background p-3 text-sm text-muted-foreground">
          No hay archivos todavía. Subí documentos para empezar.
        </div>
      ) : (
        <>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{selected.length > 0 ? `${selected.length} seleccionados` : `Sin selección`}</span>
            {items.length > 0 && (
              <button
                className="text-xs text-primary hover:underline"
                onClick={() => {
                  if (selected.length === items.length) clear(clientIdNum);
                  else setMany(clientIdNum, items.map(i => i.id));
                }}
              >
                {selected.length === items.length ? 'Quitar selección' : 'Seleccionar todo'}
              </button>
            )}
          </div>
          <ul className="space-y-2">
            {items.map((f) => {
              const Icon = iconFor(f.mime);
              const when = new Date(f.created_at).toLocaleDateString("es-AR");
              const checked = isChecked(f.id);
              return (
                <li key={f.id}
                    className="flex items-center justify-between rounded-lg border bg-background/50 px-3 py-2 text-sm cursor-pointer hover:bg-background/70"
                    onClick={() => toggle(clientIdNum, f.id)}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {checked ? <CheckSquare className="h-4 w-4 text-primary"/> : <Square className="h-4 w-4 text-muted-foreground"/>}
                    <Icon className="h-4 w-4 text-primary" />
                    <span className="truncate" title={f.name}>{f.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{when}</span>
                    <button
                      type="button"
                      title="Eliminar archivo"
                      className="text-muted-foreground hover:text-red-500"
                      onClick={(e) => { e.stopPropagation(); deleteFile(f); }}
                      disabled={deletingId === f.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className="mt-3">
        <FileUploadModal clientId={clientId} />
      </div>
    </div>
  );
}
