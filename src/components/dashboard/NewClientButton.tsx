"use client";

import { Button } from "@/components/ui/button";
import type { ClientStatus } from "@/types/clients";
import Link from "next/link";
import { Plus } from "lucide-react";

interface Props {
  defaultStatus?: ClientStatus;
  label?: string;
}

export default function NewClientButton({
  defaultStatus = "client",
  label = defaultStatus === "prospect" ? "Nuevo prospecto" : "Nuevo cliente",
}: Props) {
  const href = `/dashboard/clients/new?status=${defaultStatus}`;

  return (
    <Link href={href} prefetch>
      <Button variant="ghost" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 px-6 py-2 text-sm font-semibold text-white shadow-[0_15px_40px_rgba(14,165,233,0.35)] transition-transform hover:translate-y-[-2px] hover:shadow-[0_20px_65px_rgba(14,165,233,0.4)]">
        <Plus className="h-4 w-4" />
        {label}
      </Button>
    </Link>
  );
}

