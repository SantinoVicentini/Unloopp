let createdAtFormatter: Intl.DateTimeFormat | null = null;

try {
  createdAtFormatter = new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "UTC",
  });
} catch {
  createdAtFormatter = null;
}

export function formatCreatedAt(value: string | number | Date): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  if (createdAtFormatter) {
    return createdAtFormatter.format(date);
  }

  const pad = (n: number) => n.toString().padStart(2, "0");

  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate()
  )} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}
