"use client";

import { useState } from "react";
import { useAgencyForm } from "@/hooks/onboarding/agency/useAgencyForm";
import { useAgencySubmit } from "@/hooks/onboarding/agency/useAgencySubmit";
import { SubmitButton } from "../common/SubmitButton";
import { Field } from "./Field";

export default function AgencyOnboardingForm() {
  const [loading, setLoading] = useState(false);
  const { formData, errors, handleChange, validate } = useAgencyForm();
  const { submit, toast } = useAgencySubmit();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await submit(formData, setLoading);
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <Field
              label="Nombre de la agencia"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
            />
          </div>

          <div className="md:col-span-2">
            <Field
              label="Descripcion"
              name="description"
              value={formData.description}
              onChange={handleChange}
              error={errors.description}
              textarea
              placeholder="Contanos el enfoque de la agencia, tu tono, servicios destacados"
            />
          </div>

          <Field
            label="Industria principal"
            name="industry"
            value={formData.industry}
            onChange={handleChange}
            error={errors.industry}
            placeholder="Software, marketing, branding"
          />
          <Field
            label="Sitio web (opcional)"
            name="website"
            value={formData.website}
            onChange={handleChange}
            error={errors.website}
            placeholder="https://miagencia.com"
            required={false}
          />
        </div>

        <SubmitButton loading={loading} label="Guardar datos" />
      </form>

      {toast ? (
        <div
          className={`fixed bottom-6 right-6 z-50 rounded-full px-4 py-2 text-sm font-medium shadow-lg transition ${
            toast.variant === "success"
              ? "bg-emerald-100 text-emerald-800"
              : "bg-rose-100 text-rose-700"
          }`}
        >
          {toast.text}
        </div>
      ) : null}
    </>
  );
}
