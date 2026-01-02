import { useState, useCallback, useEffect } from "react";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { useUser } from "@clerk/nextjs";
import type { WorkspaceAccessLink } from "@/types/access";
import {
  createWorkspaceAccessLink,
  getWorkspaceAccessLink,
  reactivateWorkspaceAccessLink,
  revokeWorkspaceAccessLink,
} from "@/lib/services/workspaces";

type Options = {
  clientId?: number;
  autoFetch?: boolean;
};

export function useWorkspaceAccessLink(
  workspaceId: string | null | undefined,
  options: Options = {}
) {
  const supabase = useClerkSupabaseClient();
  const { user } = useUser();
  const clientId = options.clientId;
  const autoFetch = options.autoFetch ?? true;

  const [link, setLink] = useState<WorkspaceAccessLink | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!workspaceId) return;
    setLoading(true);
    setError(null);
    try {
      const current = await getWorkspaceAccessLink(supabase, workspaceId);
      setLink(current);
    } catch (err: any) {
      setError(err?.message ?? "No se pudo obtener el enlace.");
      setLink(null);
    } finally {
      setLoading(false);
    }
  }, [supabase, workspaceId]);

  useEffect(() => {
    if (!workspaceId || !autoFetch) return;
    refresh();
  }, [workspaceId, autoFetch, refresh]);

  const ensureUser = () => {
    if (!user?.id) throw new Error("Usuario no autenticado");
    return user.id;
  };

  const create = useCallback(
    async (params?: { expiresAt?: string | null }) => {
      if (!workspaceId) throw new Error("Workspace no definido");
      const userId = ensureUser();
      setLoading(true);
      setError(null);
      try {
        let created: WorkspaceAccessLink;
        const isExpired =
          link?.expires_at && new Date(link.expires_at) < new Date();
        if (link && (link.status === "revoked" || isExpired)) {
          created = await reactivateWorkspaceAccessLink(supabase, {
            linkId: link.id,
            expiresAt: params?.expiresAt ?? null,
          });
        } else {
          created = await createWorkspaceAccessLink(supabase, {
            workspaceId,
            clientId,
            userId,
          });
        }
        if (params?.expiresAt !== undefined) {
          created = await reactivateWorkspaceAccessLink(supabase, {
            linkId: created.id,
            expiresAt: params.expiresAt,
          });
        }
        setLink(created);
        return created;
      } catch (err: any) {
        setError(err?.message ?? "No se pudo generar el enlace.");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [clientId, link, supabase, workspaceId, user]
  );

  const revoke = useCallback(async () => {
    if (!workspaceId || !link) throw new Error("No hay enlace para revocar");
    const userId = ensureUser();
    setLoading(true);
    setError(null);
    try {
      const revoked = await revokeWorkspaceAccessLink(supabase, {
        linkId: link.id,
        userId,
      });
      setLink(revoked);
      return revoked;
    } catch (err: any) {
      setError(err?.message ?? "No se pudo revocar el enlace.");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [link, supabase, workspaceId, user]);

  const reactivate = useCallback(
    async (params?: { expiresAt?: string | null }) => {
      if (!workspaceId || !link) throw new Error("No hay enlace para activar");
      setLoading(true);
      setError(null);
      try {
        const updated = await reactivateWorkspaceAccessLink(supabase, {
          linkId: link.id,
          expiresAt: params?.expiresAt ?? null,
        });
        setLink(updated);
        return updated;
      } catch (err: any) {
        setError(err?.message ?? "No se pudo reactivar el enlace.");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [link, supabase, workspaceId]
  );

  return {
    link,
    loading,
    error,
    refresh,
    create,
    revoke,
    reactivate,
    hasLink: !!link,
  };
}
