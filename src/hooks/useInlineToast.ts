"use client";

import { useCallback, useEffect, useState } from "react";

export type InlineToastVariant = "success" | "error";

export type InlineToast = {
  variant: InlineToastVariant;
  text: string;
};

type UseInlineToastOptions = {
  /**
   * Time in milliseconds before the toast disappears automatically.
   * Defaults to 2500ms.
   */
  duration?: number;
};

export function useInlineToast(options: UseInlineToastOptions = {}) {
  const { duration = 2500 } = options;
  const [toast, setToast] = useState<InlineToast | null>(null);

  useEffect(() => {
    if (!toast) return;
    if (typeof window === "undefined") return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, duration);

    return () => window.clearTimeout(timer);
  }, [toast, duration]);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const showToast = useCallback((payload: InlineToast) => {
    setToast(payload);
  }, []);

  const showSuccess = useCallback(
    (text: string) => {
      showToast({ variant: "success", text });
    },
    [showToast]
  );

  const showError = useCallback(
    (text: string) => {
      showToast({ variant: "error", text });
    },
    [showToast]
  );

  return {
    toast,
    showToast,
    showSuccess,
    showError,
    dismissToast,
  };
}
