"use client";

import { Button } from "@/components/ui/button";
import { LayoutDashboard, Rocket, Sparkles, CheckCircle2 } from "lucide-react";

export default function WorkspaceEmptyState({
  onCreate,
  creating,
}: {
  onCreate: () => void;
  creating?: boolean;
}) {
  return (
    <div className="rounded-2xl border bg-card p-10 shadow-sm">
      <div className="text-center">
        <div className="mx-auto mb-4 inline-grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
          <LayoutDashboard className="h-7 w-7" />
        </div>
        <h3 className="text-2xl font-semibold text-foreground">
          Crea tu espacio de trabajo
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Colabora con tu equipo y defini requisitos con claridad. Un lugar
          para decidir, priorizar y avanzar.
        </p>

        <ul className="mx-auto mt-6 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
          <li className="flex items-center gap-2 rounded-lg border bg-background/50 p-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Notas y requisitos
          </li>
          <li className="flex items-center gap-2 rounded-lg border bg-background/50 p-3">
            <Sparkles className="h-4 w-4 text-violet-400" /> Sugerencias inteligentes
          </li>
          <li className="flex items-center gap-2 rounded-lg border bg-background/50 p-3">
            <Rocket className="h-4 w-4 text-indigo-400" /> Entregables listos
          </li>
        </ul>

        <div className="mt-8">
          <Button
            onClick={onCreate}
            disabled={creating}
            className="gap-2 px-6 py-5 text-base"
          >
            <Rocket className="h-5 w-5" />
            {creating ? "Creando..." : "Iniciar workspace"}
          </Button>
        </div>
      </div>
    </div>
  );
}
