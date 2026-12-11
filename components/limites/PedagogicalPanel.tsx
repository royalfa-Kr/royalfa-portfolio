"use client";

import React from "react";
import { CheckCircle2, XCircle, Sparkles } from "lucide-react";
import { CriticalPoint } from "@/data/limitesPresets";
import { SideMode } from "./CartesianCanvas";

interface PedagogicalPanelProps {
  criticalPoint: CriticalPoint;
  sideMode: SideMode;
  progress: number;
  labelMode: "letters" | "numbers";
  challengeMode: boolean;
  selectedOptionId: string | null;
  onSelectChallengeOption: (optionId: string) => void;
}

export default function PedagogicalPanel({
  criticalPoint,
  sideMode,
  progress,
  labelMode,
  challengeMode,
  selectedOptionId,
  onSelectChallengeOption,
}: PedagogicalPanelProps) {
  const pointLbl =
    labelMode === "letters"
      ? criticalPoint.letterLabel
      : criticalPoint.numberLabel;

  const formatNumericLimit = (
    numVal: number | "infinity" | "-infinity" | "none"
  ) => {
    if (numVal === "none") return "No existe";
    if (numVal === "infinity") return "+∞";
    if (numVal === "-infinity") return "-∞";
    return String(numVal);
  };

  const leftText = formatNumericLimit(criticalPoint.leftLimit);
  const rightText = formatNumericLimit(criticalPoint.rightLimit);
  const bilateralText = formatNumericLimit(criticalPoint.bilateralValue);

  const leftDone =
    (sideMode === "left" || sideMode === "both") && progress >= 0.9;
  const rightDone =
    (sideMode === "right" || sideMode === "both") && progress >= 0.9;
  const bothDone = sideMode === "both" && progress >= 0.9;

  if (challengeMode) {
    const chosenOption = criticalPoint.distractorOptions.find(
      (o) => o.id === selectedOptionId
    );

    return (
      <div className="rounded-md border border-accent-gold/40 bg-base-surface p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-accent-gold flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>
              Reto: ¿Cuál es el valor de{" "}
              <span className="font-mono">
                lim (x → {pointLbl}) f(x)
              </span>
              ?
            </span>
          </h3>
          <span className="text-xs text-text-muted">
            Observa ambos lados antes de elegir
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {criticalPoint.distractorOptions.map((opt) => {
            const isSelected = selectedOptionId === opt.id;
            let btnStyle =
              "border-base-border bg-base-dark text-text-main hover:border-accent-gold";
            if (isSelected) {
              btnStyle = opt.isCorrect
                ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                : "border-rose-400 bg-rose-500/15 text-rose-300";
            }

            return (
              <button
                key={opt.id}
                onClick={() => onSelectChallengeOption(opt.id)}
                className={`p-3 rounded-sm border text-sm font-bold transition-all flex items-center justify-center gap-2 ${btnStyle}`}
              >
                <span>{opt.label}</span>
                {isSelected &&
                  (opt.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  ))}
              </button>
            );
          })}
        </div>

        {chosenOption && (
          <div
            className={`p-3 rounded-sm border text-xs leading-relaxed ${
              chosenOption.isCorrect
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : "border-rose-500/40 bg-rose-500/10 text-rose-200"
            }`}
          >
            {chosenOption.feedback}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Tarjeta Límite Izquierdo */}
        <div
          className={`p-3.5 rounded-md border transition-colors ${
            leftDone
              ? "border-[#d4af37] bg-[#d4af37]/10"
              : "border-base-border bg-base-surface"
          }`}
        >
          <div className="text-[11px] uppercase tracking-wider text-[#d4af37] font-semibold mb-1">
            1. Por la Izquierda
          </div>
          <div className="font-mono text-base text-text-main">
            lim<sub>x → {pointLbl}⁻</sub> f(x) ={" "}
            <span className="font-bold text-[#d4af37]">
              {leftDone ? leftText : "..."}
            </span>
          </div>
        </div>

        {/* Tarjeta Límite Derecho */}
        <div
          className={`p-3.5 rounded-md border transition-colors ${
            rightDone
              ? "border-sky-400 bg-sky-500/10"
              : "border-base-border bg-base-surface"
          }`}
        >
          <div className="text-[11px] uppercase tracking-wider text-sky-400 font-semibold mb-1">
            2. Por la Derecha
          </div>
          <div className="font-mono text-base text-text-main">
            lim<sub>x → {pointLbl}⁺</sub> f(x) ={" "}
            <span className="font-bold text-sky-400">
              {rightDone ? rightText : "..."}
            </span>
          </div>
        </div>

        {/* Tarjeta Límite Bilateral */}
        <div
          className={`p-3.5 rounded-md border transition-colors ${
            bothDone
              ? criticalPoint.bilateralExists
                ? "border-emerald-400 bg-emerald-500/10"
                : "border-rose-400 bg-rose-500/10"
              : "border-base-border bg-base-surface"
          }`}
        >
          <div className="text-[11px] uppercase tracking-wider text-text-muted font-semibold mb-1">
            3. Límite Total (Encuentro)
          </div>
          <div className="font-mono text-base text-text-main">
            lim<sub>x → {pointLbl}</sub> f(x) ={" "}
            <span
              className={`font-bold ${
                bothDone
                  ? criticalPoint.bilateralExists
                    ? "text-emerald-300"
                    : "text-rose-400"
                  : "text-text-muted"
              }`}
            >
              {bothDone ? bilateralText : "..."}
            </span>
          </div>
        </div>
      </div>

      {(leftDone || rightDone) && (
        <div className="p-3 rounded-md border border-base-border bg-base-surface/70 text-xs text-text-main leading-relaxed">
          <span className="text-accent-gold font-semibold">Lectura visual: </span>
          {criticalPoint.pedagogicalHint}
        </div>
      )}
    </div>
  );
}