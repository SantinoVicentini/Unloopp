import { useCallback } from "react";
import type { WorkspaceAIDocument } from "@/types/ai";
import type { SectionsByKey } from "../utils/sections";
import { formatCreatedAt } from "../utils/format";

type UseWorkspacePdfExportOptions = {
  doc: WorkspaceAIDocument;
  sections: SectionsByKey;
  rawContent?: string | null;
  documentName?: string;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
};

type ExportPdfParams = {
  fileName?: string;
};

export function buildSuggestedPdfName(documentName?: string) {
  const dateStamp = new Date()
    .toLocaleDateString("es-AR")
    .replace(/\//g, "-");
  return documentName ? `${documentName} - ${dateStamp}` : `Documento IA - ${dateStamp}`;
}

function sanitizeFileName(name: string) {
  return (
    name
      .replace(/["<>:\/\\|?*\u0000-\u001F]/g, "-")
      .replace(/\s+/g, " ")
      .trim() || "documento"
  );
}

export function useWorkspacePdfExport({
  doc,
  sections,
  rawContent,
  documentName,
  onSuccess,
  onError,
}: UseWorkspacePdfExportOptions) {
  return useCallback(async ({ fileName }: ExportPdfParams = {}) => {
    if (typeof window === "undefined") {
      return false;
    }

    const fallbackName = buildSuggestedPdfName(documentName);
    const normalizedFileName = sanitizeFileName(fileName ?? fallbackName);

    try {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      const contentWidth = pageWidth - margin * 2;
      let cursorY = margin;

      const ensureSpace = (height: number) => {
        if (cursorY + height > pageHeight - margin) {
          pdf.addPage();
          cursorY = margin;
        }
      };

      const addHeading = (text: string, size = 16) => {
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(size);
        ensureSpace(8);
        pdf.text(text, margin, cursorY);
        cursorY += 8;
      };

      const addParagraph = (text: string, size = 11) => {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(size);
        const lines = pdf.splitTextToSize(text, contentWidth);
        const height = lines.length * 5.2;
        ensureSpace(height + 2);
        pdf.text(lines, margin, cursorY);
        cursorY += height + 2;
      };

      const addBullets = (items: string[]) => {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);
        const bulletIndent = 4;

        items.forEach((item) => {
          const lines = pdf.splitTextToSize(item, contentWidth - bulletIndent);
          const height = lines.length * 5.2;
          ensureSpace(height + 1);
          pdf.text("-", margin, cursorY);
          pdf.text(lines, margin + bulletIndent, cursorY);
          cursorY += height + 1;
        });
      };

      addHeading("Documento de IA", 18);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.text(`Generado el ${formatCreatedAt(doc.created_at)}`, margin, cursorY);
      cursorY += 8;

      const hasStructuredContent = Object.values(sections).some(Boolean);

      if (hasStructuredContent) {
        const resumenContent =
          typeof sections.resumen?.content === "string"
            ? sections.resumen.content
            : "";

        if (resumenContent) {
          addHeading("Resumen", 13);
          addParagraph(resumenContent);
        }

        const alcanceItems = Array.isArray(sections.alcance?.content)
          ? sections.alcance.content
          : [];

        if (alcanceItems.length > 0) {
          addHeading("Alcance", 13);
          addBullets(alcanceItems.map(String));
        }

        const preguntasItems = Array.isArray(sections.preguntas?.content)
          ? sections.preguntas.content
          : [];

        if (preguntasItems.length > 0) {
          addHeading("Preguntas clave", 13);
          addParagraph("Sugerencias para alinear expectativas con el cliente.", 10);
          addBullets(preguntasItems.map(String));
        }

        const ideasItems = Array.isArray(sections.ideas?.content)
          ? sections.ideas.content
          : [];

        if (ideasItems.length > 0) {
          addHeading("Ideas y oportunidades", 13);
          addParagraph("Puntos para diferenciar y aportar valor.", 10);
          addBullets(ideasItems.map(String));
        }

        const extraContent =
          typeof sections.extra?.content === "string"
            ? sections.extra.content
            : "";

        if (extraContent) {
          addHeading("Extra", 13);
          addParagraph(extraContent);
        }
      } else if (rawContent) {
        addHeading("Contenido", 13);
        addParagraph(rawContent);
      } else {
        addHeading("Contenido", 13);
        addParagraph("Sin información disponible.");
      }

      pdf.save(`${normalizedFileName}.pdf`);
      onSuccess("Documento exportado en PDF.");
      return true;
    } catch (error) {
      console.error("Error exportando a PDF", error);
      onError("No se pudo exportar el PDF. Revisa la consola.");
      return false;
    }
  }, [doc, sections, rawContent, documentName, onSuccess, onError]);
}
