"use client";

import { useState } from "react";
import { validateAgencyForm } from "@/utils/validation/validateAgencyForm";
import type { AgencyFormData } from "@/types/agency";

export function useAgencyForm() {
  const [formData, setFormData] = useState<AgencyFormData>({
    name: "",
    description: "",
    industry: "",
    website: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof AgencyFormData, string>>>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = (): boolean => {
    const validationErrors = validateAgencyForm(formData);
    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  return {
    formData,
    errors,
    handleChange,
    validate,
  };
}
