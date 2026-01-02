export interface Workspace {
  id: string;
  agency_id: number;
  client_id: number;
  title: string;
  status: 'active' | 'paused' | 'archived';
  linked_workspace_id?: string | null;
  summary?: any | null;
  last_activity_at: string | null;
  created_at: string;
  updated_at: string;
  kind: 'private' | 'client_collab';
  created_by: string;
}

