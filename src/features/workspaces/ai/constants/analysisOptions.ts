export type AnalysisOption = {
  id: string;
  label: string;
  description: string;
  helper?: string;
};

export const ANALYSIS_OPTIONS: AnalysisOption[] = [
  {
    id: "summary",
    label: "Resumen",
    description: "Sintetiza los puntos clave del contexto y deja claro el estado actual.",
  },
  {
    id: "research",
    label: "Investigación",
    description: "Profundiza en insights, hallazgos y preguntas abiertas que debamos explorar.",
  },
  {
    id: "planning",
    label: "Planificación",
    description: "Organiza próximos pasos, responsables y dependencias para avanzar.",
  },
  {
    id: "opportunities",
    label: "Oportunidades",
    description: "Detecta riesgos, oportunidades y direcciones creativas para considerar.",
  },
];
