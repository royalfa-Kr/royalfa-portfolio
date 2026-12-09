# Tasks - MercadoJuegos

## Sprint 0
### Done
- [x] Crear carpeta docs/mercadojuegos
- [x] Crear archivos base de documentación
- [x] Crear app/apps/tools/mercadojuegos
- [x] Crear layout base
- [x] Crear página principal
- [x] Crear loading.tsx
- [x] Crear error.tsx
- [x] Crear placeholders de auth
- [x] Crear placeholders de listings
- [x] Crear placeholders de wishlist
- [x] Crear placeholders de messages
- [x] Crear placeholders de profile
- [x] Crear namespace components/mercadojuegos
- [x] Crear namespace lib/mercadojuegos
- [x] Crear namespace types/mercadojuegos
- [x] Verificar estructura base del proyecto

## Sprint 1 inicial
### Done
- [x] Definir flujo de autenticación del MVP y rutas protegidas
- [x] Crear tabla `bg_profiles` con políticas RLS en Supabase (`docs/mercadojuegos/sql/001_bg_profiles.sql`)
- [x] Definir tipos de perfil (`BgProfile`, `UpdateBgProfileInput`) en `types/mercadojuegos/index.ts`
- [x] Corregir rutas base a `/apps/tools/mercadojuegos` y agregar catálogo de alcaldías CDMX en `lib/mercadojuegos/constants.ts`
- [x] Configurar clientes base de Supabase (navegador y servidor) en `lib/mercadojuegos/supabase/`
- [x] Implementar helpers de sesión y estrategia de perfil al primer acceso (`lib/mercadojuegos/auth.ts` y `lib/mercadojuegos/profiles.ts`)
- [x] Actualizar `AppHeader` con estado de sesión y logout (`LogoutButton`)
- [x] Crear componentes de UI para login, registro y perfil (`LoginForm`, `RegisterForm`, `ProfileForm`)
- [x] Documentar pruebas manuales de auth y perfil
- [x] Actualizar STATE_OF_PROJECT y CHANGELOG al cerrar Sprint 1 inicial

## Sprint 2 (Publicaciones - CRUD inicial)
### Done
- [x] Implementar vista previa de intercambio en `ListingCard` y sección "Mis publicaciones" (`MyListingsSection`) en `/profile`
- [x] Ejecutar y documentar pruebas manuales del CRUD de publicaciones (incluyendo prueba en incógnito sin sesión)
- [x] Actualizar STATE_OF_PROJECT y CHANGELOG al cerrar Sprint 2
- [x] Definir y ejecutar script SQL de publicaciones (`bg_listings`) con políticas RLS y catálogo de estados/condiciones
- [x] Definir tipos e interfaces de publicaciones en `types/mercadojuegos/index.ts`
- [x] Implementar servicio de publicaciones en `lib/mercadojuegos/listings.ts`
- [x] Implementar formulario real en `app/apps/tools/mercadojuegos/listings/new/page.tsx`
- [x] Implementar listado público y detalle en `listings/page.tsx` y `listings/[id]/page.tsx`
- [x] Implementar edición y cambio de estado de disponibilidad para el autor de la publicación

## Sprint 3 (Búsqueda y filtros en catálogo)
### Done
- [x] Extender `getPublicListings` en `lib/mercadojuegos/listings.ts` con soporte de filtros opcionales (texto, operación, precio máximo MXN, alcaldía y condición)
- [x] Crear componente de barra de filtros `components/mercadojuegos/listings/ListingsFilterBar.tsx` sincronizado con URL searchParams
- [x] Integrar barra de filtros y contador de resultados en `app/apps/tools/mercadojuegos/listings/page.tsx`
- [x] Probar combinaciones de búsqueda y actualizar documentación al cierre de Sprint 3

## Sprint 4 (Contacto directo por WhatsApp)
### Done
- [x] Crear y ejecutar script SQL `docs/mercadojuegos/sql/003_bg_profiles_whatsapp.sql` para `whatsapp_phone` en `bg_profiles`
- [x] Actualizar tipos en `types/mercadojuegos/index.ts`, servicios `profiles.ts` y `listings.ts`, y formulario `ProfileForm.tsx` con normalización a 10 dígitos
- [x] Integrar botón de WhatsApp con mensaje prellenado en `/listings/[id]` exclusivo para usuarios con sesión iniciada
- [x] Ejecutar pruebas manuales de Sprint 4 y actualizar documentación de cierre

## Sprint 5 (Wishlist y coincidencias básicas)
### Done
- [x] Diseñar y ejecutar script SQL `docs/mercadojuegos/sql/004_bg_wishlist.sql` con RLS e índices para `bg_wishlist_items`
- [x] Crear tipos de wishlist en `types/mercadojuegos/index.ts`, constantes configurables en `lib/mercadojuegos/constants/index.ts` y servicio `lib/mercadojuegos/wishlist.ts`
- [x] Crear componentes `WishlistForm`, `WishlistManager` (con edición inline, pausar/reactivar y eliminar) y `CommunityWishlistSection` (con filtro de coincidencias propias y WhatsApp)
- [x] Conectar vista protegida `/apps/tools/mercadojuegos/wishlist` y verificar pruebas funcionales completas

## Sprint 6 (Pulido pre-lanzamiento y búsqueda avanzada)
### To Do
- [ ] Validar flujo completo de confirmación de email (`/auth/callback`) y recuperación de contraseña en producción
- [ ] Implementar búsqueda difusa y tolerante a errores en catálogo (`pg_trgm` y `unaccent` en Supabase vía RPC + normalización de números/alias)
- [ ] Revisión final de metadatos SEO, estados vacíos y pruebas integrales de extremo a extremo antes del lanzamiento comunitario en CDMX
- [ ] Aplicar blindajes de consumo y ancho de banda:
  - Agregar `.limit(60)` (o `.limit(100)`) en `getPublicListings` (`lib/mercadojuegos/listings.ts`) para acotar el tamaño máximo de respuesta del catálogo
  - Auditar que todas las tablas (`bg_profiles`, `bg_listings`, `bg_wishlist_items`) mantengan restricciones estrictas de longitud (`CHECK`) en SQL y consultas sin imágenes pesadas ni polling en segundo plano

### Backlog / Mejoras futuras
- [ ] Limitar resumen de "Mis publicaciones" en `/profile` (últimas 5-10) y crear vista paginada de historial completo con filtro por estado
- [ ] Estimador de precio sugerido al crear publicación: Fase 1 con rango de precios internos de `bg_listings` ajustado por condición física; Fase 2 con referencia de precios de tienda en México (con caché en Supabase)
- [ ] Búsqueda difusa y tolerante a errores en catálogo: activar extensiones `pg_trgm` y `unaccent` en Supabase (vía RPC) + normalización de números/alias (ej. `7 Wonders` / `Seven Wonders`, `Carcasone` / `Carcassonne`)

## Próximos sprints
- [x] CRUD de publicaciones
- [ ] Búsqueda y filtros
- [ ] Wishlist funcional
- [ ] Mensajería básica
- [ ] Reportes básicos
- [ ] Limitar resumen de "Mis publicaciones" en `/profile` (ej. últimas 5-10) y crear vista paginada de historial completo con filtro por estado (activas / cerradas / pausadas)