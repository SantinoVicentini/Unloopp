# Unloopp — Estructura del Proyecto

Este repositorio es una app Next.js (App Router) con TypeScript, Tailwind y Clerk para autenticación. Usa Supabase como base de datos, Realtime y Storage. Los componentes UI se basan en utilidades tipo shadcn (botones, cards, dialog, etc.).

## Árbol principal

```
.
├─ .next/                      # Salida de build de Next.js
├─ exports/                    # Exportaciones (si aplica)
├─ node_modules/
├─ public/                     # Activos estáticos
├─ src/                        # Código de la aplicación
│  ├─ app/                     # Rutas (App Router)
│  │  ├─ layout.tsx           # Layout raíz (ClerkProvider, fuentes)
│  │  ├─ globals.css          # Estilos globales
│  │  ├─ page.tsx             # Landing (redirige a dashboard si logueado)
│  │  ├─ onboarding/page.tsx  # Onboarding de agencia
│  │  └─ dashboard/
│  │     ├─ clients/
│  │     │  ├─ layout.tsx     # Envuelve con AppInitializer
│  │     │  ├─ page.tsx       # Listado de clientes
│  │     │  ├─ new/page.tsx   # Alta de cliente
│  │     │  └─ [clientId]/page.tsx  # Detalle de cliente
│  │     └─ workspaces/
│  │        └─ [workspaceId]/page.tsx  # Vista de workspace
│  ├─ components/              # Componentes UI por dominio
│  │  ├─ app/                  # (duplicado) AppInitializer
│  │  ├─ header/               # Navbar y cabeceras
│  │  ├─ landing/              # Landing y botones de acceso
│  │  ├─ layout/               # Sidebar + secciones
│  │  ├─ ui/                   # Primitivas UI (button, card, dialog, etc.)
│  │  ├─ modals/               # Modales compartidos
│  │  ├─ dashboard/            # Vistas/listados de clientes
│  │  ├─ clients/              # Vista de cliente (y subcarpeta ClientPage)
│  │  └─ workspaces/           # Vista de workspace (+ ai/)
│  ├─ hooks/                   # Hooks por dominio (ai, onboarding, etc.)
│  ├─ lib/                     # Utilidades runtime (Supabase, servicios)
│  ├─ stores/                  # Estados globales (Zustand)
│  ├─ types/                   # Tipos TS compartidos
│  └─ utils/                   # Helpers (prompts, validaciones, etc.)
│
│  middleware.ts               # Protección de rutas con Clerk
├─ eslint.config.mjs           # Config ESLint
├─ next.config.ts              # Config Next.js
├─ next-env.d.ts               # Tipos Next
├─ package.json                # Scripts y dependencias
├─ tsconfig.json               # Config TypeScript
└─ README.md                   # README principal del repo
```

## Flujo y responsabilidades

- Autenticación y guardas: `src/middleware.ts` permite rutas públicas y exige sesión para el resto (Clerk).
- Inicialización de datos: `components/AppInitializer.tsx` se monta en `app/dashboard/clients/layout.tsx` y:
  - Busca la agencia del usuario; si no existe, redirige a `/onboarding`.
  - Carga clientes y propuestas en el store global (`stores/useAppStores.ts`).
- Dashboard de clientes: `app/dashboard/clients/page.tsx` muestra `DashboardStructure`, que lista clientes y permite crear/eliminar.
- Detalle de cliente: `app/dashboard/clients/[clientId]/page.tsx` usa `ClientFullPage` con sidebars y acceso a Workspace.
- Workspace: `app/dashboard/workspaces/[workspaceId]/page.tsx` usa `WorkspacePage`; integra archivos, IA y propuestas guardadas.
- Archivos de cliente: suben a Supabase Storage (bucket `client-fiiles`) y se indexan en la tabla `client_files`.
- IA (generación/edición): hooks en `src/hooks/proposal` y `src/hooks/ai` construyen prompts y llaman `NEXT_PUBLIC_AI_ENDPOINT`.

## Entornos y variables

- Supabase: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Clerk: configuración del proyecto y JWT template `supabase` (para inyectar Bearer en `useClerkSupabaseClient`).
- IA: `NEXT_PUBLIC_AI_ENDPOINT` (por defecto apunta a un webhook local de prueba).

## Notas de organización

- Existen componentes duplicados bajo `components/clients` y `components/clients/ClientPage`. La versión usada por las rutas dinámicas del cliente es la carpeta `ClientPage`.
- `components/app/AppInitializer.tsx` es una copia del `components/AppInitializer.tsx` (se usa el primero en `app/dashboard/...`).
- El nombre del bucket de Storage se define en `src/lib/services/files.ts` como `client-fiiles` (debe existir así en Supabase o ajustarse el valor).

