"use client";

import { useEffect, useState, useMemo } from "react";
import { useAnalysisSelection } from "@/stores/useAnalysisSelection";
import { CheckSquare, Square, Files, Trash2 } from "lucide-react";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { FILES_BUCKET } from "@/lib/services/files";
import FileUploadModal from "@/features/workspaces/shared/components/FileUploadModal";

type Row = {
  id: string;
  name: string;
  path: string;
  size: number | null;
  mime: string | null;
  created_at: string;
};

export default function AnalysisFilePicker({ clientId }: { clientId: number | string }) {
  const supabase = useClerkSupabaseClient();
  const clientIdNum = useMemo(() => Number(clientId), [clientId]);
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const toggle = useAnalysisSelection((s) => s.toggle);
  const setMany = useAnalysisSelection((s) => s.setMany);
  const clear = useAnalysisSelection((s) => s.clear);
  // Suscribimos al set concreto para re-renderizar correctamente
  const selectedSet = useAnalysisSelection((s) => s.selectedByClient[clientIdNum]);
  const selected = selectedSet ? Array.from(selectedSet) : [];
  const isChecked = (id: string) => !!selectedSet && selectedSet.has(id);
  const allSelected = items.length > 0 && selected.length === items.length;
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("client_files")
        .select("id,name,path,size,mime,created_at")
        .eq("client_id", clientIdNum)
        .order("created_at", { ascending: false });
      if (!error) setItems(data || []);
      setLoading(false);
    };
    run();

    // Realtime: refrescar cuando haya INSERT/DELETE de archivos del cliente
    const channel = supabase
      .channel(`files-${clientIdNum}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'client_files', filter: `client_id=eq.${clientIdNum}` },
        () => run()
      )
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

  const toggleAll = () => {
    if (allSelected) clear(clientIdNum);
    else setMany(clientIdNum, items.map((i) => i.id));
  };

  const deleteFile = async (row: Row) => {
    try {
      setDeletingId(row.id);
      const { error: sErr } = await supabase.storage.from(FILES_BUCKET).remove([row.path]);
      if (sErr) throw sErr;
      const { error: dErr } = await supabase.from("client_files").delete().eq("id", row.id);
      if (dErr) throw dErr;
      // Optimista
      setItems((prev) => prev.filter((i) => i.id !== row.id));
      clear(clientIdNum); // sacar de selección si estaba
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Files className="h-4 w-4 text-primary" /> Seleccioná archivos para el análisis
        </div>
        {items.length > 0 && (
          <button onClick={toggleAll} className="text-xs text-primary hover:underline">
            {allSelected ? "Quitar selección" : "Seleccionar todo"}
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground">Cargando…</div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border bg-background p-3 text-sm text-muted-foreground">
          No hay archivos aún. Subí documentos para empezar.
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((f) => {
            const checked = isChecked(f.id);
            return (
              <li
                key={f.id}
                className="flex items-center justify-between rounded-lg border bg-background/50 px-3 py-2 text-sm hover:bg-background/70 cursor-pointer"
                onClick={() => toggle(clientIdNum, f.id)}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {checked ? (
                    <CheckSquare className="h-4 w-4 text-primary" />
                  ) : (
                    <Square className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="truncate" title={f.name}>{f.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    {new Date(f.created_at).toLocaleDateString("es-AR")}
                  </span>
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
      )}
      {items.length > 0 && (
        <div className="mt-2 text-xs text-muted-foreground">
          {selected.length > 0 ? `${selected.length} seleccionados` : `Sin selección`}
        </div>
      )}
      {/* Boton de subida alineado con el panel derecho */}
      <div className="mt-4">
        <FileUploadModal
          clientId={clientId}
          renderTrigger={({ open }) => (
            <button
              type="button"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-white bg-[linear-gradient(90deg,#2563EB_0%,#60A5FA_100%)] hover:opacity-90"
              onClick={open}
            >
              Subir archivos
            </button>
          )}
        />
      </div>
    </div>
  );
}
