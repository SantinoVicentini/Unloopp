import React from "react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}

export function SectionHeader({ title, subtitle, align = "center" }: SectionHeaderProps) {
  const alignment = align === "center" ? "text-center" : "text-left";
  return (
    <div className={`${alignment} mb-4 space-y-2`}>
      <h2
        className="text-xl font-semibold tracking-tight text-white"
        style={{ fontFamily: "var(--font-display)" as any }}
      >
        {title}
      </h2>
      {subtitle && <p className="text-sm text-white/60">{subtitle}</p>}
    </div>
  );
}
