# Unloopp — Documentación de `src/`

Descripción breve de qué hace cada archivo dentro de `src`, agrupado por carpetas.

## Raíz de `src`
- `src/middleware.ts`: Middleware de Clerk que define rutas públicas y exige sesión en las privadas. Aplica a API y rutas de la app.

## `src/app`
- `src/app/layout.tsx`: Layout raíz. Inyecta `ClerkProvider`, fuentes y el `<body>` con estilos base.
- `src/app/globals.css`: Estilos globales de la app.
- `src/app/page.tsx`: Landing. Si el usuario está autenticado, redirige a `/dashboard/clients`.
- `src/app/favicon.ico`: Ícono del sitio.
- `src/app/onboarding/page.tsx`: Renderiza el flujo de onboarding de agencia (`AgencyOnboardingWrapper`).
- `src/app/dashboard/clients/layout.tsx`: Envuelve la zona de clientes con `AppInitializer` (carga agencia, clientes y propuestas en el store).
- `src/app/dashboard/clients/page.tsx`: Página principal del dashboard de clientes. Navbar + `DashboardStructure`.
- `src/app/dashboard/clients/new/page.tsx`: Formulario de alta de cliente (`ClientOnboardingWrapper`).
- `src/app/dashboard/clients/[clientId]/page.tsx`: Detalle de cliente. Carga `ClientFullPage` (layout con sidebars y contenido central).
- `src/app/dashboard/workspaces/[workspaceId]/page.tsx`: Vista de un workspace. Carga `WorkspacePage` (panel izquierdo + contenido de IA).

## `src/components`
- `src/components/AppInitializer.tsx`: Inicializa la app tras login: resetea el store, busca agencia; si no existe redirige a onboarding; carga clientes y propuestas a `useAppStore`.
- `src/components/app/AppInitializer.tsx`: Copia funcional de `AppInitializer` (se usa el primero en las rutas del dashboard).

- `src/components/header/navbar.tsx`: Navbar con botones de Clerk (`SignIn`, `SignUp`, `UserButton`).

- `src/components/landing/Landing.tsx`: Contenedor visual de la landing.
- `src/components/landing/AuthButtons.tsx`: Botones de alta/ingreso (Clerk) con redirecciones.
- `src/components/landing/LandingHeader.tsx`: Encabezado de la landing.
- `src/components/landing/DashboardRedirect.tsx`: Botón utilitario para navegar al dashboard.

- `src/components/layout/Sidebar.tsx`: Componente de sidebar colapsable, con rail y cálculos de altura/offset.
- `src/components/layout/SidebarSection.tsx`: Wrapper tipo Card para secciones dentro del sidebar.

- `src/components/ui/button.tsx`: Botón con variantes (incluye `variant="brand"`).
- `src/components/ui/card.tsx`: Card y subcomponentes (Header, Content, Footer, etc.).
- `src/components/ui/dialog.tsx`: Diálogo (Radix) con overlay, portal y header/footer.
- `src/components/ui/label.tsx`: Label accesible (Radix).
- `src/components/ui/separator.tsx`: Separador horizontal/vertical (Radix).
- `src/components/ui/textarea.tsx`: Textarea estilizado.

- `src/components/modals/ConfirmDeleteModal.tsx`: Modal genérico de confirmación para borrar clientes.

- `src/components/dashboard/DashboardStructure.tsx`: Cabecera de la agencia, botón de “Nuevo cliente” y lista de clientes.
- `src/components/dashboard/ClientCardList.tsx`: Lista de tarjetas de clientes. Integra `ConfirmDeleteModal` y `useClients`.
- `src/components/dashboard/ClientCard.tsx`: Tarjeta individual de cliente, con acciones “Ver” y “Eliminar”.
- `src/components/dashboard/NewClientButton.tsx`: Botón de acceso al alta de cliente.
- `src/components/dashboard/hooks/useClients.ts`: Hook para eliminar un cliente en Supabase y actualizar el store.

- `src/components/clients/ClientHeader.tsx`: Header informativo del cliente (nombre, email, fecha). Versión usada por `ClientPage` simple.
- `src/components/clients/LeftSidebar.tsx`: Sidebar izquierdo (invitar cliente al workspace).
- `src/components/clients/RightSidebar.tsx`: Sidebar derecho (exportar/compartir).
- `src/components/clients/ClientPage.tsx`: Versión simple de la página de cliente (left/right sidebars + centro con estado de workspace).
- `src/components/clients/FileUploader.tsx`: Subida/listado/eliminación de archivos del cliente (Storage bucket `client-fiiles` + tabla `client_files`).
- `src/components/clients/GenerateButton.tsx`: Botón para disparar generación de propuesta con IA.
- `src/components/clients/GenerateProposalWrapper.tsx`: Conecta textarea de notas y botón con `useProposalGenerator`. Emite eventos globales de inicio/fin.
- `src/components/clients/NotesTextArea.tsx`: Textarea de notas.
- `src/components/clients/ProposalResult.tsx`: Renderizado estilizado del resultado de una propuesta (secciones).

- `src/components/clients/ClientPage/ClientFullPage.tsx`: Página de cliente usada por la ruta dinámica. Arma el layout y crea workspace si no existe.
- `src/components/clients/ClientPage/ClientHeader.tsx`: Header para la versión de `ClientFullPage`.
- `src/components/clients/ClientPage/LeftSidebar.tsx`: Sidebar izquierdo para `ClientFullPage`.
- `src/components/clients/ClientPage/RightSidebar.tsx`: Sidebar derecho para `ClientFullPage`.
- `src/components/clients/ClientPage/FileUploader.tsx`: Subida/listado/eliminación de archivos (versión para ClientPage).
- `src/components/clients/ClientPage/GenerateButton.tsx`: Botón de generar (versión para ClientPage).
- `src/components/clients/ClientPage/GenerateProposalWrapper.tsx`: Wrapper de generación (versión para ClientPage).
- `src/components/clients/ClientPage/NotesTextArea.tsx`: Textarea (versión para ClientPage).
- `src/components/clients/ClientPage/ProposalResult.tsx`: Visualización de propuesta (versión para ClientPage).

- `src/components/workspaces/WorkspacePage.tsx`: Vista completa de workspace usada por la ruta. Panel izquierdo + contenido principal (IA o generación).
- `src/features/workspaces/page/useWorkspacePage.ts`: Hook que orquesta datos del workspace, documento de IA y eventos globales.
- `src/components/workspaces/WorkspaceHeader.tsx`: Header del workspace con botón para volver al cliente.
- `src/components/workspaces/WorkspaceSidebar.tsx`: Sidebar del workspace (miembros, archivos, propuestas guardadas). Botones del rail: subir archivos / config.
- `src/components/workspaces/WorkspaceMembersList.tsx`: Lista miembros desde `workspace_members` + lookup en tabla `users`.
- `src/components/workspaces/WorkspaceFilesPanel.tsx`: Lista/selección/eliminación de archivos (realtime + sincronización con picker central). Abre modal de subida.
- `src/components/workspaces/FileUploadModal.tsx`: Modal que reusa el uploader de cliente en modo compacto.
- `src/features/workspaces/access/ExportSharePanel.tsx`: UI para exportar/compartir (emite eventos para integrar destinos reales: PDF, GDocs, Notion, etc.).
- `src/features/workspaces/access/InviteClientToWorkspace.tsx`: Genera, reactiva y revoca enlaces colaborativos para clientes.
- `src/components/workspaces/AnalysisFilePicker.tsx`: Selector central de archivos para el análisis con IA (integrado con `useAnalysisSelection`).
- `src/features/workspaces/overview/WorkspaceOverview.tsx`: Resumen del workspace + chat simulado con el cliente + caja para invitar Unloopp Bot.
- `src/components/workspaces/ai/WorkspaceAIDisplay.tsx`: Muestra documento de IA (secciones), permite exportar a PDF, guardar propuesta, abrir chat de revisión.
- `src/components/workspaces/ai/RevisionChatModal.tsx`: Modal con campos por sección para pedir cambios; invoca `useAiRevision`.

## `src/hooks`
- `src/hooks/ai/useAIRevision.ts`: Dado un doc previo y cambios por sección, construye prompt de edición, llama el endpoint y guarda un nuevo doc en `workspace_ai_documents`.
- `src/hooks/onboarding/agency/useAgencyForm.ts`: Estado/validación del formulario de agencia.
- `src/hooks/onboarding/agency/useAgencySubmit.ts`: Alta/actualización de agencia y del usuario en tablas `users` y `agency`.
- `src/hooks/onboarding/client/useClientForm.ts`: Estado/validación del formulario de cliente.
- `src/hooks/onboarding/client/useClientSubmit.ts`: Inserta cliente asociado a la agencia del usuario; actualiza store y redirige.
- `src/hooks/proposal/useClientDetailData.ts`: Trae metadata básica del cliente para cabeceras.
- `src/hooks/proposal/useProposalGenerator.ts`: Arma el prompt, agrega archivos firmados del cliente y llama `NEXT_PUBLIC_AI_ENDPOINT`. Si hay `workspaceId`, persiste snapshot en `workspace_ai_documents`.
- `src/hooks/workspaces/useClientWorkspace.ts`: Lee/crea (y setea) el workspace del cliente. Intenta agregar al owner a `workspace_members`.
- `src/hooks/workspaces/useWorkspaceById.ts`: Carga un workspace por id.
- `src/hooks/workspaces/useWorkspaceAIDoc.ts`: Suscripción realtime al último documento de IA del workspace.

## `src/lib`
- `src/lib/utils.ts`: Helper `cn` (clsx + tailwind-merge).
- `src/lib/services/files.ts`: Servicio para archivos de cliente:
  - `FILES_BUCKET = "client-fiiles"` (nombre del bucket en Storage).
  - `uploadClientFiles()`: sube a Storage y registra metadata en `client_files`.
  - `listClientFilesWithUrls()`: lista desde DB y agrega URLs firmadas de lectura.
- `src/lib/supabase/supabaseClients.ts`: Hook `useClerkSupabaseClient` que inyecta el JWT de Clerk (template `supabase`) en todas las requests de Supabase.

## `src/stores`
- `src/stores/useAppStores.ts`: Store global (Zustand) con `agency`, `clients`, `proposals`, flags y mutadores (incluye `deleteClient` y `reset`).
- `src/stores/useAnalysisSelection.ts`: Store para trackear selección de archivos por cliente (ids de `client_files`).

## `src/types`
- `src/types/agency.ts`: Tipos del form y entidad Agency.
- `src/types/ai.ts`: Tipos de secciones de IA y documento persistido.
- `src/types/clients.ts`: Tipos para cliente y props de tarjeta.
- `src/types/proposal.ts`: Shape de la propuesta renderizada en cliente.
- `src/types/workspace.ts`: Shape del workspace.

## `src/utils`
- `src/utils/ai/sections.ts`: Normaliza estructuras sueltas a `AiSection[]` (seguridad ante respuestas flexibles de IA).
- `src/utils/prompts/buildProposalPrompt.ts`: Prompt para generar propuesta (estructura JSON estricta).
- `src/utils/prompts/buildEditPrompt.ts`: Prompt para editar secciones preservando las no modificadas.
- `src/utils/validation/validateAgencyForm.ts`: Validaciones del form de agencia.
- `src/utils/validation/validateClientForm.ts`: Validaciones del form de cliente.

---
Sugerencia: si cambiás el nombre del bucket en Supabase Storage, actualizá `FILES_BUCKET` en `src/lib/services/files.ts` y en cualquier componente que importe esa constante.

