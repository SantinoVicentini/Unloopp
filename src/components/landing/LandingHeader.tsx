export default function LandingHeader() {
  return (
    <div className="max-w-4xl text-center md:text-left">
      <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.35em] text-white/60">
        Plataforma para agencias
      </span>
      <h1 className="mt-6 text-4xl font-semibold leading-tight text-white sm:text-5xl md:text-6xl">
        Centraliza a tus clientes y crea experiencias que los hagan volver.
      </h1>
      <p className="mt-6 text-lg text-white/75 md:max-w-xl">
        Unloopp simplifica la gestion de prospects, clientes y workspaces con
        automatizaciones y documentos generados por IA que hablan en el tono de
        tu agencia.
      </p>
    </div>
  );
}
