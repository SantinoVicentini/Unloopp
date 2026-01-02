# Workspace Development Plan

## 1. Objetivos principales
- Disenar un workspace inspirado en experiencias tipo Notion/Highlight con foco en visualizacion guiada por IA (solo lectura) y colaboracion asistida por IA.
- Integrar la IA como copiloto: generación de contenido, inserción en el canvas y referencias contextuales.
- Mantener consistencia visual con la identidad de Unloopp (oscuro, gradientes suaves, tipografías compactas).

## 2. Fases

### Fase A · Exploración visual
1. Auditar UI actual y referencias (Meta AI, Highlight, Notion).
2. Definir tokens de diseño: colores, espaciados, radios, jerarquía tipográfica.
3. Crear layout base (header minimalista + lienzo + panel contextual).

### Fase B · Shell interactivo
1. Implementar shell en React con layout 70/30.
2. Crear componentes base:
   - ConversationCanvas (historial/chat tipo docs).
   - Composer compacto con chips y attachments.
   - ContextPanel para fuentes/acciones.
3. Ajustar responsive (desktop, tablet, mobile stacked).

### Fase C · Integración IA
1. Conectar composer con `generateResponse` (mock + endpoint real).
2. Renderizar contenido en el canvas de solo lectura (sin dependencias de edición como EditorJS/Tiptap).
3. Agregar estados: loading, errores, reintentos.

### Fase D · Funcionalidades de trabajo
1. Gestión de fuentes: tarjeta upload, lista de archivos, preview.
2. Acciones de workflow (guardar/publicar/exportar) dentro del panel derecho.
3. Sincronizar con Supabase (docs, archivos, propuestas).

### Fase E · Pulido
1. Animaciones sutiles, hover states y micro-interacciones.
2. Test visual en diferentes densidades y tamaños de pantalla.
3. Documentar componentes en Storybook / Notion interno.

## 3. Entregables clave
- Shell responsivo + referencias visuales.
- Canvas de solo lectura con IA integrada.
- Panel lateral con uploads/acciones.
- Documentación técnica + guía de estilos.

## 4. Riesgos y mitigaciones
| Riesgo | Mitigación |
| --- | --- |
| Cambio de orden de hooks / renderizado condicional | Mantener hooks por encima de returns tempranos; usar linting. |
| Dependencias externas (CDN) caídas | Instalar paquetes localmente (EditorJS y herramientas). |
| Densidad visual excesiva | Revisiones UI semanales + validación con diseño antes de merge. |

## 5. Próximos pasos inmediatos
1. Finalizar layout dark compacto siguiendo referencia compartida.
2. Implementar composer definitivo + chips y file picker.
3. Afinar el renderer de solo lectura y alinear estilos finales (sin depender de EditorJS).
