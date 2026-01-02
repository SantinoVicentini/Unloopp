"use client";

import { useEffect, useState, useCallback } from "react";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import type { Workspace } from "@/types/workspace";

export function useWorkspaceById(workspaceId: string) {
  const supabase = useClerkSupabaseClient();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("id", workspaceId)
        .maybeSingle();
      if (error) throw error;
      setWorkspace(data as Workspace | null);
    } catch (e: any) {
      setError(e?.message ?? "Error al cargar workspace");
    } finally {
      setLoading(false);
    }
  }, [workspaceId, supabase]);

  useEffect(() => {
    fetchWs();
  }, [fetchWs]);

  return { workspace, loading, error, refetch: fetchWs };
}

