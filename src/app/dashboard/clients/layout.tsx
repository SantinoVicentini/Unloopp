// app/dashboard/layout.tsx
import React from "react";
import { AppInitializer } from "@/components/AppInitializer";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppInitializer>{children}</AppInitializer>;
}
