import { ClientFormData } from "@/types/clients";

export function validateClientForm(formData: ClientFormData) {
  const errors: Record<string, string> = {};

  if (!formData.name.trim()) {
    errors.name = "El nombre es obligatorio.";
  }

  if (!formData.email.trim()) {
    errors.email = "El correo es obligatorio.";
  } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
    errors.email = "Correo electronico invalido.";
  }

  if (!["client", "prospect"].includes(formData.status)) {
    errors.status = "Selecciona un tipo valido.";
  }

  return errors;
}
