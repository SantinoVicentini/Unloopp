"use client";

import type { ReactNode } from "react";
import clsx from "clsx";

type WorkspaceShellProps = {
  sidebar?: ReactNode;
  main: ReactNode;
  sources?: ReactNode;
  composer?: ReactNode;
  background?: "slate" | "light";
};

export function WorkspaceShell({
  sidebar,
  main,
  sources,
  composer,
  background = "slate",
}: WorkspaceShellProps) {
  const isSlate = background === "slate";
  const hasSidebar = Boolean(sidebar);
  const hasSources = Boolean(sources);

  const columnsClass = clsx(
    "mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-4 px-5",
    hasSidebar && hasSources
      ? "lg:grid-cols-[240px_minmax(0,0.7fr)_minmax(0,0.3fr)]"
      : hasSidebar
      ? "lg:grid-cols-[240px_minmax(0,1fr)]"
      : hasSources
      ? "lg:grid-cols-[minmax(0,0.72fr)_minmax(0,0.28fr)]"
      : "lg:grid-cols-[minmax(0,1fr)]"
  );

  return (
    <div
      className={clsx(
        "relative min-h-screen",
        isSlate ? "bg-slate-950 text-white" : "bg-white text-slate-900"
      )}
    >
      {isSlate ? (
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.12),transparent_55%),radial-gradient(circle_at_bottom_right,_rgba(99,102,241,0.16),transparent_55%)]" />
      ) : null}

      <div className="relative flex min-h-screen flex-col">
        <div className="flex-1 pb-20 pt-6">
          <div className={columnsClass}>
            {hasSidebar ? <div className="hidden lg:block">{sidebar}</div> : null}

            <main className="flex min-h-0 flex-1 flex-col gap-6">{main}</main>

            {hasSources ? <div className="hidden min-h-0 lg:block">{sources}</div> : null}
          </div>
          {hasSources ? <div className="mt-4 lg:hidden">{sources}</div> : null}
        </div>

        {composer ? (
          <div className="border-t border-white/10 bg-black/35 px-6 py-5 backdrop-blur md:px-12">
            <div className="mx-auto w-full max-w-[960px]">{composer}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
