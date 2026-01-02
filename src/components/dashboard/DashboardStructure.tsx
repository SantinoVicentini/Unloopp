"use client";
import { useMemo } from "react";
import { useAppStore } from "@/stores/useAppStores";
import NewClientButton from "./NewClientButton";
import ClientCardList from "./ClientCardList";
import type { ClientStatus } from "@/types/clients";
import Link from "next/link";
import { Users, Rocket } from "lucide-react";

interface Props {
  status: ClientStatus;
  title: string;
  subtitle: string;
  emptyMessage: string;
}

export default function DashboardStructure({ status, title, subtitle, emptyMessage }: Props) {
  const agency = useAppStore((s) => s.agency);
  const clients = useAppStore((s) => s.clients);

  const filteredClients = useMemo(
    () => clients.filter((client) => client.status === status),
    [clients, status]
  );

  const totalClients = clients.filter((client) => client.status === "client").length;
  const totalProspects = clients.filter((client) => client.status === "prospect").length;

  const tabs = [
    { label: "Clientes", href: "/dashboard/clients", active: status === "client" },
    { label: "Prospectos", href: "/dashboard/prospects", active: status === "prospect" },
  ];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950/80 p-10 shadow-[0_30px_80px_rgba(15,23,42,0.65)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.12),_transparent_55%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(99,102,241,0.08),_transparent_55%)]" />
      <div className="relative flex h-full flex-col gap-10">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3 text-white">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white">
                <Users className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm uppercase tracking-widest text-white/60">Panel de relaciones</p>
                <h1
                  className="text-3xl font-semibold"
                  style={{ fontFamily: "var(--font-display)" as any }}
                >
                  {agency ? agency.name : "Cargando agencia"}
                </h1>
              </div>
            </div>
            <p className="max-w-xl text-base text-white/70">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white backdrop-blur">
              <div className="rounded-xl bg-emerald-500/20 p-2">
                <Rocket className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-white/60">Clientes</p>
                <p className="text-xl font-semibold">{totalClients}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white backdrop-blur">
              <div className="rounded-xl bg-blue-500/20 p-2">
                <Users className="h-5 w-5 text-blue-300" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-white/60">Prospectos</p>
                <p className="text-xl font-semibold">{totalProspects}</p>
              </div>
            </div>
            <NewClientButton defaultStatus={status} />
          </div>
        </header>

        <nav className="flex items-center gap-3">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`group rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 ${
                tab.active
                  ? "border-white/80 bg-white text-slate-900 shadow"
                  : "border-white/10 bg-white/5 text-white/70 hover:border-white/40 hover:bg-white/15"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-1 flex-col gap-6 overflow-hidden">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <h2 className="text-xl font-semibold text-white">{title}</h2>
              <p className="text-sm text-white/60">
                Gestiona relaciones y pone foco en las conversaciones importantes.
              </p>
            </div>
            {status === "prospect" && (
              <div className="rounded-full border border-amber-300/30 bg-amber-200/10 px-4 py-2 text-xs sm:text-sm text-amber-200">
                Tip: convierte prospectos a clientes cuando haya un acuerdo
              </div>
            )}
          </div>

          <ClientCardList
            clients={filteredClients}
            status={status}
            emptyMessage={emptyMessage}
          />
        </div>
      </div>
    </section>
  );
}
