"use client";

type AccessFallbackProps = {
  accentClass: string;
  badge: string;
  title: string;
  description: string;
};

export function AccessFallback({
  accentClass,
  badge,
  title,
  description,
}: AccessFallbackProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div
          className={`absolute left-1/2 top-[-180px] h-[440px] w-[440px] -translate-x-1/2 rounded-full blur-3xl ${accentClass}`}
        />
      </div>
      <div className="flex min-h-screen flex-col items-center justify-center px-6">
        <div className="max-w-md rounded-3xl border border-white/15 bg-white/5 p-8 text-center shadow-[0_24px_60px_rgba(15,23,42,0.45)] backdrop-blur">
          <span className="inline-flex items-center justify-center rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
            {badge}
          </span>
          <h1 className="mt-4 text-2xl font-semibold text-white">{title}</h1>
          <p className="mt-3 text-sm text-white/70">{description}</p>
          <p className="mt-5 text-xs text-white/50">
            Si el problema persiste, escribí a tu contacto habitual en la agencia.
          </p>
        </div>
      </div>
    </div>
  );
}

export function AccessRevoked() {
  return (
    <AccessFallback
      accentClass="bg-gradient-to-b from-rose-500/30 via-rose-500/10 to-transparent"
      badge="Revocado"
      title="Acceso deshabilitado"
      description="La agencia revocó este enlace. Pediles un nuevo acceso o contactate con tu ejecutivo para volver a ingresar."
    />
  );
}

export function AccessExpired() {
  return (
    <AccessFallback
      accentClass="bg-gradient-to-b from-amber-500/30 via-amber-500/10 to-transparent"
      badge="Enlace vencido"
      title="Este enlace caducó"
      description="La agencia configuró un vencimiento para este acceso. Pediles que lo reactiven o generen uno nuevo para continuar."
    />
  );
}
