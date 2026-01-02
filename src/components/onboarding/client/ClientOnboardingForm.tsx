"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useClientForm } from "@/hooks/onboarding/client/useClientForm";
import { useClientSubmit } from "@/hooks/onboarding/client/useClientSubmit";
import FormField from "./FormField";
import { SubmitButton } from "../common/SubmitButton";

export default function ClientOnboardingForm() {
  const { formData, errors, handleChange, validate, setFormData } = useClientForm();
  const { submit, loading, error } = useClientSubmit();
  const searchParams = useSearchParams();

  useEffect(() => {
    const statusParam = searchParams.get("status");
    if (statusParam === "prospect" || statusParam === "client") {
      setFormData((prev) => ({ ...prev, status: statusParam }));
    }
  }, [searchParams, setFormData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await submit(formData);
  };

  const submitLabel = formData.status === "prospect" ? "Crear prospecto" : "Crear cliente";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-white">
      <div className="space-y-5">
        <FormField
          label="Nombre del Cliente"
          name="name"
          type="text"
          placeholder="Ej: Juan Perez"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
          required
        />

        <FormField
          label="Correo electrnico"
          name="email"
          type="email"
          placeholder="juan@ejemplo.com"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          required
        />

        <div className="space-y-2">
          <label htmlFor="status" className="block text-sm font-medium text-white/80">
            Tipo de registro
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full rounded-2xl border border-white/15 bg-white/8 px-3 py-2.5 text-sm text-white/80 outline-none focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/40"
          >
            <option value="client">Cliente</option>
            <option value="prospect">Prospecto</option>
          </select>
          {errors.status && (
            <p className="text-xs text-rose-300">{errors.status}</p>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-500/10 p-4">
          <p className="text-sm text-rose-200">{error}</p>
        </div>
      )}

      <SubmitButton loading={loading} label={submitLabel} />
    </form>
  );
}
