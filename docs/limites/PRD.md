# PRD — Explorador Visual de Límites (`limites`)

## Información General
- **Nombre del Producto:** Explorador Visual de Límites (`limites`)
- **Ruta Objetivo:** `/apps/educativas/matematicas/limites`
- **Público Objetivo:** Estudiantes de bachillerato y primeros semestres de universidad en asesorías 1a1 o estudio autónomo.
- **Estado:** MVP Implementado y Compilado (v1.0.0)

## Problema Pedagógico
Los alumnos suelen perder la conexión visual entre el movimiento horizontal en el eje $X$, el desplazamiento sobre la curva $f(x)$ y la proyección vertical en el eje $Y$. Además, confunden la existencia del límite con puntos sólidos aislados $f(a)$ y tienden a sumar los límites laterales ($L^- + L^+$).

## Requerimientos Implementados
1. **Mecánica de 3 Actores Sincronizados (In-Canvas):** Movimiento simultáneo o secuencial en $X$, sobre la curva $f(x)$ y en $Y$, con micro-etiquetas flotantes integradas dentro del plano cartesiano para evitar paneles largos de ayuda externa.
2. **Freno Magnético:** Detención automática a $0.06$ unidades antes del valor objetivo $a$ con aviso visual integrado (*"¡Alto! Sin tocar"*).
3. **Modo Dual:**
   - **Modo Clase:** Para explicación guiada paso a paso en asesorías 1a1.
   - **Modo Reto:** Autoevaluación interactiva que oculta los valores destino en $Y$ hasta que el alumno elige una opción y dispara la animación de comprobación.
4. **Alternancia Simbólica:** Interruptor instantáneo entre etiquetas algebraicas ($a, b, c$ y $L_1, L_2...$) y valores numéricos concretos ($-3, -2, 3$).
5. **Control de Ritmo:** Selector de velocidad (`3 Pasos Lento`, `3 Pasos Fluido`, `Simultáneo`) para la secuencia visual ($X \to f(x) \to Y$).
6. **Escenarios Curados (MVP):**
   - **Gráfica Maestra:** Tramo lineal $[-5, -2)$ y curva suave $[-2, 3)$ iniciando en el punto sólido $(-2, -2)$ debajo del eje $X$.
   - **Hueco vs. Punto Sólido Aislado:** Discontinuidad evitable en $y=4$ con punto sólido distractor en $y=1$.
   - **Asíntota Vertical y Convergencia:** Comportamiento hacia $+\infty$ y encuentro en punto de cambio de pendiente.