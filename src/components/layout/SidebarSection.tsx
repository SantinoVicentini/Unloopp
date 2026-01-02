// components/layout/SidebarSection.tsx
import { Card } from "@/components/ui/card";
import clsx from "clsx";

export default function SidebarSection({
  title,
  children,
  className = "",
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={clsx(
        "rounded-3xl border border-white/10 bg-white/5 p-5 text-white shadow-[0_20px_50px_rgba(15,23,42,0.45)] backdrop-blur",
        className
      )}
    >
      {title ? (
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/55">
            {title}
          </p>
        </div>
      ) : null}
      {children}
    </Card>
  );
}
