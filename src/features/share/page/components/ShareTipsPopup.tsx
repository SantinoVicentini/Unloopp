"use client";

import clsx from "clsx";
import { Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";

type Props = {
  clientName?: string | null;
};

export default function ShareTipsPopup({ clientName }: Props) {
  const [open, setOpen] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const dismissed = window.localStorage.getItem("share-tips-dismissed");
    if (dismissed === "1") {
      setOpen(false);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || typeof window === "undefined") return;
    window.localStorage.setItem("share-tips-dismissed", open ? "0" : "1");
  }, [open, ready]);

  const handleClose = () => setOpen(false);
  const handleRestore = () => setOpen(true);

  if (!ready) {
    return null;
  }

  const greeting = clientName ? `${clientName}, ` : "";

  return (
    <>
      {open ? (
        <div className="pointer-events-none fixed bottom-6 right-6 z-40 w-full max-w-sm transition-all duration-300 ease-out">
          <div className="pointer-events-auto rounded-3xl border border-slate-200 bg-white p-5 text-sm text-slate-700 shadow-xl shadow-slate-200/60">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-slate-500" />
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">
                  Tips rápidos
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full border border-slate-200 p-1 text-slate-400 transition hover:bg-slate-100"
                aria-label="Cerrar tips"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-3 text-base font-semibold text-slate-900">
              {greeting}aprovechá este espacio
            </p>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li>- Abrí el panel lateral con el botón de comentarios.</li>
              <li>- Recibís confirmación cuando un pedido queda integrado.</li>
              <li>- Adjuntá archivos desde el mismo panel sin salir de la propuesta.</li>
            </ul>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleRestore}
          className={clsx(
            "fixed bottom-6 right-6 z-30 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-100"
          )}
        >
          <Sparkles className="h-4 w-4" />
          Ver tips
        </button>
      )}
    </>
  );
}
