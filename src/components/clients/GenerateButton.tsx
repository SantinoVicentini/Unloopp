import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

interface Props {
  onClick: () => void;
  loading: boolean;
  disabled?: boolean;
}

export default function GenerateButton({ onClick, loading, disabled }: Props) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled || loading}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md text-white font-semibold transition-all disabled:opacity-50 bg-[linear-gradient(90deg,#2563EB_0%,#60A5FA_100%)] hover:opacity-90"
    >
      <Sparkles className="w-5 h-5" />
      {loading ? "Generando..." : "Generar Propuesta con IA"}
    </Button>
  );
}
