import type { AgencyFormData } from "@/types/agency";

export function validateAgencyForm(
  data: AgencyFormData
): Partial<Record<keyof AgencyFormData, string>> {
  const errors: Partial<Record<keyof AgencyFormData, string>> = {};

  if (!data.name.trim()) {
    errors.name = "El nombre es obligatorio.";
  }

  if (!data.description.trim()) {
    errors.description = "La descripción es obligatoria.";
  }

  if (!data.industry.trim()) {
    errors.industry = "La industria es obligatoria.";
  }

  if (!data.website.trim()) {
    errors.website = "El sitio web es obligatorio.";
  } else if (!/^https?:\/\/\S+$/.test(data.website)) {
    errors.website = "URL inválida. Debe comenzar con http:// o https://";
  }

  return errors;
}

