"use client";

import { Users, ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import ClientOnboardingForm from "./ClientOnboardingForm";

export default function ClientOnboardingWrapper() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(79,70,229,0.4)_0%,rgba(14,165,233,0.2)_50%,transparent_100%)]" />

      <header className="relative border-b border-white/10 bg-slate-950/70 px-8 py-6 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-white/80 transition hover:border-white/40 hover:bg-white/15 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al dashboard
          </Link>

          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/70">
            <Sparkles className="h-4 w-4 text-sky-300" />
            Experiencia de incorporacin personalizada
          </div>
        </div>
      </header>

      <main className="relative mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 pb-20 pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r from-sky-400/30 to-blue-500/30 text-white shadow-[0_12px_40px_rgba(56,189,248,0.35)]">
            <Users className="h-8 w-8" />
          </div>
          <h1 className="mt-6 text-4xl font-semibold" style={{ fontFamily: "var(--font-display)" as any }}>
            Sum un nuevo cliente o prospecto
          </h1>
          <p className="mt-3 text-base text-white/70">
            Registr la informacin clave para seguir la conversacin y asociarlo al workspace correcto. Pods comenzar como prospecto y convertirlo cuando confirmes el proyecto.
          </p>
        </div>

        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_30px_70px_rgba(15,23,42,0.55)] backdrop-blur-xl">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),transparent_60%)]" />
          <div className="relative px-10 py-12">
            <ClientOnboardingForm />
          </div>
        </section>
      </main>
    </div>
  );
}
