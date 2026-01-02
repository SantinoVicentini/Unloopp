# Inventario de Componentes

> Para principios de arquitectura y flujo de trabajo consulta `ARCHITECTURE.md`.

## Árbol funcional (resumen)
```
components/
  app/                -> Inicializadores globales.
  features/           -> UI legacy compartida por dominio.
  shared/             -> Layouts, header, modals y piezas atómicas.
  ui/                 -> Primitivos estilados (button, card, dialog...).
features/
  dashboard/          -> Vistas de agencia (clientes, prospects).
  onboarding/         -> Flujos de alta para agencia/cliente.
  share/              -> Experiencia pública del cliente.
  workspaces/
    access/           -> Gestión de enlaces colaborativos.
    ai/               -> Documento IA y acciones relacionadas.
    overview/         -> Tabs de resumen, ideas y notificaciones.
    page/             -> Página principal del workspace.
    proposals/        -> Panel de propuestas guardadas.
    shared/           -> Componentes comunes entre subfeatures.
```

## components/app
- `AppInitializer.tsx`: Inicializa Zustand y listeners Clerk/Supabase al montar la app.

## components/shared/layout
- `Sidebar.ts`: Layout de sidebar colapsable (izquierda/derecha).
- `SidebarSection.ts`: Contenedor con estilo vidrio y cabecera opcional para agrupar bloques del sidebar.

## components/shared/header
- `navbar.ts`: Barra superior con navegación básica y user button de Clerk.

## components/shared/modals
- `ConfirmDeleteModal.ts`: Modal de confirmación de borrado con primario/secundario.

## components/ui
- `button.tsx`: Botón estilado con variantes Tailwind.
- `card.tsx`: Contenedor card (título + contenido + footer opcional).
- `dialog.tsx`: Primitivos de modal (Radix) con estilos del producto.
- `label.tsx`: Etiqueta de formularios.
- `separator.tsx`: Separador horizontal/vertical.
- `textarea.tsx`: Textarea estilado con control de estados.

## components/features/dashboard
- `ClientCard.ts`: Tarjeta individual de cliente.
- `ClientCardList.ts`: Grilla/lista de clientes.
- `DashboardStructure.ts`: Layout principal del dashboard.
- `newClientButton.ts`: Botón para crear cliente.
- Hooks (`hooks/useClients.ts`, `hooks/useDashboardData.ts`): orquestan datos y onboarding.

## components/features/onboarding
- **agency/**
  - `AgencyOnboardingForm.ts`
  - `AgencyOnboardingWrapper.ts`
  - `Field.ts`
- **client/**
  - `ClientOnboardingForm.ts`
  - `ClientOnboardingWrapper.ts`
  - `FormField.ts`
- **common/**
  - `SectionHeader.ts`
  - `SubmitButton.ts`

## components/features/landing
- `AuthButtons.ts`: Botones Clerk.
- `DashboardRedirect.ts`: Redirección condicional.
- `Landing.ts`, `LandingHeader.ts`: Hero y secciones principales.

## features/dashboard
- `ClientFullPage.ts`: Vista completa del cliente con sidebars.
- `ClientHeader.ts`: Encabezado del cliente.
- `FileUploader.ts`: CRUD de archivos del cliente.
- `GenerateButton.ts`, `GenerateProposalWrapper.ts`: Integración con IA para propuestas.
- `LeftSidebar.ts`, `RightSidebar.ts`: Paneles laterales.
- `NotesTextArea.ts`: Notas libres controladas.
- `ProposalResult.ts`: Muestra el resultado de la IA.

## features/onboarding (React)
- `AgencyOnboardingWrapper.tsx`, `ClientOnboardingWrapper.tsx`: Contenedores y estado.
- Formularios reutilizan componentes de `components/features/onboarding`.

## features/share
- `ShareAccessRoute.tsx`: Entry-point, resuelve contexto del token.
- `ShareAccessPage.tsx`: Contenedor de la vista pública.
- `components/ShareWorkspaceHeader.tsx`, `ShareDocumentPreview.tsx`, `ShareTipsPopup.tsx`, `AccessFallback.tsx`.
- Hook `hooks/useShareAccessPage.ts`: View-model del enlace compartido.

## features/workspaces/page
- `WorkspacePage.tsx`: Orquesta el shell completo del workspace (layout, generative canvas, modales).
- `useWorkspacePage.ts`: Hook que orquesta documentos IA y eventos.
- `useWorkspaceDocumentActions.ts`: Acciones compartidas (guardar/publicar/exportar).
- `components/WorkspaceShell.tsx`: Grid principal (canvas 3/4 + fuentes 1/4 y composer opcional).
- `components/GenerativeWorkspace.tsx`: Editor tipo Notion (Editor.js) con IA integrada y barra inferior.
- `components/WorkspaceSourcesRail.tsx`: Panel derecho con tarjeta de upload, lista de archivos y preview contextual.
- `components/WorkspaceIntroExperience.tsx`: Setup inicial con notas, archivos y selección de análisis antes del canvas.
- `components/SaveProposalDialog.tsx`: Modal para confirmar el guardado y nombrar la propuesta.
- (Legacy por depurar) `WorkspaceLeftRail.tsx`, `WorkspaceSourcesPanel.tsx`, `WorkspaceChatPanel.tsx`, `WorkspaceComposer.tsx`, `HeroSection.tsx`, `EmptyWorkspaceContent.tsx`, `ResultSection.tsx`.

## features/workspaces/shared/components
- `AnalysisFilePicker.tsx`: Selección de archivos para IA.
- `FileUploadModal.tsx`: Modal reutilizable de subida.
- `WorkspaceEmptyState.tsx`: Estado vacío inicial.
- `WorkspaceFilesPanel.tsx`: Lista de archivos con realtime.
- `WorkspaceHeader.tsx`: Encabezado común.
- `WorkspaceMembersList.tsx`: Miembros del workspace.
- `WorkspaceSidebar.tsx`: Navegación lateral.

## features/workspaces/ai
- `WorkspaceAIDisplay.tsx`: Render y acciones del documento IA.
- `components/WorkspaceAIHeader.tsx`: Header con publish/save/export.
- `components/WorkspaceAISections.tsx`: Render de secciones IA.
- `components/SectionCard.tsx`, `SectionList.tsx`: Subcomponentes reutilizables.
- `hooks/useWorkspacePdfExport.ts`: Exportación a PDF.
- `utils/sections.ts`, `utils/format.ts`: Normalización y formato.
- `RevisionChatModal.tsx`: Modal para pedir ajustes por sección.

## features/workspaces/access
- `InviteClientToWorkspace.tsx`: Orquesta la UI del enlace.
- `components/InviteClientCard.tsx`: Presentación del panel.
- `components/InviteCardLinkSection.tsx`, `InviteCardActions.tsx`, `InviteCardStatusBadge.tsx`, `InviteClientEmptyState.tsx`, `InviteAccessSkeleton.tsx`.
- `hooks/useInviteClientAccess.ts`: Hook principal.
- `constants.ts`: Copys de estado.

## features/workspaces/overview
- `WorkspaceOverview.tsx`: Contenedor de tabs.
- `components/WorkspaceSummaryView.tsx`, `ShareAccessView.tsx`, `ProposalsView.tsx`, `AssistantView.tsx`, `ExportShareView.tsx`.
- `components/IdeasView.tsx`: Orquesta ideas/chat con nuevos subcomponentes.
- `components/IdeasSidebar.tsx`, `IdeasChatPanel.tsx`: UI modularizada.
- `components/NotificationCenter.tsx`, subcarpeta `notification/` con tarjetas específicas.
- Hooks: `useWorkspaceOverview.ts`, `useWorkspaceInbox.ts`, `useWorkspaceIdeas.ts`, `useIdeasChat.ts`, `useWorkspacePage.ts` (según dominio).

## features/workspaces/proposals
- `components/WorkspaceProposalsPanel.tsx`: Gestión de propuestas guardadas.

## features/workspaces/access/export
- `ExportSharePanel.tsx`: Acciones de exportación/compartir (legacy, revisar reuso).

## hooks compartidos
- `useInlineToast.ts`: Toast inline autocerrable.
- (Agregar aquí cualquier hook global nuevo).

## lib/formatters
- `index.ts`: Formateadores de fecha/hora y tamaños.

## Registro rápido
- Mantén este inventario actualizado al mover o crear componentes nuevos.
- Las reglas y contexto del proyecto viven en `ARCHITECTURE.md`.
