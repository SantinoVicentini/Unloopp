"use client";

import { InviteAccessSkeleton } from "./components/InviteAccessSkeleton";
import { InviteClientCard } from "./components/InviteClientCard";
import { InviteClientEmptyState } from "./components/InviteClientEmptyState";
import { useInviteClientAccess } from "./hooks/useInviteClientAccess";

type Props = {
  collabWorkspaceId?: string;
  clientId?: string;
  className?: string;
};

export default function InviteClientToWorkspace({
  collabWorkspaceId,
  clientId,
  className,
}: Props) {
  const {
    workspaceLoading,
    workspaceError,
    resolvedWorkspaceId,
    refetchWorkspace,
    link,
    loading,
    error,
    create,
    revoke,
    reactivate,
    status,
    statusCopy,
    shareUrl,
    expiresCopy,
    copied,
    handleCopy,
    showCreateButton,
    showReactivateButton,
    showRevokeButton,
  } = useInviteClientAccess({ collabWorkspaceId, clientId });

  if (workspaceLoading) {
    return (
      <InviteAccessSkeleton
        className={className}
        text="Preparando acceso para el cliente..."
      />
    );
  }

  if (!resolvedWorkspaceId) {
    return (
      <InviteClientEmptyState
        className={className}
        error={workspaceError}
        onRetry={() => {
          void refetchWorkspace();
        }}
      />
    );
  }

  return (
    <InviteClientCard
      className={className}
      status={status}
      statusCopy={statusCopy}
      shareUrl={shareUrl}
      expiresCopy={expiresCopy}
      link={link}
      copied={copied}
      loading={loading}
      error={error}
      onCopy={handleCopy}
      onCreate={() => {
        void create();
      }}
      onReactivate={() => {
        void reactivate();
      }}
      onRevoke={() => {
        void revoke();
      }}
      showCreateButton={showCreateButton}
      showReactivateButton={showReactivateButton}
      showRevokeButton={showRevokeButton}
    />
  );
}
