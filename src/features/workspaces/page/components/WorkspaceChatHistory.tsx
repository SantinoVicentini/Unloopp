"use client";

import { useEffect, useState } from "react";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { Clock } from "lucide-react";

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

type Props = {
  workspaceId: string;
  className?: string;
};

export function WorkspaceChatHistory({ workspaceId, className }: Props) {
  const supabase = useClerkSupabaseClient();
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number | "">("");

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
      .channel(`ws_saved_props_dropdown_${workspaceId}`)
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
    if (typeof window !== "undefined") {
      window.addEventListener("workspace-proposals-updated", onUpdated);
    }

    return () => {
      try {
        supabase.removeChannel(channel);
      } catch {}
      if (typeof window !== "undefined") {
        window.removeEventListener("workspace-proposals-updated", onUpdated);
      }
    };
  }, [workspaceId, supabase]);

  const handleSelect = (value: string) => {
    if (!value) {
      setSelected("");
      return;
    }
    const proposal = items.find((item) => String(item.id) === value);
    setSelected(Number(value));
    if (proposal) {
      window.dispatchEvent(
        new CustomEvent("workspace:open-proposal", {
          detail: { workspaceId, proposal },
        })
      );
    }
  };

  return (
    <div
      className={`rounded-2xl border border-white/10 bg-black/20 px-3 py-3 text-white/70 ${className ?? ""}`}
    >
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-white/45">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3 text-white/60" />
          Historial
        </span>
        <span>{items.length}</span>
      </div>
      {loading ? (
        <p className="mt-3 text-xs">Cargando…</p>
      ) : items.length === 0 ? (
        <p className="mt-3 text-xs">Todavía no guardaste conversaciones.</p>
      ) : (
        <label className="mt-3 block text-[10px] uppercase tracking-[0.18em] text-white/45">
          Conversaciones
          <select
            className="mt-2 w-full rounded-lg border border-white/20 bg-black/40 px-2.5 py-1.5 text-xs text-white focus:border-white/50 focus:outline-none"
            value={selected}
            onChange={(event) => handleSelect(event.target.value)}
          >
            <option value="">Elegí una conversación</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {getProposalName(item)} —{" "}
                {new Date(item.created_at).toLocaleDateString("es-AR")}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
