// components/layout/SidebarNavButton.tsx
"use client";

import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";

interface SidebarNavButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label: string;
  icon: ReactNode;
  description?: string;
  active?: boolean;
  iconClassName?: string;
  badge?: ReactNode;
  collapsed?: boolean;
}

export default function SidebarNavButton(props: SidebarNavButtonProps) {
  const {
    label,
    icon,
    description,
    active = false,
    className,
    iconClassName,
    disabled,
    badge,
    type,
    collapsed = false,
    ...rest
  } = props;

  const buttonType = type ?? "button";
  const collapsedTitle = description ? `${label} Â· ${description}` : label;

  if (collapsed) {
    return (
      <button
        type={buttonType}
        aria-label={label}
        title={collapsedTitle}
        disabled={disabled}
        className={clsx(
          "relative flex h-9 w-9 items-center justify-center rounded-full border text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/35 [&_svg]:h-3.5 [&_svg]:w-3.5",
          active
            ? "border-white bg-white text-slate-900 shadow-[0_18px_36px_rgba(15,23,42,0.45)]"
            : "border-white/12 bg-white/8 text-white/70 hover:border-white/30 hover:bg-white/12",
          disabled && "cursor-not-allowed opacity-60 hover:border-white/12 hover:bg-white/8",
          className
        )}
        {...rest}
      >
        <span className={clsx("flex items-center justify-center", iconClassName)}>
          {icon}
        </span>
        {badge ? (
          <span className="absolute -right-1 -top-1 min-w-[1.3rem] rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white shadow-[0_12px_25px_rgba(244,63,94,0.45)]">
            {badge}
          </span>
        ) : null}
        <span className="sr-only">{label}</span>
      </button>
    );
  }

  return (
    <button
      type={buttonType}
      disabled={disabled}
      className={clsx(
        "group relative flex w-full items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/25 [&_svg]:h-4 [&_svg]:w-4",
        active
          ? "border-white/25 bg-white/10 text-white shadow-[0_20px_50px_rgba(2,6,23,0.65)]"
          : "border-white/12 bg-transparent text-white/80 hover:border-white/25 hover:bg-white/5",
        disabled && "cursor-not-allowed opacity-60 hover:border-white/15 hover:bg-transparent",
        className
      )}
      {...rest}
    >
      <span
        className={clsx(
          "flex h-8 w-8 items-center justify-center rounded-full border text-xs transition",
          active
            ? "border-white/30 bg-white/15 text-white"
            : "border-white/15 bg-white/5 text-white/65 group-hover:border-white/30",
          iconClassName
        )}
      >
        {icon}
      </span>
      <span className="flex flex-1 flex-col items-start">
        <span
          className={clsx(
            "text-sm font-medium tracking-wide",
            active ? "text-white" : "text-white/90"
          )}
        >
          {label}
        </span>
        {description ? (
          <span
            className={clsx(
              "text-[10px] uppercase tracking-[0.18em]",
              active ? "text-white/65" : "text-white/40"
            )}
          >
            {description}
          </span>
        ) : null}
      </span>
      {badge ? (
        <span className="ml-2 inline-flex items-center justify-center rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-white shadow-[0_10px_20px_rgba(244,63,94,0.45)]">
          {badge}
        </span>
      ) : null}
    </button>
  );
}
