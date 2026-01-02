import { Loader2 } from "lucide-react";

interface SubmitButtonProps {
  loading: boolean;
  label?: string;
}

export function SubmitButton({ loading, label = "Enviar" }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={`group mt-4 w-full rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-[0_15px_45px_rgba(14,165,233,0.35)] transition-transform hover:translate-y-[-1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${
        loading ? "cursor-not-allowed opacity-60" : "hover:shadow-[0_20px_55px_rgba(14,165,233,0.45)]"
      }`}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2 text-white/90">
          <Loader2 className="h-4 w-4 animate-spin" /> Procesando...
        </span>
      ) : (
        label
      )}
    </button>
  );
}
