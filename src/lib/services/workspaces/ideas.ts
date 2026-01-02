export type WorkspaceIdea = {
  id: string;
  title: string;
  text: string;
  created_at: string;
};

type WorkspaceIdeaResponse = {
  ideas?: WorkspaceIdea[];
  idea?: WorkspaceIdea;
  error?: string;
};

async function parseResponse(response: Response) {
  const data = (await response
    .json()
    .catch(() => ({}))) as WorkspaceIdeaResponse;
  if (!response.ok) {
    throw new Error(data.error ?? `Request failed with status ${response.status}`);
  }
  return data;
}

export async function listWorkspaceIdeas(
  workspaceId: string
): Promise<WorkspaceIdea[]> {
  const response = await fetch(`/api/workspaces/${workspaceId}/ideas`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await parseResponse(response);
  return data.ideas ?? [];
}

export async function createWorkspaceIdea(
  workspaceId: string,
  payload: { title: string; text: string }
): Promise<WorkspaceIdea> {
  const response = await fetch(`/api/workspaces/${workspaceId}/ideas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);
  if (!data.idea) {
    throw new Error("No se pudo crear la idea.");
  }
  return data.idea;
}

export async function deleteWorkspaceIdea(
  workspaceId: string,
  ideaId: string
): Promise<void> {
  const response = await fetch(
    `/api/workspaces/${workspaceId}/ideas/${ideaId}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  await parseResponse(response);
}
