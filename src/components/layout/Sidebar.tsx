// components/layout/Sidebar.tsx
"use client";

import React from "react";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";

type SidebarProps = {
  children: React.ReactNode;
  position?: "left" | "right";
  top?: number | string;
  height?: string;
  /** alto del header fijo a descontar (en px). Si se provee `height` se ignora. Evitar usarlo; el alto ahora se calcula en base a `top`. */
  headerHeight?: number;
  className?: string;
  sticky?: boolean;
  collapsible?: boolean;
  defaultOpen?: boolean;
  openWidthClass?: string;
  collapsedWidthClass?: string;
  boxed?: boolean;
  railTop?: React.ReactNode;
  railBottom?: React.ReactNode;
};

export default function Sidebar({
  children,
  position = "left",
  top = undefined,
  height,
  className,
  sticky = true,
  collapsible = true,
  defaultOpen = true,
  openWidthClass,
  collapsedWidthClass = "w-12",
  boxed = true,
  railTop,
  railBottom,
  headerHeight = 56,
}: SidebarProps) {
  const [open, setOpen] = React.useState(defaultOpen);

  const resolvedOpenWidthClass =
    openWidthClass ??
    (position === "left"
      ? "lg:w-[260px] xl:w-[260px]"
      : "lg:w-[300px] xl:w-[320px]");

  // Default offsets: header sticky (~56px) + grid padding top (p-4 = 1rem)
  const defaultTopStr = "calc(var(--app-header-h,56px) + 1.5rem)";
  const computedTop = (top === undefined ? defaultTopStr : top) as
    | string
    | number;
  const computedHeight =
    height ??
    (typeof computedTop === "number"
      ? `calc(100vh - ${computedTop}px)`
      : computedTop === defaultTopStr
      ? "calc(100vh - (var(--app-header-h,56px) + 1.5rem))"
      : `calc(100vh - ${computedTop})`);

  const isSticky = sticky !== false;
  const alignmentClass = isSticky ? "self-start" : "self-stretch";
  const resolvedHeight = height ?? (isSticky ? computedHeight : "100%");
  const asideStyle: React.CSSProperties = {
    height: resolvedHeight,
    minHeight: resolvedHeight,
  };

  if (isSticky) {
    asideStyle.top = computedTop;
  }

  return (
    <aside
      className={clsx(
        "hidden lg:block relative",
        alignmentClass,
        isSticky && "sticky",
        position === "left" ? "pr-1" : "pl-1",
        collapsible
          ? open
            ? resolvedOpenWidthClass
            : collapsedWidthClass
          : resolvedOpenWidthClass,
        className
      )}
      style={asideStyle}
    >
      {collapsible ? (
        open ? (
          <div className="h-full relative">
            <div
              className={clsx(
                "h-full overflow-hidden",
                boxed
                  && "rounded-3xl border border-white/10 bg-white/5 p-4 text-white shadow-[0_28px_65px_rgba(15,23,42,0.58)] backdrop-blur"
              )}
            >
              <div
                className={clsx(
                  "absolute z-20 pointer-events-auto",
                  position === "left" ? "right-2 top-2" : "left-2 top-2"
                )}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white/70 hover:text-white"
                  aria-label={
                    position === "left"
                      ? "Ocultar panel izquierdo"
                      : "Ocultar panel derecho"
                  }
                  onClick={() => setOpen(false)}
                >
                  {position === "left" ? (
                    <PanelLeftClose className="h-5 w-5" />
                  ) : (
                    <PanelRightClose className="h-5 w-5" />
                  )}
                </Button>
              </div>

              <div
                className={clsx(
                  "h-full overflow-y-auto pr-1 scrollbar-none",
                  position === "left"
                    ? boxed
                      ? "pt-10 pr-1"
                      : "pr-1"
                    : boxed
                    ? "pt-10 pl-1"
                    : "pl-1"
                )}
              >
                <div className="flex min-h-full w-full flex-col gap-6">
                  {children}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full">
            <div className="flex h-full w-full flex-col justify-between rounded-3xl border border-white/10 bg-white/5 p-3 text-white shadow-[0_30px_70px_rgba(15,23,42,0.55)] backdrop-blur">
              <div className="flex flex-col items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white/70 hover:text-white"
                  aria-label={
                    position === "left"
                      ? "Mostrar panel izquierdo"
                      : "Mostrar panel derecho"
                  }
                  onClick={() => setOpen(true)}
                >
                  {position === "left" ? (
                    <PanelLeftOpen className="h-5 w-5" />
                  ) : (
                    <PanelRightOpen className="h-5 w-5" />
                  )}
                </Button>
                {railTop}
              </div>
              <div className="flex flex-col items-center gap-2">
                {railBottom}
              </div>
            </div>
          </div>
        )
      ) : (
        <div
          className={clsx(
            "h-full overflow-y-auto pr-1 scrollbar-none",
            position === "left" ? "pr-1" : "pl-1"
          )}
        >
          <div className="flex min-h-full w-full flex-col gap-6">
            {children}
          </div>
        </div>
      )}
    </aside>
  );
}
