import clsx from "clsx";

import { Textarea } from "@/components/ui/textarea";

interface Props {
  value: string;
  onChange: (val: string) => void;
  variant?: "light" | "dark";
  className?: string;
}

export default function NotesTextarea({
  value,
  onChange,
  variant = "light",
  className,
}: Props) {
  const variantClasses =
    variant === "dark"
      ? "border-white/15 bg-white/[0.06] text-white placeholder:text-white/50 focus:ring-sky-400/40"
      : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:ring-sky-500/30";

  return (
    <Textarea
      spellCheck
      placeholder="Escribi notas sobre el proyecto, reuniones, requerimientos, ideas..."
      className={clsx(
        "w-full min-h-[320px] resize-vertical rounded-2xl border px-5 py-4 text-base leading-relaxed shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-0",
        variantClasses,
        className
      )}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

