"use client";

import { AccessExpired, AccessRevoked } from "@/features/share/page/components";
import type { ShareContext } from "@/types/share";

import { useShareAccessPage } from "./hooks";
import { ShareAccessView } from "./ShareAccessView";

type Props = {
  token: string;
  context: ShareContext;
};

export function ShareAccessPage({ token, context }: Props) {
  const {
    status,
    workspace,
    document,
    clientName,
    workspaceTitle,
  } = useShareAccessPage({ token, context });

  if (status === "revoked") {
    return <AccessRevoked />;
  }

  if (status === "expired") {
    return <AccessExpired />;
  }

  if (!workspace) {
    return <AccessRevoked />;
  }

  return (
    <ShareAccessView
      token={token}
      workspace={workspace}
      document={document}
      workspaceTitle={workspaceTitle}
      clientName={clientName}
    />
  );
}
