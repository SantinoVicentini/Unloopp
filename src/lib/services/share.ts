import type { WorkspaceAccessLink } from "@/types/access";
import type { ShareContext, ShareStatus } from "@/types/share";
import type { Workspace } from "@/types/workspace";
import type { WorkspaceAIDocument } from "@/types/ai";

import { getSupabaseServiceRoleClient } from "@/lib/supabase/supabaseClients";

async function getShareLinkByToken(token: string): Promise<WorkspaceAccessLink | null> {
  const supabase = getSupabaseServiceRoleClient();

  const { data, error } = await supabase
    .from("workspace_access_links")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  if (error) {
    console.error("share service error fetching link", error);
    return null;
  }

  return (data as WorkspaceAccessLink | null) ?? null;
}

function resolveShareStatus(link: WorkspaceAccessLink | null): ShareStatus {
  if (!link) return "revoked";
  if (link.status !== "active") return "revoked";
  if (link.expires_at && new Date(link.expires_at) < new Date()) return "expired";
  return "active";
}

async function getWorkspace(link: WorkspaceAccessLink): Promise<Workspace | null> {
  const supabase = getSupabaseServiceRoleClient();

  const { data, error } = await supabase
    .from("workspaces")
    .select("*")
    .eq("id", link.workspace_id)
    .maybeSingle();

  if (error) {
    console.error("share service workspace fetch error", error);
    return null;
  }

  return (data as Workspace | null) ?? null;
}

async function getLatestApprovedDocument(workspaceId: string): Promise<WorkspaceAIDocument | null> {
  const supabase = getSupabaseServiceRoleClient();

  const { data, error } = await supabase
    .from("workspace_ai_documents")
    .select("*")
    .eq("published_workspace_id", workspaceId)
    .eq("status", "approved")
    .order("published_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("share service document fetch error", error);
    return null;
  }

  return (data as WorkspaceAIDocument | null) ?? null;
}

async function getClientName(workspace: Workspace): Promise<string | null> {
  const supabase = getSupabaseServiceRoleClient();

  const { data, error } = await supabase
    .from("clients")
    .select("name")
    .eq("id", workspace.client_id)
    .maybeSingle();

  if (error) {
    console.warn("share service client fetch error", error);
    return null;
  }

  return ((data as { name?: string } | null)?.name ?? null) ?? null;
}

export async function fetchShareContext(token: string): Promise<ShareContext> {
  const link = await getShareLinkByToken(token);
  const status = resolveShareStatus(link);

  if (!link || status !== "active") {
    return { status, link, workspace: null, document: null, clientName: null };
  }

  const workspace = await getWorkspace(link);

  if (!workspace) {
    return { status: "revoked", link, workspace: null, document: null, clientName: null };
  }

  const [document, clientName] = await Promise.all([
    getLatestApprovedDocument(workspace.id),
    getClientName(workspace),
  ]);

  return { status, link, workspace, document, clientName };
}

export async function touchShareLinkUsage(link: WorkspaceAccessLink): Promise<void> {
  const supabase = getSupabaseServiceRoleClient();

  const now = new Date().toISOString();
  const usage = (link.usage_count ?? 0) + 1;

  try {
    await supabase
      .from("workspace_access_links")
      .update({
        usage_count: usage,
        first_used_at: link.first_used_at ?? now,
        last_used_at: now,
      })
      .eq("id", link.id);
  } catch (error) {
    console.warn("share service could not update link usage", error);
  }
}
