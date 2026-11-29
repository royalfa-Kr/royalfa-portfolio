# Mythos Weaver — Changelog

#Inicio del documento

Registro de cambios relevantes del proyecto.

## Convenciones

- Registrar únicamente cambios realizados.
- No registrar propuestas como funcionalidades implementadas.
- No usar el changelog como lista de tareas.
- Mantener los cambios pendientes de lanzamiento en [Unreleased].
- Al publicar una versión, mover sus cambios a una sección con versión
  y fecha real de publicación.
- Formato de fecha: YYYY-MM-DD.
- Ordenar las versiones de la más reciente a la más antigua.
- No incluir secretos, claves, datos personales ni logs sensibles.

La versión de cada documento es independiente de la versión de la aplicación.

## Categorías

Utilizar solo las categorías que tengan cambios:

- Added: nuevas funcionalidades, archivos o capacidades.
- Changed: modificaciones de comportamiento existente.
- Fixed: correcciones de errores.
- Deprecated: elementos que se retirarán más adelante.
- Removed: elementos eliminados.
- Security: cambios relacionados con seguridad.
- Documentation: cambios en documentación.

Las pruebas ejecutadas y sus resultados se detallan en STATE.md
o en la evidencia de la tarea correspondiente.

## [Unreleased]

### Added

- Añadido shell estructural mínimo de Mythos Weaver en `/apps/tools/arkhamengine` (`layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`, `new/page.tsx` y `AppShell.tsx`) (T-002).
- Añadidos esquemas ejecutables Zod en `features/arkhamengine/schemas/` (`common`, `investigator`, `collection`, `scenario`, `campaign`, `event`, `generation`, `backup` e `index.ts`) con fusión aditiva de `StateDefinitions` y pruebas unitarias en `tests/schemas.test.ts` (T-003).
- Añadido catálogo inicial revisado `0.1.0` en `features/arkhamengine/catalogs/` (`core_set`, `dunwich_legacy`, `excelsior_hotel` y los 5 *Investigator Starter Decks*) (T-004).

### Documentation

- Añadido PRD.md con visión, alcance del MVP y criterios de aceptación.
- Añadido STATE.md para registrar el estado verificable del proyecto.
- Añadido ARCHITECTURE.md con la arquitectura objetivo y límites del motor.
- Añadido TASKS.md con etapas, dependencias y criterios de aceptación.
- Añadido UI_RULES.md con reglas de interacción y presentación.
- Añadido DB_SCHEMA.md con el diseño propuesto de persistencia local.
- Añadido CHANGELOG.md para registrar cambios relevantes.
- Actualizados STATE.md, TASKS.md y CHANGELOG.md tras cerrar T-001, T-002, T-003 y T-004.

## Historial anterior al reinicio

La implementación anterior se conserva como referencia histórica.

Sus funcionalidades no se consideran implementadas, migradas o verificadas
en esta nueva base hasta completar las tareas correspondientes.

No se reconstruirá retrospectivamente un historial de versiones
sin evidencia verificable.

#Fin del documento