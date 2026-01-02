"use client";

import { useEffect, useState, useCallback } from "react";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { useAppStore } from "@/stores/useAppStores";
import type { Workspace } from "@/types/workspace";
import { useUser } from "@clerk/nextjs";

type Options = {
  kind?: Workspace["kind"];
  includeCollab?: boolean;
};

export function useClientWorkspace(clientId: number, options: Options = {}) {
  const supabase = useClerkSupabaseClient();
  const agency = useAppStore((s) => s.agency);
  const preferredKind = options.kind ?? "private";
  const includeCollab = options.includeCollab ?? true;

  const { user } = useUser();

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [collabWorkspace, setCollabWorkspace] = useState<Workspace | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const kindsToFetch =
        includeCollab || preferredKind === "client_collab"
          ? ["private", "client_collab"]
          : [preferredKind];

      const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("client_id", clientId)
        .in("kind", kindsToFetch);

      if (error) throw error;

      const rows = (data as Workspace[] | null) ?? [];
      const preferred = rows.find((row) => row.kind === preferredKind) ?? null;
      let collab = rows.find((row) => row.kind === "client_collab") ?? null;

      setWorkspace(preferred ?? null);

      if (
        preferredKind === "private" &&
        includeCollab &&
        preferred &&
        !collab
      ) {
        if (!user?.id) {
          setCollabWorkspace(null);
        } else {
          try {
            collab = await ensureCollabWorkspaceViaApi(preferred.id);
            if (collab && (!preferred.linked_workspace_id || preferred.linked_workspace_id !== collab.id)) {
              setWorkspace({ ...preferred, linked_workspace_id: collab.id });
            }
          } catch (collabErr) {
            console.error("No se pudo preparar el workspace colaborativo", collabErr);
          }
        }
      }

      setCollabWorkspace(collab ?? null);
    } catch (e: any) {
      setError(e?.message ?? "Error al cargar workspace");
    } finally {
      setLoading(false);
    }
  }, [agency?.id, clientId, includeCollab, preferredKind, supabase, user?.id]);

  const createWorkspace = useCallback(async () => {
    if (!user?.id) throw new Error("Usuario no autenticado");
    if (!agency?.id) throw new Error("Agencia no cargada");
    setError(null);
    const payload = {
      agency_id: agency.id,
      client_id: clientId,
      title: "Workspace",
      status: "active" as const,
      summary: {},
      kind: preferredKind,
      created_by: user.id,
    };

    const { data, error } = await supabase
      .from("workspaces")
      .insert(payload)
      .select("*")
      .single();

    if (error) throw error;
    const ws = data as Workspace;
    let resultingWorkspace = ws;
    setWorkspace(ws);

    // Ensure collaborative workspace exists and is linked when we are creating the private view
    if (preferredKind === "private" && includeCollab) {
      try {
        const collab = await ensureCollabWorkspaceViaApi(ws.id);
        setCollabWorkspace(collab);
        if (
          collab &&
          (!ws.linked_workspace_id || ws.linked_workspace_id !== collab.id)
        ) {
          resultingWorkspace = { ...ws, linked_workspace_id: collab.id };
          setWorkspace(resultingWorkspace);
        }
      } catch (err) {
        console.error("No se pudo crear el workspace colaborativo", err);
      }
    }

    // agregar owner como miembro (si existe tabla/policies)
    try {
      await supabase
        .from("workspace_members")
        .insert({ workspace_id: ws.id, user_id: user.id, role: "owner" });
    } catch (err) {
      console.warn("No se pudo agregar owner al workspace_members:", err);
    }

    return resultingWorkspace;
  }, [
    agency?.id,
    clientId,
    includeCollab,
    preferredKind,
    supabase,
    user?.id,
  ]);

  useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  return {
    workspace,
    collabWorkspace,
    loading,
    error,
    refetch: fetchWorkspace,
    createWorkspace,
  };
}

async function ensureCollabWorkspaceViaApi(workspaceId: string) {
  if (typeof window === "undefined") return null;
  const res = await fetch(`/api/workspaces/${workspaceId}/ensure-collab`, {
    method: "POST",
    credentials: "include",
  });
  if (res.status === 401 || res.status === 403 || res.status === 400) {
    return null;
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    console.error("ensure-collab fallo", res.status, data);
    return null;
  }
  const data = (await res.json()) as { workspace: Workspace | null };
  return data.workspace ?? null;
}
