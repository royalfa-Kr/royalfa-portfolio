"use client";

import React from "react";
import { LimitPreset, CriticalPoint } from "@/data/limitesPresets";

export type SideMode = "left" | "right" | "both" | "idle";
export type SequenceStage = 0 | 1 | 2 | 3 | 4;

interface CartesianCanvasProps {
  preset: LimitPreset;
  criticalPoint: CriticalPoint;
  sideMode: SideMode;
  progress: number;
  sequenceStage: SequenceStage;
  labelMode: "letters" | "numbers";
  challengeMode: boolean;
  challengeRevealed: boolean;
}

export default function CartesianCanvas({
  preset,
  criticalPoint,
  sideMode,
  progress,
  sequenceStage,
  labelMode,
  challengeMode,
  challengeRevealed,
}: CartesianCanvasProps) {
  const width = 760;
  const height = 460;
  const pad = { top: 40, right: 44, bottom: 44, left: 52 };

  const [xMin, xMax] = preset.domain;
  const [yMin, yMax] = preset.range;

  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const toPxX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const toPxY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * plotH;

  const minGap = 0.06;
  const targetX = criticalPoint.xValue;

  const findSegmentForSide = (side: "left" | "right") => {
    const probeX = side === "left" ? targetX - 0.15 : targetX + 0.15;
    return preset.segments.find(
      (seg) => probeX >= seg.xMin && probeX <= seg.xMax
    );
  };

  const leftSeg = findSegmentForSide("left");
  const rightSeg = findSegmentForSide("right");

  const computeSideTrace = (side: "left" | "right") => {
    const seg = side === "left" ? leftSeg : rightSeg;
    if (!seg) return null;

    const span = 1.6;
    const rawStart =
      side === "left"
        ? Math.max(seg.xMin, targetX - span)
        : Math.min(seg.xMax, targetX + span);
    const endX = side === "left" ? targetX - minGap : targetX + minGap;

    const startX =
      side === "left"
        ? Math.min(rawStart, endX - 0.05)
        : Math.max(rawStart, endX + 0.05);

    const currentX = startX + (endX - startX) * progress;
    const startY = Math.max(
      yMin + 0.15,
      Math.min(yMax - 0.15, seg.evaluate(startX))
    );
    const rawY = seg.evaluate(currentX);
    const clampedY = Math.max(yMin + 0.15, Math.min(yMax - 0.15, rawY));

    const steps = 32;
    const curvePoints: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = startX + (currentX - startX) * t;
      const sy = Math.max(yMin + 0.1, Math.min(yMax - 0.1, seg.evaluate(sx)));
      curvePoints.push(`${toPxX(sx).toFixed(1)},${toPxY(sy).toFixed(1)}`);
    }

    return {
      startX,
      startY,
      currentX,
      currentY: clampedY,
      rawY,
      curvePath: `M ${curvePoints.join(" L ")}`,
    };
  };

  const showLeft = sideMode === "left" || sideMode === "both";
  const showRight = sideMode === "right" || sideMode === "both";

  const leftTrace = showLeft ? computeSideTrace("left") : null;
  const rightTrace = showRight ? computeSideTrace("right") : null;

  const xTicks: number[] = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) xTicks.push(x);

  const yTicks: number[] = [];
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) yTicks.push(y);

  const axisX_Y = toPxY(0);
  const axisY_X = toPxX(0);

  const hideYNumbers = challengeMode && !challengeRevealed;

  const renderTraceActors = (
    trace: NonNullable<ReturnType<typeof computeSideTrace>>,
    side: "left" | "right"
  ) => {
    const color = side === "left" ? "#d4af37" : "#38bdf8";
    const markerId = side === "left" ? "arrow-gold" : "arrow-cyan";
    const pxStartX = toPxX(trace.startX);
    const pxCurrX = toPxX(trace.currentX);
    const pxStartY = toPxY(trace.startY);
    const pxCurrY = toPxY(trace.currentY);

    const showStep1 = sequenceStage >= 1;
    const showStep2 = sequenceStage >= 2;
    const showStep3 = sequenceStage >= 3;
    const showStep4 = sequenceStage >= 4;

    const limitVal =
      side === "left" ? criticalPoint.leftLimit : criticalPoint.rightLimit;
    const targetLimitY =
      typeof limitVal === "number"
        ? toPxY(limitVal)
        : limitVal === "infinity"
        ? pad.top + 8
        : height - pad.bottom - 8;

    // Separación inteligente de etiquetas para que nunca se empalmen cerca del eje X:
    // "3. y -> ..." se coloca pegada al lado opuesto del eje Y (a la izquierda de axisY_X si la curva está a la derecha, o viceversa)
    const isCurveRightOfYAxis = pxCurrX >= axisY_X;
    const yLabelBoxX = isCurveRightOfYAxis ? axisY_X - 48 : axisY_X + 48;
    const yLabelBoxY = pxCurrY + (side === "left" ? 13 : -13);

    return (
      <g key={side}>
        {/* ACTOR 1: Movimiento sobre Eje X */}
        {showStep1 && (
          <g>
            <line
              x1={pxStartX}
              y1={axisX_Y}
              x2={pxCurrX}
              y2={axisX_Y}
              stroke={color}
              strokeWidth={4}
              markerEnd={`url(#${markerId})`}
            />
            <circle cx={pxCurrX} cy={axisX_Y} r={4.5} fill={color} />
            {progress > 0.12 && (
              <g
                transform={`translate(${
                  pxCurrX + (side === "left" ? -18 : 18)
                }, ${axisX_Y + (side === "left" ? 28 : -20)})`}
              >
                <rect
                  x={-52}
                  y={-10}
                  width={104}
                  height={18}
                  rx={4}
                  fill="#1a1d24"
                  stroke={color}
                  strokeWidth={1}
                />
                <text
                  textAnchor="middle"
                  dy={2}
                  fill={color}
                  fontSize="10"
                  fontWeight="600"
                >
                  {progress >= 0.98
                    ? "¡Alto! Sin tocar"
                    : side === "left"
                    ? "1. x por izquierda →"
                    : "1. ← x por derecha"}
                </text>
              </g>
            )}
          </g>
        )}

        {/* Línea guía vertical tenue desde X hasta f(x) */}
        {showStep2 && (
          <line
            x1={pxCurrX}
            y1={axisX_Y}
            x2={pxCurrX}
            y2={pxCurrY}
            stroke={color}
            strokeWidth={1.2}
            strokeDasharray="3 3"
            opacity={0.55}
          />
        )}

        {/* ACTOR 2: Recorrido iluminado sobre la curva f(x) */}
        {showStep2 && (
          <g>
            <path
              d={trace.curvePath}
              fill="none"
              stroke={color}
              strokeWidth={4.5}
              strokeLinecap="round"
              markerEnd={`url(#${markerId})`}
            />
            {progress > 0.25 && (
              <g
                transform={`translate(${
                  pxCurrX + (side === "left" ? -56 : 56)
                }, ${pxCurrY - 26})`}
              >
                <rect
                  x={-46}
                  y={-10}
                  width={92}
                  height={18}
                  rx={4}
                  fill="#0f1115"
                  stroke={color}
                  strokeWidth={1}
                />
                <text
                  textAnchor="middle"
                  dy={2}
                  fill="#e2e8f0"
                  fontSize="10"
                  fontWeight="600"
                >
                  2. Curva apunta
                </text>
              </g>
            )}
          </g>
        )}

        {/* ACTOR 3: Proyección punteada horizontal hacia el Eje Y */}
        {showStep3 && (
          <g>
            <line
              x1={pxCurrX}
              y1={pxCurrY}
              x2={axisY_X}
              y2={pxCurrY}
              stroke={color}
              strokeWidth={2.5}
              strokeDasharray="5 4"
            />
            <circle cx={axisY_X} cy={pxCurrY} r={4} fill={color} />
            {progress > 0.25 && (
              <g transform={`translate(${yLabelBoxX}, ${yLabelBoxY})`}>
                <rect
                  x={-38}
                  y={-10}
                  width={76}
                  height={18}
                  rx={4}
                  fill="#1a1d24"
                  stroke={color}
                  strokeWidth={1}
                />
                <text
                  textAnchor="middle"
                  dy={3}
                  fill={color}
                  fontSize="10"
                  fontWeight="700"
                >
                  {hideYNumbers
                    ? "3. y → ?"
                    : `3. y → ${
                        Math.abs(trace.rawY) > 15
                          ? "±∞"
                          : Number(trace.rawY.toFixed(1))
                      }`}
                </text>
              </g>
            )}
          </g>
        )}

        {/* ACTOR 4 (1 segundo después): Flecha vertical sobre el Eje Y apuntando al límite */}
        {showStep4 && !hideYNumbers && (
          <g>
            <line
              x1={axisY_X + (side === "left" ? -1.5 : 1.5)}
              y1={pxStartY}
              x2={axisY_X + (side === "left" ? -1.5 : 1.5)}
              y2={targetLimitY}
              stroke={color}
              strokeWidth={3.2}
              markerEnd={`url(#${markerId})`}
            />
            <circle
              cx={axisY_X}
              cy={targetLimitY}
              r={5.5}
              fill="none"
              stroke={color}
              strokeWidth={2}
            />
          </g>
        )}
      </g>
    );
  };

  const bilateralDisplay =
    criticalPoint.bilateralValue === "none"
      ? "No existe"
      : String(criticalPoint.bilateralValue);

  return (
    <div className="w-full rounded-md border border-base-border bg-base-dark overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto select-none block"
        role="img"
        aria-label="Plano cartesiano interactivo de límites laterales"
      >
        <defs>
          <marker
            id="arrow-gold"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#d4af37" />
          </marker>
          <marker
            id="arrow-cyan"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#38bdf8" />
          </marker>
        </defs>

        {/* Cuadrícula de fondo */}
        {xTicks.map((x) => (
          <line
            key={`gx-${x}`}
            x1={toPxX(x)}
            y1={pad.top}
            x2={toPxX(x)}
            y2={height - pad.bottom}
            stroke="#1e222b"
            strokeWidth={1}
          />
        ))}
        {yTicks.map((y) => (
          <line
            key={`gy-${y}`}
            x1={pad.left}
            y1={toPxY(y)}
            x2={width - pad.right}
            y2={toPxY(y)}
            stroke="#1e222b"
            strokeWidth={1}
          />
        ))}

        {/* Asíntotas verticales */}
        {preset.asymptotesX?.map((ax) => (
          <line
            key={`asym-${ax}`}
            x1={toPxX(ax)}
            y1={pad.top}
            x2={toPxX(ax)}
            y2={height - pad.bottom}
            stroke="#f43f5e"
            strokeWidth={1.5}
            strokeDasharray="6 6"
            opacity={0.7}
          />
        ))}

        {/* Línea vertical guía del punto objetivo activo */}
        <line
          x1={toPxX(targetX)}
          y1={pad.top}
          x2={toPxX(targetX)}
          y2={height - pad.bottom}
          stroke="#d4af37"
          strokeWidth={1}
          strokeDasharray="2 4"
          opacity={0.35}
        />

        {/* Ejes Cartesianos */}
        <line
          x1={pad.left}
          y1={axisX_Y}
          x2={width - pad.right}
          y2={axisX_Y}
          stroke="#64748b"
          strokeWidth={1.8}
        />
        <line
          x1={axisY_X}
          y1={pad.top}
          x2={axisY_X}
          y2={height - pad.bottom}
          stroke="#64748b"
          strokeWidth={1.8}
        />

        {/* Etiquetas Ejes X y Y */}
        <text
          x={width - pad.right + 12}
          y={axisX_Y + 4}
          fill="#94a3b8"
          fontSize="13"
          fontWeight="700"
        >
          X
        </text>
        <text
          x={axisY_X - 4}
          y={pad.top - 12}
          fill="#94a3b8"
          fontSize="13"
          fontWeight="700"
        >
          Y
        </text>

        {/* Marcas numéricas / letras en Eje X (incluyendo x = 0 si tiene punto crítico) */}
        {xTicks.map((x) => {
          const cp = preset.criticalPoints.find((p) => p.xValue === x);
          if (x === 0 && !cp) return null;

          const isSelected = cp?.id === criticalPoint.id;
          const displayLabel = cp
            ? labelMode === "letters"
              ? cp.letterLabel
              : cp.numberLabel
            : labelMode === "letters"
            ? ""
            : String(x);

          return (
            <g key={`tx-${x}`}>
              {x !== 0 && (
                <line
                  x1={toPxX(x)}
                  y1={axisX_Y - 4}
                  x2={toPxX(x)}
                  y2={axisX_Y + 4}
                  stroke={isSelected ? "#d4af37" : "#64748b"}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                />
              )}
              {displayLabel && (
                <text
                  x={x === 0 ? toPxX(x) + 12 : toPxX(x)}
                  y={axisX_Y + 18}
                  textAnchor="middle"
                  fill={isSelected ? "#d4af37" : "#94a3b8"}
                  fontSize={isSelected ? "13" : "11"}
                  fontWeight={isSelected ? "700" : "500"}
                >
                  {displayLabel}
                </text>
              )}
            </g>
          );
        })}

        {/* Marcas numéricas en Eje Y */}
        {yTicks.map((y) => {
          if (y === 0) return null;
          return (
            <g key={`ty-${y}`}>
              <line
                x1={axisY_X - 4}
                y1={toPxY(y)}
                x2={axisY_X + 4}
                y2={toPxY(y)}
                stroke="#64748b"
                strokeWidth={1.5}
              />
              <text
                x={axisY_X - 10}
                y={toPxY(y) + 4}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="11"
              >
                {hideYNumbers ? "?" : y}
              </text>
            </g>
          );
        })}

        {/* Curvas base de la función f(x) */}
        {preset.segments.map((seg) => {
          const samples = 80;
          const pts: string[] = [];
          for (let i = 0; i <= samples; i++) {
            const sx = seg.xMin + ((seg.xMax - seg.xMin) * i) / samples;
            const sy = seg.evaluate(sx);
            if (sy >= yMin - 0.5 && sy <= yMax + 0.5) {
              pts.push(`${toPxX(sx).toFixed(1)},${toPxY(sy).toFixed(1)}`);
            }
          }

          const startY = seg.evaluate(seg.xMin);
          const endY = seg.evaluate(seg.xMax);
          const midX = (seg.xMin + seg.xMax) / 2;
          const midY = seg.evaluate(midX);

          return (
            <g key={seg.id}>
              <path
                d={`M ${pts.join(" L ")}`}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={2.8}
                strokeLinecap="round"
              />
              {seg.label && (
                <text
                  x={toPxX(midX) - 14}
                  y={toPxY(midY) - 10}
                  fill="#e2e8f0"
                  fontSize="14"
                  fontStyle="italic"
                  fontWeight="700"
                >
                  {seg.label}
                </text>
              )}
              {startY >= yMin && startY <= yMax && (
                <circle
                  cx={toPxX(seg.xMin)}
                  cy={toPxY(startY)}
                  r={5.5}
                  fill={seg.leftClosed ? "#e2e8f0" : "#0f1115"}
                  stroke="#e2e8f0"
                  strokeWidth={2.5}
                />
              )}
              {endY >= yMin && endY <= yMax && (
                <circle
                  cx={toPxX(seg.xMax)}
                  cy={toPxY(endY)}
                  r={5.5}
                  fill={seg.rightClosed ? "#e2e8f0" : "#0f1115"}
                  stroke="#e2e8f0"
                  strokeWidth={2.5}
                />
              )}
            </g>
          );
        })}

        {/* Puntos aislados */}
        {preset.isolatedPoints?.map((pt, idx) => (
          <circle
            key={`iso-${idx}`}
            cx={toPxX(pt.x)}
            cy={toPxY(pt.y)}
            r={5.5}
            fill={pt.closed ? "#e2e8f0" : "#0f1115"}
            stroke="#e2e8f0"
            strokeWidth={2.5}
          />
        ))}

        {/* Renderizado de los 4 actores animados */}
        {leftTrace && renderTraceActors(leftTrace, "left")}
        {rightTrace && renderTraceActors(rightTrace, "right")}

        {/* Aviso in-canvas cuando no hay función de un lado */}
        {sideMode !== "idle" &&
          ((showLeft && !leftTrace) || (showRight && !rightTrace)) && (
            <g transform={`translate(${width / 2}, 26)`}>
              <rect
                x={-215}
                y={-15}
                width={430}
                height={24}
                rx={4}
                fill="#2a1218"
                stroke="#f43f5e"
                strokeWidth={1.2}
              />
              <text
                textAnchor="middle"
                dy={1}
                fill="#fda4af"
                fontSize="11.5"
                fontWeight="600"
              >
                No me puedo mover por{" "}
                {!leftTrace ? "la izquierda" : "la derecha"} porque aquí no hay
                función
              </text>
            </g>
          )}

        {/* Insignia de Convergencia con el valor numérico real del límite */}
        {sideMode === "both" &&
          progress >= 0.95 &&
          sequenceStage >= 4 &&
          !hideYNumbers && (
            <g transform={`translate(${width / 2}, 26)`}>
              <rect
                x={-230}
                y={-15}
                width={460}
                height={24}
                rx={4}
                fill={criticalPoint.bilateralExists ? "#0f2922" : "#2a1218"}
                stroke={criticalPoint.bilateralExists ? "#34d399" : "#f43f5e"}
                strokeWidth={1.2}
              />
              <text
                textAnchor="middle"
                dy={1}
                fill={criticalPoint.bilateralExists ? "#6ee7b7" : "#fda4af"}
                fontSize="11.5"
                fontWeight="600"
              >
                {criticalPoint.bilateralExists
                  ? `¡Mismo destino por ambos lados! No se suman: lim = ${bilateralDisplay}`
                  : "Los caminos llegan a alturas distintas (o falta un lado) → Límite NO existe"}
              </text>
            </g>
          )}
      </svg>
    </div>
  );
}