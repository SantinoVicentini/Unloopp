# Arquitectura y Principios

Esta guía complementa `COMPONENTS.md` documentando el contexto del producto, los criterios de ingeniería y los patrones que debemos seguir al evolucionar la base de código.

## Contexto del proyecto
- Plataforma Next.js 15 para agencias que colaboran con clientes a través de workspaces compartidos.
- Frontend organizado por features/domino, apoyado en Supabase, Clerk y flujos de IA.
- Objetivos: modularidad, reusabilidad, mantenibilidad y facilidad para incorporar nuevas funcionalidades sin romper flujos existentes.

## Principios de trabajo
1. **Reusar antes de crear**: inspeccionar componentes, hooks y servicios existentes antes de escribir código nuevo.
2. **Responsabilidades pequeñas**: evitar archivos monolíticos; cada pieza debe enfocarse en un rol único.
3. **Tipado explícito**: nada de `any`; compartir tipos en `src/types`.
4. **Efectos controlados**: centralizar llamadas a red o mutaciones en hooks/servicios dedicados.
5. **Estados completos**: la UI siempre debe contemplar loading, error y vacío.
6. **Validación automática**: ejecutar ESLint (o tests pertinentes) antes de entregar cambios.
7. **Documentación viva**: registrar reglas y decisiones relevantes en este archivo o en `COMPONENTS.md`.
8. **Árbol de componentes claro**: los componentes se definen en archivos independientes y se componen jerárquicamente (nada de definir componentes dentro de otro componente).

## Patrones de diseño y modularización
- **Discovery previo**: revisar `components/`, `features/`, `hooks/`, `lib/` y `utils/` buscando piezas reutilizables.
- **Capas separadas**:
  - Presentación: componentes puros (`components/`, `features/*/components`).
  - Lógica de vista: hooks (`use*`) que encapsulan estado y efectos.
  - Servicios/remotos: funciones puras en `lib/services` o `app/api`.
- **Árbol de componentes**: cada pieza de UI debe residir en su propio archivo y componerse a partir de otros componentes; no se permiten definiciones de componentes anidados dentro de otro componente.
- **Modularidad por responsabilidad**: la decisión de extraer subcomponentes se basa en la cohesión y el reuso, no en un límite arbitrario de líneas.
- **Hook primero**: crear hooks reutilizables para manejar estado/efectos antes de componer UI.
- **Convenciones de naming**: componentes `PascalCase.tsx`, hooks `useNombre.ts`, helpers `camelCase.ts`.
- **Archivos de IA**: normalizar en `features/workspaces/ai/utils` (parsing, formato, prompts compartidos).
- **Eventos globales**: documentar todo `CustomEvent` y centralizar listeners en hooks/stores.

## Flujo de refactor y colaboración
1. Analizar el feature actual e identificar piezas reutilizables o duplicadas.
2. Definir un plan visible en la respuesta (y actualizar este doc si se agregan reglas nuevas).
3. Extraer hooks o utilidades compartidas antes de mover UI.
4. Actualizar imports, borrar código muerto y ejecutar ESLint específico del módulo.
5. Registrar cambios de arquitectura/patrones en este archivo y reflejar componentes nuevos en `COMPONENTS.md`.

## Convenciones específicas
- **Testing rápido**: `npx eslint ruta` o scripts parciales (evitar lint global si no es necesario).
- **Assets**: mantener en `public/` con rutas relativas.
- **Estilos**: Tailwind en componentes; clases en una sola línea salvo variantes complejas.
- **APIs dinámicas**: marcar `route.ts` con `export const dynamic = "force-dynamic"` si depende de headers o params.
- **Eventos**: documentar nombre, payload y consumidor esperado.
  - `workspace:focus-files`: emitido por `WorkspaceComposer` para desplazar el sidebar izquierdo hacia la sección de archivos.
  - `open-file-upload-modal`: reutilizado por `FileUploadModal` para disparar el modal de subida desde otros componentes.

## Estructura de alto nivel (`src/`)
```
app/                   -> Rutas Next.js, layouts y APIs.
components/            -> UI compartida (app/, features/legacy, shared/, ui/).
features/              -> Dominios modulares (workspaces, share, dashboard, onboarding, etc.).
hooks/                 -> Hooks compartidos no ligados a un feature específico.
lib/                   -> Clientes Supabase, formateadores, servicios de dominio.
stores/                -> Zustand y otros stores globales.
types/                 -> Tipos compartidos (IA, access, workspace...).
utils/                 -> Helpers puros (prompts, formatters específicos).
```

## Registro de decisiones recientes
- `features/workspaces/ai/` dividido en `components/`, `hooks/` y `utils/` para mantener archivos <200 líneas.
- `features/workspaces/access/InviteClientToWorkspace` delega en subcomponentes (`InviteCard*`) y hooks (`useInviteClientAccess`).
- `features/workspaces/overview/useIdeasChat` separa persistencia local, llamadas API y presentación.
- `features/workspaces/page/WorkspacePage` adopta un shell de tres columnas (LeftRail + Canvas + Inteligencia) con chat persistente (estado en el hook) y componentes dedicados para acciones (`WorkspaceChatActions`), historial (`WorkspaceChatHistory`), compositor y canvas.
- Toda nueva regla, patrón o directorio debe agregarse aquí y reflejarse en `COMPONENTS.md` cuando corresponda.
- El canvas generativo del workspace es de solo lectura; las respuestas de IA se visualizan sin dependencias de edición como EditorJS.
