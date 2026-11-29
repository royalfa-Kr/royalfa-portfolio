# State of Project - MercadoJuegos

## 1. Estado general
Proyecto en desarrollo del MVP (**Sprint 4 completado y verificado**) para una app web de compra, venta e intercambio de juegos de mesa.

## 2. Ruta del proyecto dentro del repo
- app/apps/tools/mercadojuegos
- components/mercadojuegos
- lib/mercadojuegos
- types/mercadojuegos
- docs/mercadojuegos

## 3. Stack aprobado
- Next.js
- Supabase
- Vercel
- GitHub

## 4. Objetivo actual
Iniciar Sprint 5: implementar Wishlist (lista de juegos buscados por usuario) y cruce básico de coincidencias con el catálogo activo.

## 5. Alcance aprobado del MVP
- autenticación
- perfil básico
- publicaciones CRUD básicas
- búsqueda y filtros iniciales
- wishlist
- mensajería interna básica
- estados de disponibilidad
- reportes básicos

## 6. Funcionalidades implementadas
- [x] documentación base del proyecto
- [x] estructura base de carpetas de MercadoJuegos
- [x] layout base de la app
- [x] home de MercadoJuegos
- [x] placeholders de rutas principales
- [x] componentes base AppHeader, MercadoJuegosShell y SectionPlaceholder
- [x] constantes base del dominio (con rutas `/apps/tools/mercadojuegos` y catálogo de alcaldías CDMX)
- [x] utilidades base
- [x] tipos base del dominio (incluyendo `BgProfile` y `UpdateBgProfileInput`)
- [x] tabla `bg_profiles` con trigger de `updated_at` y políticas RLS en Supabase (`docs/mercadojuegos/sql/001_bg_profiles.sql`)
- [x] clientes base de Supabase (navegador y servidor) en `lib/mercadojuegos/supabase/`
- [x] helpers de autenticación y protección de rutas en `lib/mercadojuegos/auth.ts`
- [x] servicio de perfil idempotente (`ensureUserProfile`, `getUserProfile`, `updateUserProfile`) en `lib/mercadojuegos/profiles.ts`
- [x] formularios cliente de autenticación (`LoginForm`, `RegisterForm`) y cierre de sesión (`LogoutButton`) en `components/mercadojuegos/auth/`
- [x] formulario cliente de edición de perfil (`ProfileForm`) en `components/mercadojuegos/profile/`
- [x] `AppHeader` conectado a sesión real en servidor con rutas canónicas `/apps/tools/mercadojuegos`
- [x] pruebas manuales completas de Sprint 1 verificadas (bloqueo de rutas sin sesión, registro con creación automática de perfil en `bg_profiles`, edición persistente, redirección si ya existe sesión, logout y login)
- [x] vista previa de "Busca a cambio" en tarjetas del catálogo (`ListingCard`) y sección "Mis publicaciones" en `/profile` (`MyListingsSection`) con historial completo del usuario
- [x] pruebas manuales completas de Sprint 2 verificadas (creación, edición, cambio de estado, filtrado de vendidas/pausadas en catálogo público, historial en perfil y vista de visitante sin sesión)
- [x] búsqueda por texto (título, edición y juegos buscados a cambio) y filtros combinables en catálogo (`ListingsFilterBar` + `getPublicListings` sincronizados con URL `searchParams`)
- [x] pruebas manuales combinadas de Sprint 3 verificadas en local
- [x] contacto directo opcional por WhatsApp (`003_bg_profiles_whatsapp.sql`, validación y normalización a 10 dígitos en `ProfileForm.tsx`, enlace `wa.me` con mensaje prellenado en `/listings/[id]` visible únicamente para usuarios autenticados)
- [x] pruebas manuales completas de Sprint 4 verificadas (perfil, normalización telefónica, avisos de estado, enlace WhatsApp entre usuarios autenticados y privacidad sin sesión)

## 7. Funcionalidades pendientes
- definir esquema SQL restante de publicaciones, wishlist, mensajería y reportes
- implementar CRUD de publicaciones
- implementar búsqueda y filtros iniciales
- implementar wishlist
- implementar mensajería
- implementar reportes
- agregar validaciones
- agregar estados de carga y error más robustos
- reactivar confirmación de email con Route Handler `/auth/callback` antes de despliegue a producción

## 8. Decisiones aprobadas
- nombre técnico del proyecto: mercadojuegos
- ruta principal: app/apps/tools/mercadojuegos
- documentación del proyecto: docs/mercadojuegos
- enfoque inicial: web app responsive
- mercado inicial: CDMX
- stack: Next.js + Supabase + Vercel
- no integrar pagos en MVP
- no rediseñar globalmente el sitio principal
- la app debe convivir con el portfolio existente sin romper otras secciones
- enums y tipos internos del dominio se manejan en inglés
- contenido visible al usuario puede mantenerse en español durante la fase inicial
- estrategia de perfil: asegurar creación automática al primer acceso si no existe
- rutas protegidas en Sprint 1: `profile`, `wishlist` y `listings/new`

## 9. Restricciones
- no modificar otras apps o rutas sin autorización
- no tocar estilos globales sin autorización
- no cambiar componentes aprobados sin autorización
- no cambiar stack sin autorización
- no separar esta app en otro repo sin autorización
- hacer cambios pequeños e incrementales

## 10. Riesgos abiertos
- pérdida de contexto en sesiones de IA
- diferencias entre documentación y código real
- refactors no solicitados
- crecimiento desordenado si no se modulariza bien
- posible necesidad futura de suavizar integración visual con el layout global del sitio

## 11. Última actualización
- Fecha: 2026-11-29
- Responsable: Equipo MercadoJuegos
- Resumen: Cierre formal de Sprint 4 tras implementar y verificar el contacto directo por WhatsApp en perfiles y fichas de publicación.