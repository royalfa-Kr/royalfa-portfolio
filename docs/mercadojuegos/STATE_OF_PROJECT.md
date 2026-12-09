# State of Project - MercadoJuegos

## 1. Estado general
Proyecto en desarrollo del MVP (**Sprint 5 completado y verificado**) para una app web de compra, venta e intercambio de juegos de mesa en CDMX.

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
Preparar el cierre de pruebas piloto y despliegue final a producción (verificación de confirmación de email en `/auth/callback` y mejoras de búsqueda difusa en catálogo).

## 5. Alcance aprobado del MVP
- autenticación
- perfil básico
- publicaciones CRUD básicas
- búsqueda y filtros iniciales
- contacto directo por WhatsApp
- wishlist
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
- [x] wishlist personal completa (`004_bg_wishlist.sql` con RLS, `lib/mercadojuegos/wishlist.ts`, alta, edición inline, pausar/reactivar y eliminación en `/wishlist`)
- [x] motor de cruce automático de wishlist contra publicaciones activas del catálogo (normalización de acentos/mayúsculas, validación de modalidad y presupuesto máximo MXN)
- [x] radar comunitario de demanda en `/wishlist` con priorización de juegos ya publicados por el vendedor, filtro *"Solo lo que tengo publicado"*, paginación visual y enlace directo *"Ofrecer por WhatsApp"*

## 7. Funcionalidades pendientes
- blindajes de consumo y ancho de banda (`.limit()` en `getPublicListings` y auditoría de restricciones `CHECK`)
- búsqueda difusa y tolerante a errores en catálogo (`pg_trgm` y `unaccent` en Supabase)
- implementar reportes básicos
- agregar validaciones faltantes y estados de carga/error más robustos
- reactivar confirmación de email con Route Handler `/auth/callback` antes de despliegue a producción

## 8. Decisiones aprobadas
- nombre técnico del proyecto: mercadojuegos
- ruta principal: app/apps/tools/mercadojuegos
- documentación del proyecto: docs/mercadojuegos
- enfoque inicial: web app responsive
- mercado inicial: CDMX
- stack: Next.js + Supabase + Vercel
- no integrar pagos en MVP
- estrategia freemium: la app se lanza completamente abierta en el MVP (sin bloqueos ni límites duros) para priorizar adopción; a futuro, funciones como la Wishlist podrán usarse como palanca de suscripción (ej. límite de 3 elementos activos en plan gratuito vs. ilimitados/alertas en plan Pro)
- mensajería interna diferida a V2 (el contacto en el MVP queda resuelto con WhatsApp directo)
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

## 11. Desiciones técnicas clave
- **Eficiencia de requests y control de ancho de banda (Zero-bloat architecture):**
  - Toda funcionalidad nueva debe evitar la subida de imágenes pesadas a storage, el *polling* constante o websockets innecesarios.
  - Todas las consultas públicas deben estar acotadas con límites explícitos (`.limit()`) e índices en Supabase, y toda entrada de texto debe contar con validación de longitud máxima (`CHECK` en SQL) para garantizar escalabilidad gratuita y sin cargos sorpresa en Vercel y Supabase.

## 12. Última actualización
- Fecha: 2026-11-30
- Responsable: Equipo MercadoJuegos
- Resumen: Cierre formal de Sprint 5 tras implementar y verificar la Wishlist personal con edición inline, el cruce automático de coincidencias contra el catálogo activo y el radar comunitario con contacto directo por WhatsApp.