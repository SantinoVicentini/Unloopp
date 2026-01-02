"use client";

import { SignInButton, SignUpButton } from "@clerk/nextjs";

export default function AuthButtons() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-start">
      <SignUpButton mode="modal" forceRedirectUrl="/onboarding">
        <button className="group inline-flex w-full items-center justify-center rounded-full border border-white/20 bg-white/90 px-6 py-3 text-sm font-semibold text-slate-900 shadow-[0_18px_40px_rgba(255,255,255,0.15)] transition-all hover:-translate-y-0.5 hover:bg-white sm:w-auto">
          Comenzar gratis
        </button>
      </SignUpButton>

      <SignInButton mode="modal" fallbackRedirectUrl="/dashboard/clients">
        <button className="inline-flex w-full items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/15 sm:w-auto">
          Iniciar sesion
        </button>
      </SignInButton>
    </div>
  );
}
