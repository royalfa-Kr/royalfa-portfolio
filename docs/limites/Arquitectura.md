# Arquitectura Técnica — `limites`

## 1. Ruta de Página (Next.js App Router)
- `/app/apps/educativas/limites/page.tsx` (Coincide con `url: "/apps/educativas/limites"` en `/data/apps.ts`).

## 2. Componentes React (`/components/limites/`)
- `LimitesVisualizer.tsx`: Contenedor principal (`"use client"`) con manejo de estados de modo, ritmo, etiquetas y progreso.
- `CartesianCanvas.tsx`: Lienzo SVG responsivo con cuadrícula en tema oscuro (`base-dark` / `base-surface`), renderizado de curvas a trozos, puntos abiertos/sólidos, flechas sincronizadas y micro-etiquetas flotantes.
- `ControlDeck.tsx`: Selector de escenario, puntos objetivo, *slider* manual con freno magnético y controles de reproducción.
- `PedagogicalPanel.tsx`: Fórmulas dinámicas laterales, insignia de convergencia ("Entrada / No se suman") y módulo de *Modo Reto*.

## 3. Datos Locales (`/data/`)
- `/data/limitesPresets.ts`: Definición matemática de funciones por partes, puntos críticos y mapeo `letras` / `numeros`.
- `/data/apps.ts`: Registro de la app bajo la categoría `educativas` (`subject: "Matemáticas"`).

## 4. Convenciones Técnicas
- **Estilos:** Tailwind CSS utilizando las variables de tema del proyecto (`base-dark`, `base-surface`, `base-border`, `accent-gold`, `text-main`, `text-muted`).
- **Hidratación:** Cero etiquetas `<style>` dentro del renderizado JSX de componentes.
- **Accesibilidad Visual:** Diferenciación mediante estilos de línea (sólida, punteada, discontinua) además del contraste de color.