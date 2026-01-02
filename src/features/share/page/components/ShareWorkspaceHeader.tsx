"use client";

type Props = {
  title: string;
};

export function ShareWorkspaceHeader({ title }: Props) {
  return (
    <header className="space-y-4 text-left text-white">
      <p className="text-[11px] uppercase tracking-[0.32em] text-white/45">Espacio compartido</p>
      <h1
        className="text-3xl font-semibold text-white/90 sm:text-[34px]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {title}
      </h1>
      <p className="text-sm text-white/60">
        Revisá la propuesta más reciente, deja comentarios y compartí archivos sin salir de esta
        pantalla. Todo lo que cargues llega directo al equipo.
      </p>
    </header>
  );
}
