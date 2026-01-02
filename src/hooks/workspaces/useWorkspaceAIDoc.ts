"use client";

import { useEffect, useState } from "react";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import type { WorkspaceAIDocument } from "@/types/ai";

export function useWorkspaceAIDoc(workspaceId: string) {
  const supabase = useClerkSupabaseClient();
  const [doc, setDoc] = useState<WorkspaceAIDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLatest = async () => {
    const { data, error } = await supabase
      .from("workspace_ai_documents")
      .select("*")
      .eq("workspace_id", workspaceId)
      // Orden estable para evitar empates por timestamp
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    setDoc((data as WorkspaceAIDocument) ?? null);
  };

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;

    (async () => {
      try {
        await fetchLatest();
        channel = supabase
          .channel(`ws_ai_docs_${workspaceId}`)
          .on(
            "postgres_changes",
            {
              event: "*",
              schema: "public",
              table: "workspace_ai_documents",
              filter: `workspace_id=eq.${workspaceId}`,
            },
            fetchLatest
          )
          .subscribe();
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [workspaceId, supabase]);

  return { doc, loading, error, refetch: fetchLatest };
}
