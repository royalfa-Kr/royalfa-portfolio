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
### To Do
- [ ] Definir y ejecutar script SQL de publicaciones (`bg_listings`) con políticas RLS y catálogo de estados/condiciones
- [ ] Definir tipos e interfaces de publicaciones en `types/mercadojuegos/index.ts`
- [ ] Implementar servicio de publicaciones en `lib/mercadojuegos/listings.ts`
- [ ] Implementar formulario real en `app/apps/tools/mercadojuegos/listings/new/page.tsx`
- [ ] Implementar listado público y detalle en `listings/page.tsx` y `listings/[id]/page.tsx`
- [ ] Implementar edición y cambio de estado de disponibilidad para el autor de la publicación

## Próximos sprints
- [ ] CRUD de publicaciones
- [ ] Búsqueda y filtros
- [ ] Wishlist funcional
- [ ] Mensajería básica
- [ ] Reportes básicos