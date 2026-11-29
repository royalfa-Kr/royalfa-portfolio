# Mythos Weaver — Estado del proyecto

# Inicio del documento

Versión del documento: 0.3

## 1. Estado actual

El proyecto cerró las etapas E0 (Integración segura) y E1-parcial (Esquemas Zod y Catálogo inicial revisado).

Existe una especificación inicial y un expediente de una implementación
anterior. El código anterior no se considera integrado, validado ni aprobado
para esta nueva arquitectura.

Ya se verificaron:
- Las versiones instaladas en `package.json` (`Next.js 16.2.9`, `React 19.2.4`, `Tailwind CSS v4`, `Dexie 4.4.4`, `Zod`, `TypeScript 5`).
- El layout raíz (`app/layout.tsx`), estilos globales (`app/globals.css`), navegación (`NavbarSwitcher.tsx`) y mapa de rutas del sitio contenedor.
- La compilación limpia (`npm run build`) del shell mínimo en `/apps/tools/arkhamengine` (T-002).
- Los contratos ejecutables Zod en `features/arkhamengine/schemas/` y sus pruebas unitarias (`schemas.test.ts`) (T-003).
- El catálogo inicial revisado `catalogVersion: "0.1.0"` en `features/arkhamengine/catalogs/` (`core_set`, `dunwich_legacy`, `excelsior_hotel` y los 5 *Investigator Starter Decks*) (T-004).

No se ha verificado todavía:
- El archivo de lock del gestor de paquetes.
- La configuración de despliegue y variables de entorno en Vercel.
- Los fixtures de dos escenarios y su validación cruzada (T-005).
- La disponibilidad del modelo Gemini en la cuenta del proyecto.
- Revisión visual manual en navegador de `/apps/tools/arkhamengine`.

## 2. Decisiones base

- Integración dentro del proyecto Next.js existente (`royalfa-portfolio`).
- Ruta pública: `/apps/tools/arkhamengine`.
- Todo el dominio vive dentro de `features/arkhamengine/` (`schemas/`, `catalogs/`, `engine/`, `application/`, `server/`, `persistence/`, `store/`).
- Zod como contrato ejecutable (`zod` instalado y validado en T-003).
- Fusión aditiva de `StateDefinitions` al aceptar escenarios: se permiten claves nuevas con definición y valor inicial, no se modifican definiciones existentes, declaraciones idénticas no reinicializan valores, declaraciones incompatibles se rechazan y la aceptación ocurre de forma atómica.
- Catálogo inicial `0.1.0` acotado y revisado manualmente (`core_set`, `dunwich_legacy`, `excelsior_hotel` y los 5 *Investigator Starter Decks* de Chapter 1), con códigos verificados de ArkhamDB y roles permitidos en el overlay.
- Motor determinista para consecuencias.
- Gemini como proveedor de contenido, no como autoridad del estado.
- IndexedDB (vía Dexie) como persistencia local propuesta del MVP.
- Zustand no será la fuente persistente de verdad.
- Primera campaña: dos escenarios.
- Semilla narrativa y de mecánica opcional (`tone` / `designSeed`): el jugador puede proporcionar al crear la campaña (y como contexto hacia el escenario 2) una idea breve de trama o mecánica deseada (ej. patrullas policiales que persiguen armamento ilícito, sobornos o protección de la mafia). Esta sugerencia guía la generación del `ScenarioBlueprint`, pero toda regla resultante debe expresarse únicamente mediante condiciones, efectos y hooks válidos dentro del contrato Zod y el motor determinista.
- Respaldo portátil en JSON (`mythos-weaver-backup` v1): exportación e importación atómica validada antes de escribir (implementada a nivel de esquema en T-003 y planificada en UI/persistencia en T-009).

## 3. Implementación verificada

- **T-002:** Estructura de rutas y shell mínimo en `/apps/tools/arkhamengine` (`layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`, `new/page.tsx`) y `features/arkhamengine/components/shell/AppShell.tsx` verificados con `npm run build` sin errores.
- **T-003:** 8 módulos de esquemas Zod (`common`, `investigator`, `collection`, `scenario`, `campaign`, `event`, `generation`, `backup`) + `index.ts` verificados con `npx tsc --noEmit` y pruebas unitarias (`npx --yes tsx features/arkhamengine/tests/schemas.test.ts`).
- **T-004:** Catálogo mínimo revisado v0.1.0 (`catalog-version.ts`, `story-tags.ts`, `deck-traits.ts`, `products.ts`, `cards.ts`, `index.ts`) verificado con `npx tsc --noEmit`.

## 4. Etapa activa

E1 — Contratos y catálogo (en curso: resta T-005).

### Última tarea completada

- **T-004:** Crear catálogo mínimo revisado (`features/arkhamengine/catalogs/`).

### Próxima tarea

- **T-005:** Crear fixtures de dos escenarios (`valid-generation-input.json`, `valid-scenario.json`, `invalid-scenario.json` / escenario 1 y escenario 2 con transferencia de consecuencias y pruebas de validación).

### Verificaciones pendientes

- Revisión visual en navegador local (`npm run dev`) de `/apps/tools/arkhamengine` y `/apps/tools/arkhamengine/new`.
- Ejecución de `npm run lint` sobre los nuevos archivos.

## 5. Bloqueantes

- Para **T-005 / E2 / E3 / E4:** Ningún bloqueante técnico.
- Para etapas posteriores (**E5 / E6**):
  - Definir política de acceso y cuotas del endpoint `/api/arkhamengine/generate` (no incrustar claves en cliente).
  - Confirmar modelo y cuota de Gemini en entorno de servidor.

## 6. Evidencias

- **Build de integración T-002:**
  - **Comando:** `npm run build`
  - **Fecha de ejecución:** 2026-11-28
  - **Resultado real:** Build completado sin errores de TypeScript ni de empaquetado.
- **Validación de tipos y pruebas unitarias T-003:**
  - **Comandos:** `npx tsc --noEmit` y `npx --yes tsx features/arkhamengine/tests/schemas.test.ts`
  - **Fecha de ejecución:** 2026-11-28
  - **Resultado real:** `tsc` sin errores; salida de consola `"Todas las pruebas de esquemas T-003 pasaron correctamente."`.
- **Validación de tipos T-004:**
  - **Comando:** `npx tsc --noEmit`
  - **Fecha de ejecución:** 2026-11-28
  - **Resultado real:** Compilación limpia sin errores.

## 7. Convenciones para actualizar este archivo

- No marcar una tarea como terminada sin verificar su aceptación.
- Distinguir implementado de probado.
- Registrar los bloqueantes reales.
- Indicar la próxima tarea concreta.
- No copiar como hechos las afirmaciones de otro asistente sin comprobarlas.
- Si una prueba no se ejecutó, escribir "no ejecutada" y explicar por qué.

## 8. Registro de avances

| Fecha | Tarea | Cambio | Evidencia | Pendientes |
|---|---|---|---|---|
| — | — | Especificación inicial | Documentos v0.1 | Auditoría del repositorio |
| 2026-11-28 | T-001 | Auditoría del proyecto contenedor (`package.json`, `tsconfig.json`, `layout.tsx`, `globals.css`, `NavbarSwitcher.tsx` y mapa de rutas) | `AUDIT_T001.md` | Ninguno para E0 |
| 2026-11-28 | T-002 | Creación de shell mínimo en `/apps/tools/arkhamengine` (`layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`, `new/page.tsx`) y `AppShell.tsx` | `npm run build` sin errores | Revisión visual en navegador y `npm run lint` |
| 2026-11-28 | T-003 | Implementación de esquemas Zod (`schemas/*.ts`) incluyendo fusión aditiva de `StateDefinitions` y suite `schemas.test.ts` | `npx tsc --noEmit` + `tsx schemas.test.ts` aprobados | Ninguno |
| 2026-11-28 | T-004 | Creación del catálogo mínimo revisado v0.1.0 (`core_set`, `dunwich_legacy`, `excelsior_hotel` y 5 *Starter Decks*) en `catalogs/*.ts` | `npx tsc --noEmit` sin errores | Validar uso en fixtures de T-005 |

# Fin del documento