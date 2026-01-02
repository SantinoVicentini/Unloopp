"use client";

import { SignedIn, SignedOut, useUser } from "@clerk/nextjs";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import LandingHeader from "@/components/landing/LandingHeader";
import AuthButtons from "@/components/landing/AuthButtons";

export default function LandingPage() {
  const router = useRouter();
  const { isSignedIn } = useUser();

  const features = [
    {
      title: "Pipelines claros",
      description:
        "Segui la relacion con prospects y clientes en un mismo lugar, con resumenes generados automaticamente.",
    },
    {
      title: "Workspaces colaborativos",
      description:
        "Invita a tu cliente a un espacio compartido para compartir archivos, propuestas y feedback en vivo.",
    },
    {
      title: "IA que entiende tu agencia",
      description:
        "Documentos, propuestas y revisiones creadas con contexto real de tus servicios y clientes.",
    },
  ];

  useEffect(() => {
    if (isSignedIn) {
      router.push("/dashboard/clients");
    }
  }, [isSignedIn, router]);

  return (
    <main className="relative min-h-dvh overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),transparent_55%),radial-gradient(circle_at_bottom,_rgba(129,140,248,0.16),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-[35%] h-[420px] bg-gradient-to-b from-slate-900/0 via-slate-900/40 to-slate-950/90 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col justify-between px-6 pb-16 pt-24">
        <LandingHeader />

        <SignedOut>
          <div className="mt-12 w-full max-w-xl">
            <AuthButtons />
            <p className="mt-4 text-center text-sm text-white/60">
              Sin tarjeta. Empieza gratis y suma a tu equipo cuando quieras.
            </p>
          </div>
        </SignedOut>

        <SignedIn>
          <p className="mt-10 text-sm text-white/70">
            Redirigiendo a tu dashboard...
          </p>
        </SignedIn>

        <section className="mt-16 grid w-full gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="group rounded-3xl border border-white/10 bg-white/5 p-6 text-left shadow-[0_25px_60px_rgba(15,23,42,0.4)] transition hover:border-sky-400/40 hover:bg-white/10"
            >
              <span className="text-xs uppercase tracking-[0.3em] text-white/50">
                {feature.title}
              </span>
              <p className="mt-3 text-sm text-white/80 leading-relaxed">
                {feature.description}
              </p>
            </article>
          ))}
        </section>

        <footer className="mt-16 flex w-full flex-col items-center gap-2 text-xs text-white/50">
          <span>Construido para agencias en crecimiento.</span>
          <span>Unloopp &copy; {new Date().getFullYear()}</span>
        </footer>
      </div>
    </main>
  );
}
