# Arquitectura Técnica — `limites`

## 1. Ruta de Página (Next.js App Router)
- `/app/apps/educativas/matematicas/limites/page.tsx`: Server Component que exporta `metadata` SEO y monta el contenedor interactivo del cliente.

## 2. Componentes React (`/components/limites/`)
- `LimitesVisualizer.tsx`: Contenedor principal (`"use client"`) que gestiona estados de escenario, punto crítico, ritmo de animación (`requestAnimationFrame` y temporizadores), modo de etiquetas y Modo Reto.
- `CartesianCanvas.tsx`: Lienzo SVG responsivo (`viewBox="0 0 760 460"`) con cuadrícula en tema oscuro, renderizado de funciones a trozos, puntos abiertos/sólidos, flechas direccionales en dorado (`#d4af37`) y cian (`#38bdf8`), micro-etiquetas flotantes e insignia de convergencia.
- `ControlDeck.tsx`: Barra de control con selector de escenario, puntos objetivo, switches `Letras / Números` y `Modo Clase / Modo Reto`, selector de ritmo y *slider* manual.
- `PedagogicalPanel.tsx`: Tarjetas de notación matemática lateral ($\lim_{x \to a^-}$, $\lim_{x \to a^+}$, $\lim_{x \to a}$), lectura visual guiada y módulo de evaluación con retroalimentación específica por distractor.

## 3. Datos Locales (`/data/`)
- `/data/limitesPresets.ts`: Definición tipada de funciones por partes (`LimitPreset`), puntos críticos (`CriticalPoint`), mapeo dual `letras` / `numeros` y opciones de reto.
- `/data/apps.ts`: Registro de la aplicación en el catálogo general bajo `category: "educativas"` y `subject: "Matemáticas"`.

## 4. Tokens de Tema (Tailwind v4 `@theme`)
- `base-dark`: `#0f1115`
- `base-surface`: `#1a1d24`
- `base-border`: `#2d313a`
- `accent-gold`: `#d4af37`
- `accent-goldHover`: `#ebd57d`
- `text-main`: `#e2e8f0`
- `text-muted`: `#94a3b8`