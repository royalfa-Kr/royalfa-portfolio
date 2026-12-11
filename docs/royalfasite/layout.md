# Sistema de Diseño y Layout — Royalfa & Clases 1a1

## 1. Paleta de Colores (Tailwind CSS v4 `@theme` en `/app/globals.css`)
- **Fondo Principal (`--color-base-dark`):** `#0f1115` — Lienzo principal de páginas y fondos de gráficos/SVG.
- **Superficies y Tarjetas (`--color-base-surface`):** `#1a1d24` — Contenedores elevados, paneles de control, tarjetas y menús desplegables.
- **Bordes y Divisores (`--color-base-border`):** `#2d313a` — Líneas sutiles de separación, contornos de inputs y bordes de tarjetas.
- **Acento Principal (`--color-accent-gold`):** `#d4af37` — Marca `Royalfa`, estados activos, títulos principales en serif y elementos destacados.
- **Acento Hover (`--color-accent-goldHover`):** `#ebd57d` — Estados `:hover` en enlaces dorados y botones principales.
- **Texto Principal (`--color-text-main`):** `#e2e8f0` — Lectura primaria, encabezados secundarios y trazos base sobre fondo oscuro.
- **Texto Secundario (`--color-text-muted`):** `#94a3b8` — Subtítulos, metadatos, etiquetas de ejes y enlaces inactivos.

### Colores Semánticos Complementarios (Para Apps Interactivas y SVG)
- **Lateral Izquierdo / Ruta A:** `#d4af37` (Dorado institucional)
- **Lateral Derecho / Ruta B:** `#38bdf8` (`sky-400` — Cian de alto contraste sobre `#0f1115`)
- **Validación Positiva / Convergencia:** `#34d399` (`emerald-400`)
- **Alerta / Discontinuidad / Asíntota:** `#f43f5e` (`rose-500`)

---

## 2. Tipografía (`@theme`)
- **Sans-Serif (`--font-sans`):** `var(--font-inter), sans-serif` — UI general, controles, botones, tablas y cuerpo de texto.
- **Serif (`--font-serif`):** `var(--font-playfair), serif` — Marca (`Royalfa`), títulos de página (`h1`) y secciones editoriales.

---

## 3. Estructura de Layout y Navegación (`Navbar.tsx`)
- **Barra de Navegación Global:**
  - Posición: `sticky top-0 z-50` con efecto translúcido (`bg-base-dark/90 backdrop-blur-sm`) y borde inferior (`border-b border-base-border`).
  - Contenedor interno: `max-w-6xl mx-auto px-6 h-16 flex items-center justify-between`.
  - Marca izquierda: `Royalfa` en `font-serif text-2xl text-accent-gold hover:text-accent-goldHover`.
  - Enlaces principales: `About` (`/about`), `Clases 1a1` (`/clases`), `Arkham Horror LCG` (`/arkham`), `Books` (`/books`), `Worlds` (`/worlds`), `Apps` (`/apps`), `Support` (`/support`).
  - Estilo de enlaces: `text-sm tracking-wider uppercase` (`text-accent-gold` cuando `pathname === link.href`, `text-text-muted hover:text-text-main` en reposo).
  - CTA Externo: Botón `Invítame un café` hacia `https://ko-fi.com/royalfa` (`bg-accent-gold/10 text-accent-gold border border-accent-gold/30 rounded-sm hover:bg-accent-gold hover:text-base-dark`).
  - Menú Móvil (`md:hidden`): Desplegable vertical con fondo `bg-base-surface border-b border-base-border`.

---

## 4. Patrón Estándar para Nuevas Apps (`/app/apps/...`)
- **Contenedor de Página (`page.tsx` - Server Component):**
  - Fondo y altura mínima: `min-h-screen bg-base-dark text-text-main py-8 px-4 sm:px-6`
  - Ancho máximo de contenido: `max-w-5xl mx-auto space-y-6` (o `max-w-6xl` si requiere paneles anchos).
  - Encabezado estándar: Enlace superior de retorno (`← Volver al Hub de Apps` hacia `/apps`), título en `font-serif text-2xl sm:text-3xl text-accent-gold` y subtítulo descriptivo en `text-text-muted`.
- **Reglas de Implementación:**
  1. Mantener `page.tsx` como *Server Component* para exportar `metadata` SEO; aislar la interactividad (`"use client"`) en `/components/<nombre_app>/`.
  2. Evitar etiquetas `<style>` dentro de componentes JSX para prevenir errores de hidratación en Next.js.
  3. Diferenciar elementos visuales mediante patrones de línea (sólida, punteada, discontinua) además del contraste de color.