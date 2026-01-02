"use client";

import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="fixed inset-x-0 top-0 z-50 flex w-full items-center justify-between gap-6 border-b border-white/10 bg-gradient-to-r from-slate-950/85 via-slate-950/70 to-slate-950/85 px-8 py-5 shadow-[0_25px_45px_rgba(15,23,42,0.55)] backdrop-blur-xl supports-[backdrop-filter]:bg-gradient-to-r supports-[backdrop-filter]:from-slate-950/60 supports-[backdrop-filter]:via-slate-950/50 supports-[backdrop-filter]:to-slate-950/60">
      <div className="flex items-center gap-3 text-white">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold tracking-wide text-white transition hover:border-white/30 hover:bg-white/20"
          style={{ fontFamily: "var(--font-display)" as any }}
        >
          <Sparkles className="h-4 w-4" />
          Unloopp
        </Link>
        <span className="hidden text-sm text-white/40 md:inline-flex">
          Plataforma creativa para client discovery y delivery
        </span>
      </div>

      <div className="flex items-center gap-3">
        <SignedOut>
          <SignInButton>
            <button className="rounded-full border border-white/20 px-4 py-1.5 text-sm font-medium text-white/80 transition hover:border-white/60 hover:text-white">
              Iniciar sesin
            </button>
          </SignInButton>
          <SignUpButton>
            <button className="rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 px-4 py-1.5 text-sm font-semibold text-white shadow-[0_12px_35px_rgba(14,165,233,0.35)] transition hover:translate-y-[-1px] hover:shadow-[0_18px_45px_rgba(14,165,233,0.4)]">
              Registrarse
            </button>
          </SignUpButton>
        </SignedOut>
        <SignedIn>
          <UserButton
            appearance={{
              elements: {
                avatarBox: "shadow-[0_12px_30px_rgba(96,165,250,0.35)]",
              },
            }}
          />
        </SignedIn>
      </div>
    </nav>
  );
}
