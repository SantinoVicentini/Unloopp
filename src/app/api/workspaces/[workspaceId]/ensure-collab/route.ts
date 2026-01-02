import { NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import type { Workspace } from "@/types/workspace";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error(
    "Missing Supabase configuration. Define NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
  );
}

const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

type RouteContext = {
  params: Promise<{ workspaceId: string }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { workspaceId } = await params;
  if (!workspaceId) {
    return NextResponse.json({ error: "workspaceId requerido" }, { status: 400 });
  }

  const { userId } = getAuth(request);
  if (!userId) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { data: workspace, error: workspaceError } = await supabaseAdmin
    .from("workspaces")
    .select("*, agency( id, user_id )")
    .eq("id", workspaceId)
    .maybeSingle();

  if (workspaceError || !workspace) {
    return NextResponse.json(
      { error: "Workspace no encontrado" },
      { status: 404 }
    );
  }

  if (workspace.kind !== "private") {
    return NextResponse.json(
      { error: "Sólo se puede generar acceso desde un workspace privado" },
      { status: 400 }
    );
  }

  if (workspace.agency?.user_id !== userId) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  if (workspace.client_id == null) {
    console.warn("[ensure-collab] workspace sin client_id", {
      workspaceId: workspace.id,
    });
    return NextResponse.json(
      {
        error:
          "El workspace no tiene cliente asignado. Asigna un cliente antes de generar el workspace colaborativo.",
      },
      { status: 400 }
    );
  }

  console.info("[ensure-collab] workspace encontrado", {
    workspaceId: workspace.id,
    kind: workspace.kind,
    clientId: workspace.client_id,
    linkedId: workspace.linked_workspace_id,
  });

  // Si ya existe linkeado, devolverlo
  if (workspace.linked_workspace_id) {
    const { data: existingCollab } = await supabaseAdmin
      .from("workspaces")
      .select("*")
      .eq("id", workspace.linked_workspace_id)
      .maybeSingle();

    if (existingCollab) {
      return NextResponse.json({ workspace: existingCollab }, { status: 200 });
    }
  }

  // Buscar si ya hay uno creado pero sin link
  const { data: otherCollab, error: otherCollabError } = await supabaseAdmin
    .from("workspaces")
    .select("*")
    .eq("client_id", workspace.client_id)
    .eq("kind", "client_collab")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (otherCollabError && otherCollabError.code !== "PGRST116") {
    console.error("[ensure-collab] error buscando collab existente", {
      clientId: workspace.client_id,
      error: otherCollabError,
    });
    return NextResponse.json(
      { error: "No se pudo consultar el workspace colaborativo" },
      { status: 500 }
    );
  }

  let collabWorkspace: Workspace | null =
    (otherCollab as Workspace | null) ?? null;

  console.info("[ensure-collab] collab pre-existente", {
    found: Boolean(collabWorkspace),
    clientId: workspace.client_id,
  });

  if (!collabWorkspace) {
    const insertPayload = {
      agency_id: workspace.agency_id,
      client_id: workspace.client_id,
      title: workspace.title ?? "Workspace compartido",
      status: "active",
      summary: workspace.summary ?? {},
      kind: "client_collab",
      created_by: userId,
      linked_workspace_id: workspace.id,
    };

    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("workspaces")
      .insert(insertPayload)
      .select("*")
      .single();

    if (insertError) {
      if (insertError.code === "23505") {
        console.warn("[ensure-collab] insert conflict", {
          message: insertError.message,
          details: insertError.details,
          hint: insertError.hint,
          code: insertError.code,
        });

        const { data: conflictExisting, error: conflictFetchError } =
          await supabaseAdmin
            .from("workspaces")
            .select("*")
            .eq("client_id", workspace.client_id)
            .eq("kind", "client_collab")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (conflictFetchError) {
          console.error(
            "[ensure-collab] fetch existing after conflict error",
            conflictFetchError
          );
          return NextResponse.json(
            { error: "No se pudo recuperar el workspace colaborativo" },
            { status: 500 }
          );
        }

        collabWorkspace = (conflictExisting as Workspace | null) ?? null;
        console.info("[ensure-collab] collab recuperado tras conflicto", {
          found: Boolean(collabWorkspace),
          clientId: workspace.client_id,
          rows: conflictExisting ? 1 : 0,
        });
      } else {
        console.error(
          "[ensure-collab] insert error",
          {
            workspaceId: workspace.id,
            payload: insertPayload,
          },
          insertError
        );

        const { data: auditRows, error: auditError } = await supabaseAdmin
          .from("workspaces")
          .select("*")
          .eq("client_id", workspace.client_id)
          .eq("kind", "client_collab");

        console.error("[ensure-collab] audit tras insert fallido", {
          auditError,
          auditRows,
        });
        return NextResponse.json(
          { error: "No se pudo crear el workspace colaborativo" },
          { status: 500 }
        );
      }
    } else {
      collabWorkspace = inserted as Workspace;
      console.info("[ensure-collab] collab insertado", {
        id: collabWorkspace?.id,
        clientId: workspace.client_id,
      });
    }
  }

  if (!collabWorkspace) {
    const { data: byLink, error: byLinkError } = await supabaseAdmin
      .from("workspaces")
      .select("*")
      .eq("linked_workspace_id", workspace.id)
      .eq("kind", "client_collab")
      .maybeSingle();

    if (byLinkError && byLinkError.code !== "PGRST116") {
      console.error("[ensure-collab] error buscando collab via linked id", {
        workspaceId: workspace.id,
        error: byLinkError,
      });
      return NextResponse.json(
        { error: "No se pudo recuperar el workspace colaborativo" },
        { status: 500 }
      );
    }

    if (byLink) {
      collabWorkspace = byLink as Workspace;
      console.info("[ensure-collab] collab encontrado via linked id", {
        id: collabWorkspace.id,
        clientId: workspace.client_id,
      });
    }
  }

  if (!collabWorkspace) {
    const { data: fallbackFetch, error: fallbackFetchError } =
      await supabaseAdmin
        .from("workspaces")
        .select("*")
        .eq("client_id", workspace.client_id)
        .eq("kind", "client_collab")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (fallbackFetchError) {
      console.error(
        "[ensure-collab] collabWorkspace sigue siendo null después del upsert",
        {
          clientId: workspace.client_id,
          error: fallbackFetchError,
        }
      );
      return NextResponse.json(
        { error: "No se pudo recuperar el workspace colaborativo" },
        { status: 500 }
      );
    }

    collabWorkspace = (fallbackFetch as Workspace | null) ?? null;
    console.info("[ensure-collab] collab fallback por fecha", {
      found: Boolean(collabWorkspace),
      clientId: workspace.client_id,
    });
  }

  if (!collabWorkspace) {
    const { data: collabList, error: collabListError } = await supabaseAdmin
      .from("workspaces")
      .select(
        "id, client_id, kind, linked_workspace_id, status, created_at, updated_at"
      )
      .eq("client_id", workspace.client_id)
      .eq("kind", "client_collab");

    const { data: byLinkAny, error: byLinkAnyError } = await supabaseAdmin
      .from("workspaces")
      .select(
        "id, client_id, kind, linked_workspace_id, status, created_at, updated_at"
      )
      .eq("linked_workspace_id", workspace.id);

    console.error("[ensure-collab] collabWorkspace es null tras fallback", {
      clientId: workspace.client_id,
      collabListError,
      collabList,
      byLinkAnyError,
      byLinkAny,
    });
    return NextResponse.json(
      { error: "No se pudo recuperar el workspace colaborativo" },
      { status: 500 }
    );
  }

  // Asegurar links en ambos sentidos
  const { error: primaryLinkError } = await supabaseAdmin
    .from("workspaces")
    .update({ linked_workspace_id: collabWorkspace.id })
    .eq("id", workspace.id);

  if (primaryLinkError) {
    console.error("[ensure-collab] error al linkear workspace principal", {
      workspaceId: workspace.id,
      collabId: collabWorkspace.id,
      error: primaryLinkError,
    });
    return NextResponse.json(
      { error: "No se pudo vincular el workspace" },
      { status: 500 }
    );
  }

  const { error: collabLinkError } = await supabaseAdmin
    .from("workspaces")
    .update({ linked_workspace_id: workspace.id })
    .eq("id", collabWorkspace.id);

  if (collabLinkError) {
    console.error("[ensure-collab] error al linkear workspace colaborativo", {
      workspaceId: workspace.id,
      collabId: collabWorkspace.id,
      error: collabLinkError,
    });
    return NextResponse.json(
      { error: "No se pudo vincular el workspace colaborativo" },
      { status: 500 }
    );
  }

  return NextResponse.json({ workspace: collabWorkspace }, { status: 200 });
}
