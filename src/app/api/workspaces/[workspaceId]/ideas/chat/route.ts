import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const CHAT_SERVICE_URL =
  process.env.NEXT_PUBLIC_N8N_CHAT_ENDPOINT ??
  "";

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error(
    "Missing Supabase configuration. Define NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
  );
}

const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

async function ensureAccess(userId: string, workspaceId: string) {
  const { data: ws, error: wsErr } = await supabaseAdmin
    .from("workspaces")
    .select("id, agency(user_id)")
    .eq("id", workspaceId)
    .maybeSingle();
  if (wsErr || !ws) return false;
  if ((ws as any)?.agency?.user_id === userId) return true;

  const { data: m, error: mErr } = await supabaseAdmin
    .from("workspace_members")
    .select("workspace_id, user_id")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .limit(1);
  if (mErr) return false;
  return Array.isArray(m) && m.length > 0;
}

type ChatRequestBody = {
  message?: string;
  threadId?: string | null;
  history?: unknown;
};

type ChatServiceResponse =
  | { reply?: string; threadId?: string; [key: string]: unknown }
  | null
  | undefined;

export async function POST(
  request: NextRequest,
  context: { params: { workspaceId: string } }
) {
  const { workspaceId } = context.params;
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const allowed = await ensureAccess(userId, workspaceId);
  if (!allowed) {
    return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as ChatRequestBody | null;
  const message = body?.message?.trim();
  const threadId = body?.threadId ?? null;

  if (!message) {
    return NextResponse.json(
      { error: "Falta el mensaje" },
      { status: 400 }
    );
  }

  if (!CHAT_SERVICE_URL) {
    return NextResponse.json(
      {
        reply:
          "El servicio de IA no esta configurado. Configura AI_IDEAS_CHAT_URL o AI_WORKSPACE_WEBHOOK_URL.",
        threadId: threadId ?? null,
      },
      { status: 200 }
    );
  }

  try {
    const response = await fetch(CHAT_SERVICE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceId,
        threadId,
        message,
        history: body?.history ?? null,
      }),
    });

    const rawText = await response.text().catch(() => "");
    let data: ChatServiceResponse = null;
    if (rawText) {
      try {
        data = JSON.parse(rawText) as ChatServiceResponse;
      } catch {
        data = { reply: rawText };
      }
    }

    if (!response.ok) {
      const detail = rawText || null;
      if (response.status === 404) {
        return NextResponse.json(
          {
            reply:
              "No encontramos un asistente de IA activo para este workspace. Configura AI_IDEAS_CHAT_URL o AI_WORKSPACE_WEBHOOK_URL y volve a intentarlo.",
            threadId: threadId ?? null,
            detail,
          },
          { status: 200 }
        );
      }

      const message =
        (data && typeof (data as any)?.error === "string"
          ? (data as any).error
          : null) ?? `El servicio de IA respondio ${response.status}`;

      return NextResponse.json(
        {
          error: message,
          detail,
        },
        { status: 502 }
      );
    }

    const reply = data?.reply ?? "Sin respuesta";
    const nextThreadId =
      typeof data?.threadId === "string" && data.threadId.length > 0
        ? data.threadId
        : threadId ?? null;

    return NextResponse.json(
      { reply, threadId: nextThreadId, raw: data ?? null },
      { status: 200 }
    );
  } catch (error) {
    console.error("Ideas chat proxy error", error);
    return NextResponse.json(
      { error: "No se pudo contactar al servicio de IA" },
      { status: 502 }
    );
  }
}
