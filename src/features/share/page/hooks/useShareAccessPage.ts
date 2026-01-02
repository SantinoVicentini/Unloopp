"use client";

import { useMemo } from "react";

import type { ShareContext } from "@/types/share";

type Params = {
  token: string;
  context: ShareContext;
};

type ShareAccessView = {
  status: ShareContext["status"];
  token: string;
  workspaceTitle: string;
  clientName: string | null;
  clientFirstName: string | null;
  workspace: ShareContext["workspace"];
  document: ShareContext["document"];
};

export function useShareAccessPage({ token, context }: Params): ShareAccessView {
  const workspace = context.workspace ?? null;
  const document = context.document ?? null;
  const clientName = context.clientName ?? null;

  const workspaceTitle = useMemo(() => {
    if (!workspace?.title) return "Workspace compartido";
    const trimmed = workspace.title.trim();
    return trimmed.length > 0 ? trimmed : "Workspace compartido";
  }, [workspace?.title]);

  const clientFirstName = useMemo(() => {
    if (!clientName) return null;
    const trimmed = clientName.trim();
    if (!trimmed) return null;
    return trimmed.split(/\s+/)[0];
  }, [clientName]);

  return {
    status: context.status,
    token,
    workspaceTitle,
    clientName,
    clientFirstName,
    workspace,
    document,
  };
}
