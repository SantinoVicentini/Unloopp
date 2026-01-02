// src/utils/ai/sections.ts
import type { AiSection, AiSectionKey } from "@/types/ai";

/**
 * Normaliza diferentes formas de entrada (string JSON, objeto suelto, array)
 * a un arreglo tipado de secciones de IA.
 */
export function coerceSections(raw: unknown): AiSection[] {
  try {
    const data = typeof raw === "string" ? JSON.parse(raw) : (raw as unknown);

    if (Array.isArray(data)) return data as AiSection[];

    // Si es un objeto con posibles claves, mapeamos a la forma tipada
    const out: AiSection[] = [];
    const obj = (data ?? {}) as Partial<Record<AiSectionKey, unknown>>;

    if (obj.resumen !== undefined) {
      out.push({ key: "resumen", title: "Resumen", content: String(obj.resumen ?? "") });
    }
    if (obj.alcance !== undefined) {
      const v = obj.alcance as unknown;
      const content = Array.isArray(v) ? v.map(String) : v ? [String(v)] : [];
      out.push({ key: "alcance", title: "Alcance", content });
    }
    if (obj.preguntas !== undefined) {
      const v = obj.preguntas as unknown;
      const content = Array.isArray(v) ? v.map(String) : v ? [String(v)] : [];
      out.push({ key: "preguntas", title: "Preguntas", content });
    }
    if (obj.ideas !== undefined) {
      const v = obj.ideas as unknown;
      const content = Array.isArray(v) ? v.map(String) : v ? [String(v)] : [];
      out.push({ key: "ideas", title: "Ideas", content });
    }
    if (obj.extra !== undefined) {
      out.push({ key: "extra", title: "Extra", content: String(obj.extra ?? "") });
    }

    return out;
  } catch {
    return [];
  }
}

