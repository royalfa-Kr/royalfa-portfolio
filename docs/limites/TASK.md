# Plan de Tareas (Backlog & Sprints) — `limites`

## Sprint 0 a 3: MVP Completado
- [x] Estructura de carpetas sin guiones, presets iniciales y compilación `npm run build` en verde.
- [x] Motor SVG con 4 actores sincronizados ($X$, $f(x)$, proyección a $Y$, y flecha vertical sobre el eje $Y$ 1s después).
- [x] Velocidades diferenciadas (`3 Pasos Lento`, `3 Pasos Fluido`, `Simultáneo` pausado a 3.2s) y etiquetas sin empalme.
- [x] Limpieza de Escena 3 eliminando el corte artificial en $x = 0$.

## Backlog (v1.1 / v2.0 — Mejoras Futuras)
- [ ] **Escenario de Límites Infinitos (sin círculos blancos):**
  - Caso A: Asíntota donde ambos lados suben a $+\infty$ (flechas abiertas apuntando hacia arriba sin tope blanco, resultado $=\ +\infty$).
  - Caso B: Función racional tipo $f(x) = \frac{1}{x}$ donde por izquierda va a $-\infty$ y por derecha a $+\infty$ (resultado $=$ No existe).
- [ ] **Editor Libre de Funciones:** Permitir que el profesor ingrese expresiones personalizadas en tiempo real.