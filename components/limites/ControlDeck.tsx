"use client";

import React from "react";
import { Play, RotateCcw, ArrowLeftRight, Compass, HelpCircle } from "lucide-react";
import { LimitPreset, CriticalPoint } from "@/data/limitesPresets";
import { SideMode } from "./CartesianCanvas";

export type PaceMode = "slow" | "fluid" | "simultaneous";

interface ControlDeckProps {
  presets: LimitPreset[];
  selectedPreset: LimitPreset;
  onSelectPreset: (preset: LimitPreset) => void;
  selectedPoint: CriticalPoint;
  onSelectPoint: (point: CriticalPoint) => void;
  sideMode: SideMode;
  progress: number;
  onManualSliderChange: (val: number) => void;
  onTriggerAuto: (side: "left" | "right" | "both") => void;
  onReset: () => void;
  labelMode: "letters" | "numbers";
  onToggleLabelMode: () => void;
  challengeMode: boolean;
  onToggleChallengeMode: () => void;
  paceMode: PaceMode;
  onChangePaceMode: (pace: PaceMode) => void;
  isAnimating: boolean;
}

export default function ControlDeck({
  presets,
  selectedPreset,
  onSelectPreset,
  selectedPoint,
  onSelectPoint,
  sideMode,
  progress,
  onManualSliderChange,
  onTriggerAuto,
  onReset,
  labelMode,
  onToggleLabelMode,
  challengeMode,
  onToggleChallengeMode,
  paceMode,
  onChangePaceMode,
  isAnimating,
}: ControlDeckProps) {
  const pointDisplay =
    labelMode === "letters"
      ? selectedPoint.letterLabel
      : selectedPoint.numberLabel;

  return (
    <div className="space-y-4 rounded-md border border-base-border bg-base-surface p-4">
      {/* Fila Superior: Selector de Escenario y Switches Globales */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-border pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {presets.map((p) => {
            const active = p.id === selectedPreset.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelectPreset(p)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors ${
                  active
                    ? "bg-accent-gold/15 border-accent-gold text-accent-gold"
                    : "bg-base-dark border-base-border text-text-muted hover:text-text-main"
                }`}
              >
                {p.title}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Letras / Números */}
          <button
            onClick={onToggleLabelMode}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm border border-base-border bg-base-dark text-text-main hover:border-accent-gold transition-colors"
            title="Alternar etiquetas entre letras y números"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-accent-gold" />
            <span>{labelMode === "letters" ? "Etiquetas: a, b, c" : "Etiquetas: Números"}</span>
          </button>

          {/* Toggle Explorar / Modo Reto */}
          <button
            onClick={onToggleChallengeMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm border transition-colors ${
              challengeMode
                ? "bg-accent-gold text-base-dark border-accent-gold"
                : "bg-base-dark text-text-main border-base-border hover:border-accent-gold"
            }`}
          >
            {challengeMode ? (
              <>
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Modo Reto</span>
              </>
            ) : (
              <>
                <Compass className="w-3.5 h-3.5 text-accent-gold" />
                <span>Modo Clase</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Fila Media: Selección de Punto Objetivo y Ritmo de Secuencia */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-text-muted">
            Analizar x →
          </span>
          {selectedPreset.criticalPoints.map((cp) => {
            const active = cp.id === selectedPoint.id;
            const lbl = labelMode === "letters" ? cp.letterLabel : cp.numberLabel;
            return (
              <button
                key={cp.id}
                onClick={() => onSelectPoint(cp)}
                className={`w-9 h-9 rounded-sm font-bold text-sm border transition-all ${
                  active
                    ? "bg-accent-gold text-base-dark border-accent-gold shadow-sm"
                    : "bg-base-dark text-text-main border-base-border hover:border-accent-gold/60"
                }`}
              >
                {lbl}
              </button>
            );
          })}
        </div>

        {/* Selector de Ritmo de Animación */}
        <div className="flex items-center gap-1.5 bg-base-dark p-1 rounded-sm border border-base-border">
          <span className="text-[11px] text-text-muted px-2">Ritmo:</span>
          {(
            [
              { id: "slow", label: "3 Pasos Lento" },
              { id: "fluid", label: "3 Pasos Fluido" },
              { id: "simultaneous", label: "Simultáneo" },
            ] as { id: PaceMode; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => onChangePaceMode(item.id)}
              className={`px-2.5 py-1 text-[11px] rounded-sm transition-colors ${
                paceMode === item.id
                  ? "bg-base-surface text-accent-gold font-semibold border border-accent-gold/40"
                  : "text-text-muted hover:text-text-main"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Fila Inferior: Botones Automáticos + Slider Manual con Freno */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center pt-1">
        <div className="lg:col-span-7 flex flex-wrap items-center gap-2">
          <button
            onClick={() => onTriggerAuto("left")}
            disabled={isAnimating}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-sm bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/50 hover:bg-[#d4af37]/25 disabled:opacity-50 transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Izquierda (x → {pointDisplay}⁻)</span>
          </button>

          <button
            onClick={() => onTriggerAuto("right")}
            disabled={isAnimating}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-sm bg-sky-500/15 text-sky-400 border border-sky-400/50 hover:bg-sky-500/25 disabled:opacity-50 transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Derecha (x → {pointDisplay}⁺)</span>
          </button>

          <button
            onClick={() => onTriggerAuto("both")}
            disabled={isAnimating}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-sm bg-emerald-500/15 text-emerald-300 border border-emerald-400/50 hover:bg-emerald-500/25 disabled:opacity-50 transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Comparar Ambos</span>
          </button>

          <button
            onClick={onReset}
            className="p-2 rounded-sm border border-base-border bg-base-dark text-text-muted hover:text-text-main transition-colors"
            title="Reiniciar trazo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Control Manual (Slider) */}
        <div className="lg:col-span-5 flex flex-col gap-1 bg-base-dark px-3 py-2 rounded-sm border border-base-border">
          <div className="flex justify-between text-[11px]">
            <span className="text-text-muted">Acercamiento manual:</span>
            <span className="font-mono text-accent-gold">
              {sideMode === "idle"
                ? "Elige un lado o arrastra"
                : progress >= 0.99
                ? "¡Freno antes de tocar!"
                : `${Math.round(progress * 100)}% hacia ${pointDisplay}`}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            onChange={(e) => onManualSliderChange(Number(e.target.value) / 100)}
            className="w-full accent-[#d4af37] cursor-pointer h-1.5 bg-base-surface rounded-lg"
          />
        </div>
      </div>
    </div>
  );
}