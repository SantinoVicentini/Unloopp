"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { AlertCircle, Bot, CheckCircle2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";

type Provider =
  | "Google Meet"
  | "Zoom"
  | "Microsoft Teams"
  | "Webex"
  | "Whereby"
  | "Jitsi"
  | "Otra";

function detectProvider(url: string): Provider {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    if (host.includes("meet.google")) return "Google Meet";
    if (host.includes("zoom.us")) return "Zoom";
    if (host.includes("teams.microsoft")) return "Microsoft Teams";
    if (host.includes("webex")) return "Webex";
    if (host.includes("whereby")) return "Whereby";
    if (host.includes("8x8") || host.includes("jitsi")) return "Jitsi";
    return "Otra";
  } catch {
    return "Otra";
  }
}

function isValidMeetingUrl(url: string): boolean {
  try {
    const u = new URL(url);
    if (!["http:", "https:"].includes(u.protocol)) return false;
    const allow = [
      "meet.google.com",
      "zoom.us",
      "teams.microsoft.com",
      "webex.com",
      "whereby.com",
      "jitsi.org",
      "8x8.vc",
    ];
    return (
      allow.some((domain) => u.hostname === domain || u.hostname.endsWith(`.${domain}`)) &&
      u.pathname.length > 1
    );
  } catch {
    return false;
  }
}

type Props = {
  workspaceId: string;
  clientId?: string | number;
  className?: string;
};

export function InviteUnlooppBox({ workspaceId, clientId, className }: Props) {
  const [meetingUrl, setMeetingUrl] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const fallbackTimer = useRef<number | null>(null);

  const meetingUrlTrimmed = meetingUrl.trim();
  const provider = useMemo(() => {
    if (!meetingUrlTrimmed) return null;
    return detectProvider(meetingUrlTrimmed);
  }, [meetingUrlTrimmed]);
  const isValidUrl = meetingUrlTrimmed ? isValidMeetingUrl(meetingUrlTrimmed) : false;

  const mark = useCallback(
    (nextStatus: "success" | "error", message?: string) => {
      if (fallbackTimer.current !== null) {
        window.clearTimeout(fallbackTimer.current);
        fallbackTimer.current = null;
      }
      setStatus(nextStatus);
      setError(nextStatus === "error" ? message ?? null : null);
    },
    []
  );

  useEffect(() => {
    const onDone = (event: Event) => {
      const detail = (event as CustomEvent).detail ?? {};
      if (detail.workspaceId && String(detail.workspaceId) !== workspaceId) return;
      mark("success");
    };
    const onError = (event: Event) => {
      const detail = (event as CustomEvent).detail ?? {};
      if (detail.workspaceId && String(detail.workspaceId) !== workspaceId) return;
      mark("error", detail.message || "No se pudo invitar al bot. Proba de nuevo.");
    };
    window.addEventListener("workspace:invite-unloopp:done", onDone as EventListener);
    window.addEventListener("workspace:invite-unloopp:error", onError as EventListener);
    return () => {
      window.removeEventListener("workspace:invite-unloopp:done", onDone as EventListener);
      window.removeEventListener("workspace:invite-unloopp:error", onError as EventListener);
    };
  }, [workspaceId, mark]);

  useEffect(() => {
    return () => {
      if (fallbackTimer.current !== null) {
        window.clearTimeout(fallbackTimer.current);
      }
    };
  }, []);

  const resolvedClientId = clientId ? String(clientId) : undefined;

  const sendInvite = () => {
    if (status === "sending") return;
    if (!isValidUrl) {
      setStatus("error");
      setError("Ingresa un link de reunion valido.");
      return;
    }

    setStatus("sending");
    setError(null);

    const detail = {
      workspaceId,
      clientId: resolvedClientId,
      meetingUrl: meetingUrlTrimmed,
      provider,
    };

    window.dispatchEvent(new CustomEvent("workspace:invite-unloopp", { detail }));

    if (fallbackTimer.current !== null) {
      window.clearTimeout(fallbackTimer.current);
    }
    fallbackTimer.current = window.setTimeout(() => {
      mark("success");
    }, 1200);
  };

  const buttonDisabled = !isValidUrl || status === "sending";

  return (
    <div
      className={clsx(
        "relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 text-white shadow-[0_24px_60px_rgba(15,23,42,0.58)] backdrop-blur",
        className
      )}
    >
      <div className="pointer-events-none absolute -right-12 top-0 h-24 w-24 rounded-full bg-sky-400/20 blur-2xl" />
      <div className="pointer-events-none absolute -left-14 bottom-0 h-28 w-28 rounded-full bg-indigo-400/15 blur-2xl" />

      <div className="relative space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-sky-300" />
              <h3 className="text-sm font-semibold text-white">Invitar Unloopp</h3>
            </div>
            <p className="mt-1 text-xs text-white/70">
              Compartila el link de la reunion para que Unloopp tome notas automaticamente.
            </p>
          </div>
          {provider && isValidUrl ? (
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/80">
              {provider}
            </span>
          ) : null}
        </div>

        <div>
          <label className="text-xs font-medium text-white" htmlFor="invite-unloopp-url">
            Link de la reunion
          </label>
          <input
            id="invite-unloopp-url"
            type="url"
            inputMode="url"
            placeholder="https://meet.google.com/..."
            className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/50 outline-none transition focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/30"
            value={meetingUrl}
            onChange={(event) => {
              setMeetingUrl(event.target.value);
              if (status !== "sending") {
                setStatus("idle");
                setError(null);
              }
            }}
            autoComplete="off"
          />
          {meetingUrlTrimmed ? (
            <div
              className={clsx(
                "mt-2 inline-flex items-center gap-2 text-xs",
                isValidUrl ? "text-emerald-300" : "text-rose-300"
              )}
            >
              {isValidUrl ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5" />
              )}
              {isValidUrl
                ? `Detectamos ${provider ?? "el enlace"}.`
                : "Revisa el enlace; no parece valido."}
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-3">
          <Button
            onClick={sendInvite}
            disabled={buttonDisabled}
            className="gap-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-[0_14px_36px_rgba(56,189,248,0.45)] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "sending" ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {status === "sending" ? "Invitando" : "Invitar"}
          </Button>
        </div>

        {status === "success" ? (
          <p className="text-xs text-emerald-300">Enviamos la invitacion a Unloopp.</p>
        ) : null}
        {status === "error" && error ? (
          <p className="text-xs text-rose-300">{error}</p>
        ) : null}
      </div>
    </div>
  );
}
