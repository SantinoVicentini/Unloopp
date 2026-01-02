"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Info } from "lucide-react";

type SaveProposalDialogProps = {
  open: boolean;
  defaultName: string;
  saving: boolean;
  onConfirm: (name: string) => Promise<void> | void;
  onClose: () => void;
};

export function SaveProposalDialog({
  open,
  defaultName,
  saving,
  onConfirm,
  onClose,
}: SaveProposalDialogProps) {
  const [name, setName] = useState(defaultName);

  useEffect(() => {
    if (open) {
      setName(defaultName);
    }
  }, [open, defaultName]);

  const disableConfirm = saving || name.trim().length === 0;

  return (
    <Dialog open={open} onOpenChange={(value) => (!value ? onClose() : null)}>
      <DialogContent className="max-w-md border border-white/10 bg-slate-950/95 text-white shadow-[0_40px_120px_rgba(15,23,42,0.7)]">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-white">Guardar propuesta</DialogTitle>
          <DialogDescription className="text-sm text-white/70">
            La propuesta se registrará en el historial del cliente y quedará lista para compartir.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-sky-400/20 bg-sky-400/10 px-4 py-3 text-sm text-sky-100">
            <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full border border-sky-300/40 bg-sky-500/30">
              <Info className="h-3.5 w-3.5" />
            </span>
            <div>
              <p>
                Al guardar confirmás que esta versión puede mostrarse al cliente. Podés seguir
                iterando cuando quieras: cada guardado genera una nueva versión.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-[0.28em] text-white/60">
              Nombre de la propuesta
            </label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ej: Propuesta principal - Septiembre"
              className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-black/10"
            />
          </div>
        </div>

        <DialogFooter className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="ghost"
            onClick={onClose}
            className="rounded-full border border-white/15 bg-transparent px-5 text-white/60 hover:border-white/35 hover:text-white"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => {
              if (!disableConfirm) {
                void onConfirm(name.trim());
              }
            }}
            disabled={disableConfirm}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-6 py-2 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(56,189,248,0.35)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent" /> : null}
            Guardar propuesta
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

