"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type PdfExportDialogProps = {
  open: boolean;
  defaultName: string;
  busy: boolean;
  onConfirm: (name: string) => Promise<void> | void;
  onClose: () => void;
  description?: string;
  title?: string;
};

export function PdfExportDialog({
  open,
  defaultName,
  busy,
  onConfirm,
  onClose,
  description = "Elegi el nombre que queres usar para el archivo PDF. La extension se agrega automaticamente.",
  title = "Descargar como PDF",
}: PdfExportDialogProps) {
  const [name, setName] = useState(defaultName);
  const inputId = "pdf-export-name";

  useEffect(() => {
    if (open) {
      setName(defaultName);
    }
  }, [open, defaultName]);

  const disableConfirm = busy || name.trim().length === 0;

  return (
    <Dialog open={open} onOpenChange={(value) => (!value ? onClose() : null)}>
      <DialogContent className="max-w-md border border-white/10 bg-slate-950/95 text-white shadow-[0_40px_120px_rgba(15,23,42,0.7)]">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-white">{title}</DialogTitle>
          <DialogDescription className="text-sm text-white/70">{description}</DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-2">
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-[0.28em] text-white/55"
          >
            Nombre del archivo
          </label>
          <input
            id={inputId}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ej: Propuesta - Octubre"
            className="w-full rounded-2xl border border-white/15 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-white/35 focus:bg-black/20"
          />
          <p className="text-xs text-white/45">No es necesario incluir .pdf</p>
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
            {busy ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Guardar PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
