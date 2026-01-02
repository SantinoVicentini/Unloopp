"use client";

import { useState, type ChangeEvent } from "react";
import type { ClientFormData } from "@/types/clients";
import { validateClientForm } from "@/utils/validation/validateClientForm";

export function useClientForm() {
  const [formData, setFormData] = useState<ClientFormData>({
    name: "",
    email: "",
    status: "client",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ClientFormData, string>>>({});

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = (): boolean => {
    const validationErrors = validateClientForm(formData);
    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  return {
    formData,
    errors,
    handleChange,
    validate,
    setFormData,
  };
}
