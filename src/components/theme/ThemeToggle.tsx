"use client";

import { MoonStar, Sun } from "lucide-react";
import clsx from "clsx";
import { useTheme } from "./ThemeProvider";

type ThemeToggleProps = {
  className?: string;
  hideLabel?: boolean;
};

export default function ThemeToggle({
  className,
  hideLabel = false,
}: ThemeToggleProps) {
  const { theme, toggleTheme, isReady } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={!isReady}
      className={clsx(
        "group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/80 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-white/40 light:border-slate-200 light:bg-white light:text-slate-600 light:hover:border-slate-300 light:hover:text-slate-900 light:focus-visible:ring-sky-500/30",
        hideLabel && "size-9 justify-center px-0 py-0 font-medium tracking-[0.05em]",
        className
      )}
      aria-label={
        isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
      }
    >
      <span className="relative flex h-4 w-4 items-center justify-center">
        <Sun
          className={clsx(
            "absolute h-4 w-4 transform transition-all duration-300",
            isDark
              ? "scale-0 opacity-0"
              : "scale-100 opacity-100 text-amber-500 light:text-amber-500"
          )}
        />
        <MoonStar
          className={clsx(
            "absolute h-4 w-4 transform transition-all duration-300",
            isDark
              ? "scale-100 opacity-100 text-sky-300"
              : "scale-0 opacity-0 text-slate-700"
          )}
        />
      </span>
      {hideLabel ? null : (
        <span className="transition-colors duration-200 light:text-slate-600">
          {isDark ? "Oscuro" : "Claro"}
        </span>
      )}
    </button>
  );
}
