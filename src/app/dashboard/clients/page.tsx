import Navbar from "@/components/header/navbar";
import DashboardStructure from "@/components/dashboard/DashboardStructure";

export default function Page() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.18),_transparent_55%),_radial-gradient(circle_at_bottom,_rgba(16,185,129,0.12),_transparent_50%)]" />
      <Navbar />
      <main className="relative z-10 flex flex-1 flex-col px-6 pb-12 pt-[112px] sm:px-10">
        <DashboardStructure
          status="client"
          title="Clientes activos"
          subtitle="Clientes cerrados y espacios de trabajo"
          emptyMessage="Todavia no registraste clientes. Crea uno para comenzar."
        />
      </main>
    </div>
  );
}
