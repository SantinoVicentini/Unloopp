import clsx from "clsx";

interface HeroSectionProps {
  workspaceTitle: string;
  lastUpdated: string | null;
  variant?: "light" | "dark";
}

export function HeroSection({ workspaceTitle, lastUpdated, variant = "light" }: HeroSectionProps) {
  const isDark = variant === "dark";

  const heroClasses = clsx(
    "relative overflow-hidden rounded-3xl border p-5 shadow-lg",
    isDark
      ? "border-white/10 bg-[radial-gradient(120%_80%_at_0%_-10%,rgba(56,189,248,0.22),transparent_60%),radial-gradient(95%_70%_at_100%_-20%,rgba(129,140,248,0.3),transparent_55%)] text-white shadow-[0_24px_65px_rgba(15,23,42,0.6)]"
      : "bg-[radial-gradient(110%_90%_at_0%_10%,rgba(56,189,248,0.18),transparent_60%),radial-gradient(120%_80%_at_100%_0%,rgba(147,51,234,0.18),transparent_55%)] text-slate-900 shadow-slate-900/10"
  );

  const badgeClasses = clsx(
    "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]",
    isDark ? "bg-white/10 text-white/80" : "bg-white/20 text-white/80"
  );

  const descriptionClasses = clsx("text-sm", isDark ? "text-white/80" : "text-white/80");
  const updatedClasses = clsx(
    "text-xs uppercase tracking-[0.2em]",
    isDark ? "text-white/60" : "text-white/60"
  );

  const checklistWrapper = clsx(
    "rounded-2xl border p-5 text-sm shadow-sm",
    isDark ? "border-white/10 bg-white/5 text-white/80" : "bg-card/80 text-muted-foreground"
  );

  const checklistTitle = clsx("text-base font-semibold", isDark ? "text-white" : "text-foreground");

  const checklistSubtitle = clsx(
    "mt-1 text-xs uppercase tracking-[0.2em]",
    isDark ? "text-white/60" : "text-muted-foreground"
  );

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_260px]">
      <section className={heroClasses}>
        <div className="pointer-events-none absolute inset-0 rounded-3xl border border-white/15" />
        <div className="relative space-y-3">
          <span className={badgeClasses}>Colaboracion en vivo</span>
          <h2 className="text-2xl font-semibold text-white">{workspaceTitle}</h2>
          <p className={descriptionClasses}>
            Organiza archivos, notas y propuestas en un solo flujo. Comparte avances con tu cliente
            y genera nuevas versiones con IA cuando lo necesites.
          </p>
          {lastUpdated ? <p className={updatedClasses}>Ultima actualizacion • {lastUpdated}</p> : null}
        </div>
      </section>

      <section className={checklistWrapper}>
        <h3 className={checklistTitle}>Checklist del flujo</h3>
        <p className={checklistSubtitle}>Prep paso a paso</p>
        <ul className="mt-4 space-y-3 text-sm">
          <li className="flex items-start gap-3">
            <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
            Reune los archivos clave del cliente
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-1 h-2 w-2 rounded-full bg-sky-400" />
            Selecciona que documentos analizara la IA
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-1 h-2 w-2 rounded-full bg-violet-400" />
            Escribe notas para guiar la propuesta
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-1 h-2 w-2 rounded-full bg-amber-400" />
            Genera y comparte la nueva version
          </li>
        </ul>
      </section>
    </div>
  );
}
