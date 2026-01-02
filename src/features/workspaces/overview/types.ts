import type { WorkspaceClientNote, WorkspaceClientUpload } from "@/types/access";

export type WorkspaceOverviewView =
  | "summary"
  | "proposals"
  | "ideas"
  | "access"
  | "assistant"
  | "export"
  | "notifications";

export type ResolveNoteHandler = (
  noteId: string,
  status: "accepted" | "dismissed"
) => Promise<WorkspaceClientNote | undefined>;

export type ResolveUploadHandler = (
  uploadId: string,
  status: "accepted" | "dismissed"
) => Promise<WorkspaceClientUpload | undefined>;

export type ForwardUploadHandler = (uploadId: string) => Promise<void>;

/**
 * Normalised inbox contract consumed by {@link WorkspaceOverview}.
 *
 * - `notes` / `uploads` must be pre-filtered for the current workspace.
 * - `onResolveNote` / `onResolveUpload` should return the updated record so the caller can refresh caches.
 * - `onForwardUpload` can be `null` when forwarding to the workspace bucket is not supported.
 * - `hasCollab` toggles the empty-collaboration copy inside the notification center.
 */
export type WorkspaceOverviewInbox = {
  notes: WorkspaceClientNote[];
  uploads: WorkspaceClientUpload[];
  loading: boolean;
  error: string | null;
  onResolveNote: ResolveNoteHandler;
  onResolveUpload: ResolveUploadHandler;
  onForwardUpload: ForwardUploadHandler | null;
  hasCollab: boolean;
};
