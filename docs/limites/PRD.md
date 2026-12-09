# PRD — Explorador Visual de Límites (`limites`)

## Información General
- **Nombre del Producto:** Explorador Visual de Límites (`limites`)
- **Ruta Objetivo:** `/apps/educativas/matematicas/limites`
- **Público Objetivo:** Estudiantes de bachillerato y primeros semestres de universidad en asesorías 1a1 o estudio autónomo.

## Problema Pedagógico
Los alumnos pierden la conexión visual entre el movimiento horizontal en el eje $X$, el desplazamiento sobre la curva $f(x)$ y la proyección vertical en el eje $Y$. Además, suelen confundir la existencia del límite con puntos sólidos aislados $f(a)$ y tienden a sumar los límites laterales ($L^- + L^+$).

## Requerimientos Principales
1. **Mecánica de 3 Actores Sincronizados (In-Canvas):** Movimiento simultáneo o secuencial en $X$, sobre la curva $f(x)$ y en $Y$, con micro-etiquetas flotantes integradas dentro del plano cartesiano (sin paneles largos de ayuda externa).
2. **Modo Dual:**
   - **Modo Exploración:** Para explicación guiada paso a paso en clase 1a1.
   - **Modo Reto:** Autoevaluación interactiva donde se ocultan los valores destino hasta que el alumno responde.
3. **Alternancia Simbólica:** Interruptor instantáneo entre etiquetas algebraicas ($a, b, c$) y valores numéricos concretos ($-3, -2, 3$).
4. **Control de Ritmo:** Selector de velocidad (`Lento`, `Fluido`, `Simultáneo`) para la animación secuencial en 3 pasos.
5. **Escenarios Curados (MVP):** Gráfica maestra personalizada con inicio del segundo tramo en $(-2, -2)$, más escenarios de discontinuidad evitable (con punto sólido distractor) y dominio vacío/asíntotas.