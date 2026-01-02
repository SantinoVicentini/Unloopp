"use client";

import React from "react";
import { ProposalResponse } from "@/types/proposal";
import { Info, List, HelpCircle, Lightbulb, FileText } from "lucide-react";

type Tone = "blue" | "green" | "amber" | "purple" | "orange";

const toneMap: Record<Tone, { bg: string; text: string }> = {
  blue: { bg: "bg-blue-50", text: "text-blue-600" },
  green: { bg: "bg-green-50", text: "text-green-600" },
  amber: { bg: "bg-amber-50", text: "text-amber-600" },
  purple: { bg: "bg-purple-50", text: "text-purple-600" },
  orange: { bg: "bg-orange-50", text: "text-orange-600" },
};

function Section({
  title,
  content,
  color,
  icon,
}: {
  title: string;
  content: string | string[] | undefined;
  color: Tone;
  icon: React.ReactNode;
}) {
  const tone = toneMap[color];
  return (
    <div className={`${tone.bg} rounded-xl p-5 shadow border`}>
      <h3 className={`text-lg font-bold ${tone.text} mb-2 flex items-center gap-2`}>
        {icon}
        {title}
      </h3>
      {Array.isArray(content) ? (
        <ul className="list-disc pl-6 text-gray-800 space-y-1">
          {content.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-800 whitespace-pre-line">{content}</p>
      )}
    </div>
  );
}

interface Props {
  result: ProposalResponse | null;
  error?: string | null;
}

export default function ProposalResult({ result, error }: Props) {
  if (error) {
    return (
      <div className="p-4 bg-red-100 border border-red-300 text-red-700 rounded-md text-sm font-medium">
        Error al generar propuesta: {error}
      </div>
    );
  }

  if (!result) return null;

  const { resumen, alcance, preguntas, ideas, extra } = result;

  return (
    <div className="grid gap-6 mt-6">
      <Section title="Resumen" content={resumen} color="blue" icon={<Info className="h-5 w-5" />} />
      <Section title="Alcance" content={alcance} color="green" icon={<List className="h-5 w-5" />} />
      <Section title="Preguntas" content={preguntas} color="amber" icon={<HelpCircle className="h-5 w-5" />} />
      <Section title="Ideas" content={ideas} color="purple" icon={<Lightbulb className="h-5 w-5" />} />
      {extra && <Section title="Extra" content={extra} color="orange" icon={<FileText className="h-5 w-5" />} />}
    </div>
  );
}

