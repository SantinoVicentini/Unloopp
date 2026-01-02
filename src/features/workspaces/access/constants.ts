import type { WorkspaceAccessStatus } from "@/types/access";

export const STATUS_HEADLINE: Record<WorkspaceAccessStatus, string> = {
  active: "El cliente puede ingresar en cualquier momento.",
  expired:
    "El enlace se vencio. Reactivalo para volver a habilitar el acceso.",
  revoked:
    "Todavia no hay un enlace activo. Genera uno cuando estes listo.",
};
