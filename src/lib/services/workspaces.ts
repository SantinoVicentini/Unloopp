import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  WorkspaceAccessLink,
  WorkspaceClientNote,
  WorkspaceClientUpload,
  ClientFeedbackStatus,
} from "@/types/access";
import type { WorkspaceAIDocument } from "@/types/ai";

type AnySupabase = SupabaseClient<any, string, any>;

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function generateAccessToken() {
  const cryptoObj =
    typeof globalThis !== "undefined"
      ? (globalThis.crypto as Crypto | undefined)
      : undefined;

  if (cryptoObj?.randomUUID) {
    return cryptoObj.randomUUID().replace(/-/g, "");
  }

  if (cryptoObj?.getRandomValues) {
    const buffer = new Uint8Array(16);
    cryptoObj.getRandomValues(buffer);
    return bytesToHex(buffer);
  }

  return (
    Math.random().toString(36).slice(2) +
    Math.random().toString(36).slice(2) +
    Math.random().toString(36).slice(2)
  ).slice(0, 32);
}

export async function getWorkspaceAccessLink(
  supabase: AnySupabase,
  workspaceId: string
) {
  const { data, error } = await supabase
    .from("workspace_access_links")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("purpose", "client_workspace")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as WorkspaceAccessLink | null) ?? null;
}

export async function createWorkspaceAccessLink(
  supabase: AnySupabase,
  params: {
    workspaceId: string;
    clientId?: number;
    userId: string;
  }
) {
  const { workspaceId, clientId, userId } = params;
  let lastError: any = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const payload = {
      workspace_id: workspaceId,
      client_id: clientId ?? null,
      created_by: userId,
      purpose: "client_workspace" as const,
      token: generateAccessToken(),
    };

    const { data, error } = await supabase
      .from("workspace_access_links")
      .insert(payload)
      .select("*")
      .single();

    if (!error) {
      return data as WorkspaceAccessLink;
    }

    lastError = error;

    if (error.code !== "23505") {
      throw error;
    }
  }

  throw lastError ?? new Error("No se pudo crear el enlace de acceso.");
}

export async function reactivateWorkspaceAccessLink(
  supabase: AnySupabase,
  params: {
    linkId: string;
    expiresAt?: string | null;
  }
) {
  const { linkId, expiresAt } = params;
  const updatePayload = {
    status: "active",
    revoked_at: null,
    revoked_by: null,
    expires_at: expiresAt ?? null,
    usage_count: 0,
    first_used_at: null,
    last_used_at: null,
  };

  const { data, error } = await supabase
    .from("workspace_access_links")
    .update(updatePayload)
    .eq("id", linkId)
    .select("*")
    .single();

  if (error) throw error;
  return data as WorkspaceAccessLink;
}

export async function revokeWorkspaceAccessLink(
  supabase: AnySupabase,
  params: {
    linkId: string;
    userId: string;
  }
) {
  const { linkId, userId } = params;
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("workspace_access_links")
    .update({
      status: "revoked",
      revoked_at: now,
      revoked_by: userId,
    })
    .eq("id", linkId)
    .select("*")
    .single();

  if (error) throw error;
  return data as WorkspaceAccessLink;
}

export async function publishWorkspaceDocument(
  supabase: AnySupabase,
  params: {
    documentId: string;
    privateWorkspaceId: string;
    collabWorkspaceId: string;
    approvedBy: string;
  }
) {
  const { documentId, privateWorkspaceId, collabWorkspaceId, approvedBy } =
    params;
  const now = new Date().toISOString();

  // Archivar cualquier documento previamente publicado
  const { error: archiveError } = await supabase
    .from("workspace_ai_documents")
    .update({
      status: "archived",
      published_workspace_id: null,
    })
    .eq("workspace_id", privateWorkspaceId)
    .eq("status", "approved")
    .neq("id", documentId);

  if (archiveError) throw archiveError;

  const { data, error } = await supabase
    .from("workspace_ai_documents")
    .update({
      status: "approved",
      published_workspace_id: collabWorkspaceId,
      approved_by: approvedBy,
      approved_at: now,
      published_at: now,
    })
    .eq("id", documentId)
    .select("*")
    .single();

  if (error) throw error;
  return data as WorkspaceAIDocument;
}

export async function fetchPublishedDocumentForWorkspace(
  supabase: AnySupabase,
  collabWorkspaceId: string
) {
  const { data, error } = await supabase
    .from("workspace_ai_documents")
    .select("*")
    .eq("published_workspace_id", collabWorkspaceId)
    .eq("status", "approved")
    .order("published_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as WorkspaceAIDocument | null) ?? null;
}

export async function listClientNotes(
  supabase: AnySupabase,
  collabWorkspaceId: string,
  status: ClientFeedbackStatus = "pending"
) {
  const query = supabase
    .from("workspace_client_notes")
    .select("*")
    .eq("collab_workspace_id", collabWorkspaceId)
    .order("created_at", { ascending: false });

  if (status) {
    query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as WorkspaceClientNote[]) ?? [];
}

export async function updateClientNoteStatus(
  supabase: AnySupabase,
  params: {
    noteId: string;
    status: ClientFeedbackStatus;
    handledBy: string | null;
  }
) {
  const { noteId, status, handledBy } = params;
  const now = new Date().toISOString();

  const payload: Partial<WorkspaceClientNote> & { status: ClientFeedbackStatus } =
    {
      status,
      handled_by: status === "pending" ? null : handledBy,
      handled_at: status === "pending" ? null : now,
    };

  const { data, error } = await supabase
    .from("workspace_client_notes")
    .update(payload)
    .eq("id", noteId)
    .select("*")
    .single();

  if (error) throw error;
  return data as WorkspaceClientNote;
}

export async function listClientUploads(
  supabase: AnySupabase,
  collabWorkspaceId: string,
  status: ClientFeedbackStatus = "pending"
) {
  const query = supabase
    .from("workspace_client_uploads")
    .select("*")
    .eq("collab_workspace_id", collabWorkspaceId)
    .order("created_at", { ascending: false });

  if (status) {
    query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as WorkspaceClientUpload[]) ?? [];
}

export async function updateClientUploadStatus(
  supabase: AnySupabase,
  params: {
    uploadId: string;
    status: ClientFeedbackStatus;
    userId: string | null;
    forwardedFileId?: string | null;
    rejectedReason?: string | null;
  }
) {
  const { uploadId, status, userId, forwardedFileId, rejectedReason } = params;
  const now = new Date().toISOString();

  const payload: Partial<WorkspaceClientUpload> & {
    status: ClientFeedbackStatus;
  } = {
    status,
  };

  if (status === "accepted") {
    payload.accepted_at = now;
    payload.accepted_by = userId;
    payload.forwarded_file_id = forwardedFileId ?? null;
    payload.rejected_reason = null;
  } else if (status === "dismissed") {
    payload.accepted_at = null;
    payload.accepted_by = null;
    payload.forwarded_file_id = null;
    payload.rejected_reason = rejectedReason ?? null;
  } else {
    payload.accepted_at = null;
    payload.accepted_by = null;
    payload.forwarded_file_id = null;
    payload.rejected_reason = null;
  }

  const { data, error } = await supabase
    .from("workspace_client_uploads")
    .update(payload)
    .eq("id", uploadId)
    .select("*")
    .single();

  if (error) throw error;
  return data as WorkspaceClientUpload;
}

export type WorkspaceExportTarget = "pdf" | "gdocs" | "notion" | "trello" | "asana" | "slack";

type WorkspaceExportDetail = {
  clientId: string;
  workspaceId?: string;
  content: "proposal" | "summary" | "requirements";
};

export function triggerWorkspaceExport(
  target: WorkspaceExportTarget,
  detail: WorkspaceExportDetail
) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(`agency:export:${target}`, {
      detail,
    })
  );
}

export function getWorkspaceExportTargetLabel(target: WorkspaceExportTarget): string {
  switch (target) {
    case "pdf":
      return "PDF";
    case "gdocs":
      return "Google Docs";
    case "notion":
      return "Notion";
    case "trello":
      return "Trello";
    case "asana":
      return "Asana";
    case "slack":
      return "Slack";
    default:
      return target;
  }
}

export function buildWorkspaceShareUrl(token: string): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}/share/${token}`;
  }
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "";
  return `${base.replace(/\/$/, "")}/share/${token}`;
}

