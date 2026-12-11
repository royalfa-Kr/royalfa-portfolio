# Changelog — `limites`

## [v1.0.2] - 2026-12-11
### Changed
- Se elimina el punto $a = 0$ de la Escena 3 para evitar la representación errónea de una asíntota mediante círculos blancos acotados, reemplazándola por una curva continua con punto de cambio de pendiente.
### Added
- Se agrega al *Backlog* (v1.1) el soporte nativo para límites infinitos con flechas abiertas (casos $+\infty/+\infty$ y $1/x$ con $+\infty/-\infty$).

## [v1.0.1] - 2026-12-11
### Fixed
- Separación vertical de etiquetas en el eje $Y$ para evitar empalmes cuando ambos laterales convergen al mismo valor.
- Sincronización secuencial real entre etapas y ajuste del modo *Simultáneo* a 3.2s.
- Incorporación de flecha vertical sobre el eje $Y$ un segundo después de la proyección punteada.
- Despliegue de valores numéricos reales en los resultados de límites incluso cuando el eje $X$ usa letras.

## [v1.0.0] - 2026-12-11
### Added
- Implementación inicial del MVP en `/app/apps/educativas/matematicas/limites/page.tsx`.