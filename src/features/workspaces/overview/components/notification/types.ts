import type { WorkspaceClientNote, WorkspaceClientUpload } from "@/types/access";

export type InboxEvent =
  | { kind: "note"; note: WorkspaceClientNote }
  | { kind: "upload"; upload: WorkspaceClientUpload };
