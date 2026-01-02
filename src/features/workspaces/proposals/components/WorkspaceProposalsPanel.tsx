"use client";

import { useEffect, useState } from "react";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { FileText, Trash2, BookmarkPlus } from "lucide-react";

type Row = {
  id: number;
  workspace_id: string | null;
  client_id: number | null;
  output: any;
  created_at: string;
};

function getProposalName(row: Row): string {
  const fromOutput =
    row.output?.name ?? row.output?.title ?? row.output?.resumen ?? null;
  if (typeof fromOutput === "string" && fromOutput.trim().length > 0) {
    return fromOutput.trim();
  }
  return `Propuesta ${new Date(row.created_at).toLocaleDateString("es-AR")}`;
}

export default function WorkspaceProposalsPanel({
  workspaceId,
}: {
  workspaceId: string;
}) {
  const supabase = useClerkSupabaseClient();
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("proposals")
      .select("id, workspace_id, client_id, output, created_at")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (!error) setItems((data as Row[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
    const channel = supabase
      .channel(`ws_saved_props_${workspaceId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "proposals",
          filter: `workspace_id=eq.${workspaceId}`,
        },
        fetchAll
      )
      .subscribe();

    const onUpdated = (e: any) => {
      const wid = e?.detail?.workspaceId;
      if (wid === workspaceId) fetchAll();
    };
    if (typeof window !== "undefined")
      window.addEventListener("workspace-proposals-updated", onUpdated);

    return () => {
      try {
        supabase.removeChannel(channel);
      } catch {}
      if (typeof window !== "undefined")
        window.removeEventListener("workspace-proposals-updated", onUpdated);
    };
  }, [workspaceId, supabase]);

  const del = async (row: Row) => {
    try {
      setDeletingId(row.id);
      await supabase
        .from("proposals")
        .delete()
        .eq("id", row.id);
      setItems((prev) => prev.filter((i) => i.id !== row.id));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <BookmarkPlus className="h-4 w-4 text-primary" /> Propuestas
          <span className="text-xs text-muted-foreground">{items.length}</span>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground">Cargando…</div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border bg-background p-3 text-sm text-muted-foreground">
          No hay propuestas guardadas todavía.
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between rounded-lg border bg-background/50 px-3 py-2 text-sm hover:bg-background/70 cursor-pointer"
              title={getProposalName(p)}
              onClick={() => {
                // Notificar a la vista central que se abra esta propuesta
                window.dispatchEvent(
                  new CustomEvent("workspace:open-proposal", {
                    detail: { workspaceId, proposal: p },
                  })
                );
              }}
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <span className="truncate">{getProposalName(p)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {new Date(p.created_at).toLocaleDateString("es-AR")}
                </span>
                <button
                  type="button"
                  title="Eliminar propuesta"
                  className="text-muted-foreground hover:text-red-500"
                  onClick={(e) => { e.stopPropagation(); del(p); }}
                  disabled={deletingId === p.id}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

