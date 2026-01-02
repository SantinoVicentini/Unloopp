import { formatDateTime, formatFileSize } from "@/lib/formatters";

export function formatDate(value: string) {
  return formatDateTime(value, {
    fallback: value ?? "-",
    format: {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    },
  });
}

export function formatSize(bytes: number | null | undefined) {
  return formatFileSize(bytes);
}

export function initialsFrom(name: string | null | undefined, fallback = "CL") {
  if (!name) return fallback;
  const trimmed = name.trim();
  if (!trimmed) return fallback;
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getErrorMessage(err: unknown, fallback: string) {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function setRootOffset(px: number) {
  if (typeof document === "undefined") return;
  document.documentElement.style.setProperty("--collab-panel-offset", `${px}px`);
}
