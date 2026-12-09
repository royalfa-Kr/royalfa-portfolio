# Plan de Tareas (Backlog & Sprints) — `limites`

## Sprint 0: Preparación y Cimientos (Pre-Código)
- [x] Crear rama en Git (`feat/limites`) y hacer commit inicial de documentación.
- [x] Crear estructura de carpetas y archivos base en `/app/apps/educativas/matematicas/limites/`, `/components/apps/limites/` y `/data/limitesPresets.ts`.
- [x] Verificar disponibilidad de `lucide-react` y tokens de color en Tailwind.
- [x] Revisar esquema de objetos en `/data/apps.ts` para el registro en el catálogo.
- [ ] Realizar *smoke test* de la ruta vacía en `localhost:3000/apps/educativas/matematicas/limites`.

## Sprint 1: Datos y Configuración
- [x] Extraer ecuaciones y coordenadas de la gráfica maestra con inicio de curva en $(-2, -2)$.
- [ ] Crear `/data/limitesPresets.ts` con la gráfica maestra y escenarios adicionales de prueba (incluyendo punto sólido distractor).
- [ ] Registrar `limites` en `/data/apps.ts`.

## Sprint 2: Motor Gráfico SVG (`CartesianCanvas.tsx`)
- [ ] Renderizar plano cartesiano oscuro (`base-dark` / `base-surface`), cuadrícula ($x \in [-6, 4]$, $y \in [-3, 6]$) y curvas con diferenciación de estilos.
- [ ] Implementar los 3 actores sincronizados ($X$, $f(x)$, $Y$) con freno magnético antes del punto objetivo y micro-etiquetas flotantes.

## Sprint 3: Controles, Pedagogía y Página
- [ ] Construir `ControlDeck.tsx` con switches `Explorar / Reto`, `Letras / Números` y selector de velocidad (`Lento / Fluido / Simultáneo`).
- [ ] Construir `PedagogicalPanel.tsx` con notación de límites laterales, veredicto de convergencia y validación del Modo Reto.
- [ ] Crear `/app/apps/educativas/matematicas/limites/page.tsx` verificando cero errores de hidratación.