import Navbar from "@/components/header/navbar";
import DashboardStructure from "@/components/dashboard/DashboardStructure";

export default function Page() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(129,140,248,0.18),_transparent_55%),_radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.14),_transparent_55%)]" />
      <Navbar />
      <main className="relative z-10 flex flex-1 flex-col px-6 pb-12 pt-[112px] sm:px-10">
        <DashboardStructure
          status="prospect"
          title="Prospectos"
          subtitle="Gestiona tus potenciales clientes"
          emptyMessage="No hay prospectos registrados. Crea uno para empezar a nutrir tu pipeline."
        />
      </main>
    </div>
  );
}
