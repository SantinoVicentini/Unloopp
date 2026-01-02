type DateInput = string | number | Date | null | undefined;

export type DateTimeFormatterOptions = {
  /**
   * Locale passed to `toLocaleString`. Defaults to `"es-AR"`.
   */
  locale?: string;
  /**
   * Override for the return value when the input cannot be formatted.
   * Defaults to returning `"-"`.
   */
  fallback?: string;
  /**
   * Native Intl options forwarded to `toLocaleString`.
   */
  format?: Intl.DateTimeFormatOptions;
};

export function formatDateTime(value: DateInput, options: DateTimeFormatterOptions = {}): string {
  const { locale = "es-AR", fallback = "-", format } = options;
  if (value == null) return fallback;

  try {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return fallback;
    return date.toLocaleString(locale, format);
  } catch {
    return fallback;
  }
}

export type FileSizeFormatterOptions = {
  /**
   * Number of decimals to keep when the value is below 10 in the current unit.
   * Defaults to `1`.
   */
  smallValuePrecision?: number;
  /**
   * Locale for number formatting. Defaults to `"en-US"`.
   */
  locale?: string;
};

export function formatFileSize(
  bytes: number | null | undefined,
  options: FileSizeFormatterOptions = {}
): string {
  if (bytes == null || Number.isNaN(bytes)) return "-";

  const { smallValuePrecision = 1, locale = "en-US" } = options;
  const units = ["B", "KB", "MB", "GB", "TB"] as const;
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  const precision = size < 10 && unitIndex > 0 ? smallValuePrecision : 0;
  const rounded = size.toLocaleString(locale, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });

  return `${rounded} ${units[unitIndex]}`;
}
