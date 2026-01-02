import { useCallback, useMemo, useState } from "react";
import { useClientWorkspace } from "@/hooks/workspaces/useClientWorkspace";
import { useWorkspaceAccessLink } from "@/hooks/workspaces/useWorkspaceAccessLink";
import { buildWorkspaceShareUrl } from "@/lib/services/workspaces";
import type {
  WorkspaceAccessLink,
  WorkspaceAccessStatus,
} from "@/types/access";
import { STATUS_HEADLINE } from "../constants";

type UseInviteClientAccessParams = {
  collabWorkspaceId?: string;
  clientId?: string;
};

type UseInviteClientAccessResult = {
  clientIdNumber: number | null;
  resolvedWorkspaceId: string | null;
  workspaceLoading: boolean;
  workspaceError: string | null;
  refetchWorkspace: () => Promise<void>;
  link: WorkspaceAccessLink | null;
  loading: boolean;
  error: string | null;
  create: () => Promise<WorkspaceAccessLink | void>;
  revoke: () => Promise<WorkspaceAccessLink | void>;
  reactivate: () => Promise<WorkspaceAccessLink | void>;
  status: WorkspaceAccessStatus;
  statusCopy: string;
  shareUrl: string | null;
  expiresCopy: string | null;
  copied: boolean;
  handleCopy: () => Promise<void>;
  showCreateButton: boolean;
  showReactivateButton: boolean;
  showRevokeButton: boolean;
};

export function useInviteClientAccess(
  params: UseInviteClientAccessParams
): UseInviteClientAccessResult {
  const clientIdNumber = params.clientId ? Number(params.clientId) : null;

  const {
    collabWorkspace,
    loading: workspaceLoading,
    error: workspaceError,
    refetch: refetchWorkspace,
  } = useClientWorkspace(clientIdNumber ?? 0, {
    kind: "private",
    includeCollab: true,
  });

  const resolvedWorkspaceId = useMemo(() => {
    if (params.collabWorkspaceId) {
      return params.collabWorkspaceId;
    }
    return collabWorkspace?.id ?? null;
  }, [collabWorkspace?.id, params.collabWorkspaceId]);

  const {
    link,
    loading,
    error,
    create,
    revoke,
    reactivate,
  } = useWorkspaceAccessLink(resolvedWorkspaceId, {
    clientId: clientIdNumber ?? undefined,
    autoFetch: true,
  });

  const status: WorkspaceAccessStatus = useMemo(() => {
    if (!link) {
      return "revoked";
    }
    if (link.expires_at && new Date(link.expires_at) < new Date()) {
      return "expired";
    }
    return link.status;
  }, [link]);

  const shareUrl = useMemo(() => {
    if (!link?.token) {
      return null;
    }
    return buildWorkspaceShareUrl(link.token);
  }, [link?.token]);

  const expiresCopy = useMemo(() => {
    if (!link?.expires_at) {
      return null;
    }

    try {
      const date = new Date(link.expires_at);
      return new Intl.DateTimeFormat("es-AR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    } catch {
      return null;
    }
  }, [link?.expires_at]);

  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!shareUrl) {
      return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("No se pudo copiar el enlace", err);
    }
  }, [shareUrl]);

  const showCreateButton = !link || status === "revoked";
  const showReactivateButton = Boolean(link) && status !== "active";
  const showRevokeButton = Boolean(link) && status === "active";

  return {
    clientIdNumber,
    resolvedWorkspaceId,
    workspaceLoading,
    workspaceError,
    refetchWorkspace,
    link,
    loading,
    error,
    create,
    revoke,
    reactivate,
    status,
    statusCopy: STATUS_HEADLINE[status],
    shareUrl,
    expiresCopy,
    copied,
    handleCopy,
    showCreateButton,
    showReactivateButton,
    showRevokeButton,
  };
}
