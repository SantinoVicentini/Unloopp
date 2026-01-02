// types/ai.ts
export type AiSectionKey = string;

export type AiSection = {
  key: AiSectionKey;
  title?: string | null;
  content?: string | string[] | null;
};

export type WorkspaceAISections = AiSection[] | Record<string, unknown> | string | null;

export interface WorkspaceAIDocument {
  id: string;
  workspace_id: string;
  model: string | null;
  notes_text: string | null;
  sections: WorkspaceAISections;
  created_at: string;
  status: 'draft' | 'approved' | 'archived';
  published_workspace_id: string | null;
  approved_by: string | null;
  approved_at: string | null;
  published_at: string | null;
}
