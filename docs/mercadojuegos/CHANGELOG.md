# Changelog - MercadoJuegos

## [Unreleased]

## [0.5.0-mvp-sprint4] - 2026-11-29

- Migración SQL `docs/mercadojuegos/sql/003_bg_profiles_whatsapp.sql` para campo opcional `whatsapp_phone` (10 dígitos) en `bg_profiles`
- Captura y normalización automática de teléfono de WhatsApp en `ProfileForm.tsx` (`/profile`)
- Botón "Contactar por WhatsApp" con mensaje prellenado en `app/apps/tools/mercadojuegos/listings/[id]/page.tsx`, visible únicamente para usuarios autenticados

### Added
- Documentación inicial del proyecto MercadoJuegos
- PRD base
- arquitectura base
- esquema inicial de datos
- reglas de UI
- backlog inicial
- prompts de trabajo para IA
- estructura inicial de la app en `app/apps/tools/mercadojuegos`
- layout base de MercadoJuegos
- página principal inicial
- páginas placeholder para login, registro, publicaciones, nueva publicación, detalle de publicación, mensajes, perfil y wishlist
- componentes base `AppHeader`, `MercadoJuegosShell` y `SectionPlaceholder`
- constantes y utilidades iniciales del dominio
- tipos base del dominio
- script SQL `docs/mercadojuegos/sql/001_bg_profiles.sql` y tabla `bg_profiles` con políticas RLS en Supabase
- tipos `BgProfile` y `UpdateBgProfileInput` en `types/mercadojuegos/index.ts`
- catálogo de alcaldías de CDMX y rutas protegidas en `lib/mercadojuegos/constants.ts`
- clientes base de Supabase (`client.ts` y `server.ts`) en `lib/mercadojuegos/supabase/`
- Helpers de validación de sesión y protección de rutas (`getCurrentUser`, `requireAuthUser`, `redirectIfAuthenticated`, `sanitizeMercadoJuegosRedirect`) en `lib/mercadojuegos/auth.ts`
- Servicio de perfil de usuario con creación idempotente al primer acceso (`ensureUserProfile`, `getUserProfile`, `updateUserProfile`) en `lib/mercadojuegos/profiles.ts`
- Componentes de autenticación (`LoginForm`, `RegisterForm`, `LogoutButton`) en `components/mercadojuegos/auth/`
- Componente de edición de perfil (`ProfileForm`) en `components/mercadojuegos/profile/`

## [0.2.0-mvp-sprint1] - 2026-11-28

### Added
- Flujo completo y verificado de Sprint 1 inicial: registro, inicio/cierre de sesión, creación idempotente y edición de perfil en `bg_profiles`, y protección de rutas privadas (`profile`, `wishlist`, `listings/new`).

## [0.3.0-mvp-sprint2] - 2026-11-28

- Sección "Mis publicaciones" (`MyListingsSection`) en `/profile` con historial completo por usuario y vista previa de juegos buscados a cambio en `ListingCard`

## [0.4.0-mvp-sprint3] - 2026-11-29

- Contrato `PublicListingsFilters` en `types/mercadojuegos/index.ts` y filtrado dinámico en servidor dentro de `getPublicListings` (`lib/mercadojuegos/listings.ts`)
- Barra de filtros combinables `ListingsFilterBar` sincronizada con parámetros de URL (`q`, `op`, `maxPrice`, `borough`, `condition`) y contador de resultados en `/apps/tools/mercadojuegos/listings`

### Changed
- `components/mercadojuegos/layout/AppHeader.tsx` actualizado para mostrar estado de sesión real, botón de cierre de sesión y enlace raíz corregido a `/apps/tools/mercadojuegos`
- `export const dynamic = "force-dynamic"` en `app/apps/tools/mercadojuegos/layout.tsx`

### Fixed
- Rutas de navegación en `lib/mercadojuegos/constants.ts` corregidas al prefijo canónico `/apps/tools/mercadojuegos`


clave supabase proyect: i$,4dE/wNb#UBLL