"use client";

import { useCallback, useMemo, useState } from "react";

import type { WorkspaceIdea } from "@/lib/services/workspaces/ideas";
import {
  createWorkspaceIdea,
  deleteWorkspaceIdea,
  listWorkspaceIdeas,
} from "@/lib/services/workspaces/ideas";

type UseWorkspaceIdeasResult = {
  ideas: WorkspaceIdea[];
  loading: boolean;
  saving: boolean;
  deletingId: string | null;
  selectedIdea: WorkspaceIdea | null;
  loadIdeas: () => Promise<void>;
  createIdea: (payload: { title: string; text: string }) => Promise<WorkspaceIdea>;
  removeIdea: (ideaId: string) => Promise<void>;
  selectIdea: (idea: WorkspaceIdea | null) => void;
};

export function useWorkspaceIdeas(workspaceId: string): UseWorkspaceIdeasResult {
  const [ideas, setIdeas] = useState<WorkspaceIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);

  const selectedIdea = useMemo(() => {
    if (!selectedIdeaId) return null;
    return ideas.find((idea) => idea.id === selectedIdeaId) ?? null;
  }, [ideas, selectedIdeaId]);

  const loadIdeas = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listWorkspaceIdeas(workspaceId);
      setIdeas(data);
      setSelectedIdeaId((current) => {
        if (!current) return null;
        return data.some((idea) => idea.id === current) ? current : null;
      });
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  const createIdea = useCallback(
    async (payload: { title: string; text: string }) => {
      if (saving) {
        throw new Error("Ya hay una idea en guardado.");
      }
      setSaving(true);
      try {
        const idea = await createWorkspaceIdea(workspaceId, payload);
        setIdeas((prev) => [idea, ...prev]);
        setSelectedIdeaId(idea.id);
        return idea;
      } finally {
        setSaving(false);
      }
    },
    [workspaceId, saving]
  );

  const removeIdea = useCallback(
    async (ideaId: string) => {
      setDeletingId(ideaId);
      try {
        await deleteWorkspaceIdea(workspaceId, ideaId);
        setIdeas((prev) => prev.filter((idea) => idea.id !== ideaId));
        setSelectedIdeaId((current) => (current === ideaId ? null : current));
      } finally {
        setDeletingId(null);
      }
    },
    [workspaceId]
  );

  const selectIdea = useCallback((idea: WorkspaceIdea | null) => {
    setSelectedIdeaId(idea?.id ?? null);
  }, []);

  return {
    ideas,
    loading,
    saving,
    deletingId,
    selectedIdea,
    loadIdeas,
    createIdea,
    removeIdea,
    selectIdea,
  };
}
