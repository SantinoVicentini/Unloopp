export type WorkspaceAccessStatus = 'active' | 'revoked' | 'expired';

export interface WorkspaceAccessLink {
  id: string;
  workspace_id: string;
  client_id: number | null;
  purpose: 'client_workspace' | 'prospect_form';
  token: string;
  status: WorkspaceAccessStatus;
  usage_count: number;
  first_used_at: string | null;
  last_used_at: string | null;
  expires_at: string | null;
  revoked_at: string | null;
  revoked_by: string | null;
  created_by: string;
  created_at: string;
  metadata: Record<string, unknown>;
}

export type ClientFeedbackStatus = 'pending' | 'accepted' | 'dismissed';

export interface WorkspaceClientNote {
  id: string;
  collab_workspace_id: string;
  access_link_id: string | null;
  author_name: string | null;
  author_email: string | null;
  body: string;
  status: ClientFeedbackStatus;
  handled_by: string | null;
  handled_at: string | null;
  created_at: string;
  metadata: Record<string, unknown>;
}

export interface WorkspaceClientUpload {
  id: string;
  collab_workspace_id: string;
  access_link_id: string | null;
  file_name: string;
  storage_path: string;
  mime: string | null;
  size: number | null;
  status: ClientFeedbackStatus;
  forwarded_file_id: string | null;
  accepted_at: string | null;
  accepted_by: string | null;
  rejected_reason: string | null;
  created_at: string;
  metadata: Record<string, unknown>;
}
