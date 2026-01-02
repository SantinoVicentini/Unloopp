import type { InlineToast, InlineToastVariant } from "@/hooks/useInlineToast";
import type { WorkspaceAccessLink } from "./access";
import type { Workspace } from "./workspace";
import type { WorkspaceAIDocument } from "./ai";

export type ShareStatus = "active" | "revoked" | "expired";

export type ShareToastVariant = InlineToastVariant;

export type ClientNote = {
  id: string;
  authorName: string | null;
  authorEmail: string | null;
  body: string;
  status: string;
  createdAt: string;
};

export type ClientUpload = {
  id: string;
  fileName: string;
  storagePath: string;
  mime: string | null;
  size: number | null;
  status: string;
  createdAt: string;
};

export type ShareToast = InlineToast;

export type ShareContext = {
  status: ShareStatus;
  link: WorkspaceAccessLink | null;
  workspace: Workspace | null;
  document: WorkspaceAIDocument | null;
  clientName: string | null;
};
