# Changelog - MercadoJuegos

## [Unreleased]

## [0.6.0-mvp-sprint5] - 2026-11-30

### Added
- Migración SQL `docs/mercadojuegos/sql/004_bg_wishlist.sql` para tabla `bg_wishlist_items` con políticas RLS e índices
- Tipos de Wishlist en `types/mercadojuegos/index.ts`, constantes configurables (`WISHLIST_FREE_ITEM_LIMIT`) en `lib/mercadojuegos/constants/index.ts` y servicio de cruce `lib/mercadojuegos/wishlist.ts`
- Gestión completa de Wishlist (`WishlistForm` y `WishlistManager` con edición inline, pausa/reactivación, eliminación y coincidencias automáticas contra el catálogo) en `/apps/tools/mercadojuegos/wishlist`
- Radar comunitario (`CommunityWishlistSection`) con priorización de publicaciones coincidentes, filtro "Solo lo que tengo publicado" y enlace directo "Ofrecer por WhatsApp"

## [0.5.0-mvp-sprint4] - 2026-11-29

### Added
- Migración SQL `docs/mercadojuegos/sql/003_bg_profiles_whatsapp.sql` para campo opcional `whatsapp_phone` (10 dígitos) en `bg_profiles`
- Captura y normalización automática de teléfono de WhatsApp en `ProfileForm.tsx` (`/profile`)
- Botón "Contactar por WhatsApp" con mensaje prellenado en `app/apps/tools/mercadojuegos/listings/[id]/page.tsx`, visible únicamente para usuarios autenticados

## [0.4.0-mvp-sprint3] - 2026-11-29

### Added
- Contrato `PublicListingsFilters` en `types/mercadojuegos/index.ts` y filtrado dinámico en servidor dentro de `getPublicListings` (`lib/mercadojuegos/listings.ts`)
- Barra de filtros combinables `ListingsFilterBar` sincronizada con parámetros de URL (`q`, `op`, `maxPrice`, `borough`, `condition`) y contador de resultados en `/apps/tools/mercadojuegos/listings`

## [0.3.0-mvp-sprint2] - 2026-11-28

### Added
- Script SQL `docs/mercadojuegos/sql/002_bg_listings.sql` para tabla `bg_listings` con RLS e índices, más política de lectura pública para `bg_profiles`
- Tipos de publicaciones en `types/mercadojuegos/index.ts`, etiquetas en `lib/mercadojuegos/constants/index.ts` y servicio de lectura `lib/mercadojuegos/listings.ts`
- Componentes `ListingForm`, `ListingCard` (con vista previa de juegos buscados a cambio) y `ListingOwnerControls` en `components/mercadojuegos/listings/`
- Vistas conectadas para catálogo (`/listings`), alta (`/listings/new`), detalle (`/listings/[id]`) y edición (`/listings/[id]/edit`)
- Sección "Mis publicaciones" (`MyListingsSection`) en `/profile` con historial completo por usuario

## [0.2.0-mvp-sprint1] - 2026-11-28

### Added
- Flujo completo y verificado de Sprint 1: registro, inicio/cierre de sesión, creación idempotente y edición de perfil en `bg_profiles`, y protección de rutas privadas (`profile`, `wishlist`, `listings/new`)
- Script SQL `docs/mercadojuegos/sql/001_bg_profiles.sql` y tabla `bg_profiles` con políticas RLS en Supabase
- Helpers de validación de sesión y protección de rutas (`getCurrentUser`, `requireAuthUser`, `redirectIfAuthenticated`, `sanitizeMercadoJuegosRedirect`) en `lib/mercadojuegos/auth.ts`
- Servicio de perfil de usuario (`ensureUserProfile`, `getUserProfile`, `updateUserProfile`) en `lib/mercadojuegos/profiles.ts`
- Componentes de autenticación (`LoginForm`, `RegisterForm`, `LogoutButton`) y edición de perfil (`ProfileForm`)

### Changed
- `components/mercadojuegos/layout/AppHeader.tsx` actualizado para mostrar estado de sesión real, botón de cierre de sesión y enlace raíz corregido a `/apps/tools/mercadojuegos`
- `export const dynamic = "force-dynamic"` en `app/apps/tools/mercadojuegos/layout.tsx`

### Fixed
- Rutas de navegación en `lib/mercadojuegos/constants.ts` corregidas al prefijo canónico `/apps/tools/mercadojuegos`

## [0.1.0-mvp-sprint0] - 2026-11-28

### Added
- Documentación inicial del proyecto MercadoJuegos (PRD base, arquitectura, esquema inicial de datos, reglas de UI, backlog y prompts de trabajo)
- Estructura inicial de la app en `app/apps/tools/mercadojuegos`, layout base, página principal y páginas placeholder
- Componentes base `AppHeader`, `MercadoJuegosShell` y `SectionPlaceholder`
- Clientes base de Supabase (`client.ts` y `server.ts`) en `lib/mercadojuegos/supabase/`