## Tablas principales

- **public.users**  
  - *Rol:* espejo del usuario de Clerk; persiste email y nombre para joins.  
  - *Campos clave:* `id` (texto, Clerk `sub`), `email`, `nombre`, `apellido`, `created_at`.  
  - *Uso en codigo:* se hace upsert al crear la agencia (`useAgencySubmit`) y se consulta en `WorkspaceMembersList` para mostrar los miembros.

- **public.agency**  
  - *Rol:* representa a la agencia propietaria asociada 1:1 a cada usuario.  
  - *Campos clave:* `id`, `user_id` (FK a `users.id`), `name`, `description`, `industry`, `website`.  
  - *Uso en codigo:* cargada al iniciar la app (`AppInitializer`), se referencia para crear clientes (`useClientSubmit`) y workspaces.

- **public.clients**  
  - *Rol:* listado de clientes y prospectos por agencia.  
  - *Campos clave:* `id`, `agency_id` (FK), `name`, `email`, `status`.  
  - *Uso en codigo:* CRUD en onboarding de clientes, carga inicial (`AppInitializer`), file pickers y se vincula con workspaces.

- **public.client_files**  
  - *Rol:* metadatos de archivos subidos por cliente en Supabase Storage.  
  - *Campos clave:* `id` (uuid), `client_id`, `name`, `path`, `size`, `mime`, timestamps.  
  - *Uso en codigo:* uploaders de cliente/workspace (`FileUploader`, `WorkspaceFilesPanel`, `AnalysisFilePicker`) y servicios `lib/services/files`.

- **public.workspaces**  
  - *Rol:* espacios de trabajo que agrupan interacciones con cada cliente. Permite variantes `private` y `client_collab`.  
  - *Campos clave:* `id` (uuid), `agency_id`, `client_id`, `kind`, `title`, `status`, `summary`, `created_by`, timestamps.  
  - *Uso en codigo:* hooks `useClientWorkspace`, `useWorkspaceById`, `WorkspaceOverview` y sidebar; se crea desde panel de cliente e invitaciones.

- **public.workspace_members**  
  - *Rol:* controla quien tiene acceso interno a cada workspace y con que rol (`owner`, `editor`, `viewer`).  
  - *Campos clave:* `workspace_id`, `user_id`, `role`, `added_at`.  
  - *Uso en codigo:* `WorkspaceMembersList`, invitaciones y logica de acceso en hooks.

- **public.workspace_ai_documents**  
  - *Rol:* snapshots estructurados de la IA (resumen, alcance, etc.) por workspace.  
  - *Campos clave:* `id`, `workspace_id`, `model`, `notes_text`, `sections`, `created_at`, `updated_at`.  
  - *Uso en codigo:* `useWorkspaceAIDoc`, `WorkspaceAIDisplay`, `useAIRevision`.

- **public.proposals**  
  - *Rol:* propuestas guardadas (manual o via IA) asociadas a un workspace/cliente.  
  - *Campos clave:* `id`, `client_id`, `workspace_id`, `output` (JSON), `created_at`.  
  - *Uso en codigo:* se cargan en `AppInitializer`, se listan en `WorkspaceProposalsPanel` y se insertan desde `WorkspaceAIDisplay.saveProposal`.

## Tablas a revisar

- **public.workspace_ai_runs**  
  - *Estado:* no se referencia en el codigo actual. Parece pensada para guardar logs de ejecuciones IA.  
  - *Accion sugerida:* si no hay planes inmediatos, se puede eliminar (`DROP TABLE public.workspace_ai_runs;`) para simplificar el esquema.

## Notas adicionales

- No existe uso activo de una tabla `workspace_saved_proposals`; toda persistencia de propuestas se realiza ahora en `public.proposals`.  
- Asegurarse de haber eliminado el constraint heredado `proposals_clientId_fkey` y de reemplazar el `UNIQUE(client_id)` de `workspaces` por un indice compuesto `(client_id, kind)` si se necesitan dos workspaces por cliente.  
- Las politicas RLS actuales dependen de los helpers `current_setting('request.jwt.claim.sub', true)` definidos en la funcion `current_user_id()` (ver SQL aplicado). Alinea cualquier cambio de auth con esa convencion.
