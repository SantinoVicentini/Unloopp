"use client";

import { ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UploadCloud } from "lucide-react";
import FileUploadArea from "@/components/clients/ClientPage/FileUploader";

type FileUploadModalProps = {
  clientId: number | string;
  renderTrigger?: (controls: { open: () => void; setOpen: (value: boolean) => void }) => ReactNode;
};

export default function FileUploadModal({ clientId, renderTrigger }: FileUploadModalProps) {
  const [open, setOpen] = useState(false);

  // Permite abrir el modal desde otros componentes (picker central)
  // sin acoplarlos.
  useEffect(() => {
    const handler = () => setOpen(true);
    if (typeof window !== "undefined") {
      window.addEventListener("open-file-upload-modal", handler);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("open-file-upload-modal", handler);
      }
    };
  }, []);

  const trigger =
    renderTrigger?.({ open: () => setOpen(true), setOpen }) ?? (
      <Button variant="brand" className="w-full justify-center gap-2" onClick={() => setOpen(true)}>
        <UploadCloud className="h-4 w-4" /> Subir archivos
      </Button>
    );

  return (
    <>
      {trigger}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Subir archivos</DialogTitle>
          </DialogHeader>
          <div className="mt-2">
            <FileUploadArea clientId={clientId} compact />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
