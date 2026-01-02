"use client";

import { useRouter } from "next/navigation";
import React from "react";

export default function DashboardRedirect() {
  const router = useRouter();

  return (
    <div>
      <button
        onClick={() => router.push("/dashboard/clients")}
        className="mt-4 bg-violet-600 text-white px-6 py-2 rounded-lg"
      >
        Ir al dashboard
      </button>
    </div>
  );
}
