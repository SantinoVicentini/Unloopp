"use client";

import AgencyOnboardingForm from "./AgencyOnboardingForm";
import { SectionHeader } from "../common/SectionHeader";
import { Building2 } from "lucide-react";

export default function AgencyOnboardingWrapper() {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.22),transparent_58%),radial-gradient(circle_at_bottom_right,_rgba(109,40,217,0.2),transparent_55%)]" />

      <div className="relative z-10 grid min-h-dvh grid-cols-1 lg:grid-cols-[1.1fr_1fr]">
        <aside className="hidden h-full flex-col justify-between border-white/10 bg-gradient-to-br from-white/8 via-white/5 to-transparent px-12 py-12 lg:flex">
          <div className="flex flex-col gap-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.35em] text-white/70">
              Paso 1 de 2
            </span>
            <h1 className="text-4xl font-semibold leading-tight text-white">
              Configura la identidad de tu agencia.
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-white/70">
              Estos datos alimentan dashboards, presentaciones y plantillas de
              propuestas. Puedes editarlos en cualquier momento desde la
              configuracion.
            </p>
          </div>

          <ul className="space-y-5 text-sm text-white/75">
            {[
              "Comparte invitaciones consistentes con tu marca.",
              "Personaliza la voz de la IA segun tu enfoque.",
              "Automatiza resumenes y propuestas con contexto real.",
            ].map((item) => (
              <li key={item} className="inline-flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-sky-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 text-sm text-white/70">
            <Building2 className="h-5 w-5 text-sky-300" />
            <p>
              Tip: si todavia no tenes sitio web, deja el campo en blanco y
              podras actualizarlo luego.
            </p>
          </div>
        </aside>

        <section className="flex w-full items-center justify-center px-6 py-10 sm:px-10">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-white/5 p-8 shadow-[0_35px_80px_rgba(15,23,42,0.55)] backdrop-blur-xl">
            <div className="flex items-center gap-3 text-white/80">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white shadow-[0_15px_35px_rgba(99,102,241,0.45)]">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-white/50">
                  Onboarding
                </p>
                <h2
                  className="text-2xl font-semibold"
                  style={{ fontFamily: "var(--font-display)" as any }}
                >
                  Tu agencia, tu identidad
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm text-white/70">
              Completa los campos para personalizar invitaciones, exportaciones
              y automatizaciones desde el primer dia.
            </p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-[0_20px_55px_rgba(15,23,42,0.45)]">
              <SectionHeader
                align="left"
                title="Detalles de la agencia"
                subtitle="Usaremos esta informacion para mostrar tu marca en espacios compartidos."
              />
              <AgencyOnboardingForm />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

