import type { ReactNode } from "react";

type SectionCardProps = {
  title: string;
  children: ReactNode;
};

export function SectionCard({ title, children }: SectionCardProps) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <h4 className="mb-2 text-base font-semibold text-foreground">{title}</h4>
      {children}
    </div>
  );
}
