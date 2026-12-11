"use client";

import React, { useState, useEffect, useRef } from "react";
import { LIMIT_PRESETS, LimitPreset, CriticalPoint } from "@/data/limitesPresets";
import CartesianCanvas, { SideMode, SequenceStage } from "./CartesianCanvas";
import ControlDeck, { PaceMode } from "./ControlDeck";
import PedagogicalPanel from "./PedagogicalPanel";

export default function LimitesVisualizer() {
  const [selectedPreset, setSelectedPreset] = useState<LimitPreset>(LIMIT_PRESETS[0]);
  const [selectedPoint, setSelectedPoint] = useState<CriticalPoint>(
    LIMIT_PRESETS[0].criticalPoints[0]
  );
  const [sideMode, setSideMode] = useState<SideMode>("idle");
  const [progress, setProgress] = useState<number>(0);
  const [sequenceStage, setSequenceStage] = useState<SequenceStage>(4);
  const [labelMode, setLabelMode] = useState<"letters" | "numbers">("letters");
  const [challengeMode, setChallengeMode] = useState<boolean>(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [paceMode, setPaceMode] = useState<PaceMode>("fluid");
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  const timersRef = useRef<NodeJS.Timeout[]>([]);
  const rafRef = useRef<number | null>(null);

  const clearAllAnimations = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsAnimating(false);
  };

  useEffect(() => {
    return () => clearAllAnimations();
  }, []);

  const handleSelectPreset = (preset: LimitPreset) => {
    clearAllAnimations();
    setSelectedPreset(preset);
    setSelectedPoint(preset.criticalPoints[0]);
    setSideMode("idle");
    setProgress(0);
    setSelectedOptionId(null);
  };

  const handleSelectPoint = (point: CriticalPoint) => {
    clearAllAnimations();
    setSelectedPoint(point);
    setSideMode("idle");
    setProgress(0);
    setSelectedOptionId(null);
  };

  const handleReset = () => {
    clearAllAnimations();
    setSideMode("idle");
    setProgress(0);
    setSequenceStage(4);
    setSelectedOptionId(null);
  };

  const animateProgress = (
    durationMs: number,
    onComplete?: () => void
  ) => {
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      // Interpolación lineal suave para que la velocidad se sienta constante y pausada
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setProgress(eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        if (onComplete) onComplete();
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const handleTriggerAuto = (side: "left" | "right" | "both") => {
    clearAllAnimations();
    setSideMode(side);
    setProgress(0);
    setIsAnimating(true);

    if (paceMode === "simultaneous") {
      // Modo Simultáneo pausado (3.2s) + 1s después pinta la flecha en Y
      setSequenceStage(3);
      animateProgress(3200, () => {
        const tArrowY = setTimeout(() => {
          setSequenceStage(4);
          setIsAnimating(false);
        }, 1000);
        timersRef.current.push(tArrowY);
      });
      return;
    }

    // Secuencia verdadera paso a paso:
    // Paso 1: Avanza en X -> Paso 2: Recorre f(x) -> Paso 3: Proyecta a Y -> Paso 4 (1s después): Flecha en Y
    const stageDuration = paceMode === "slow" ? 1600 : 850;

    // Etapa 1: Solo Eje X
    setSequenceStage(1);
    animateProgress(stageDuration, () => {
      // Etapa 2: Reinicia recorrido y sube/baja por la curva f(x)
      setSequenceStage(2);
      setProgress(0);
      animateProgress(stageDuration, () => {
        // Etapa 3: Reinicia recorrido y proyecta línea punteada a Y
        setSequenceStage(3);
        setProgress(0);
        animateProgress(stageDuration, () => {
          // Etapa 4: 1 segundo después pinta la flecha vertical sobre el eje Y
          const tArrowY = setTimeout(() => {
            setSequenceStage(4);
            setIsAnimating(false);
          }, 1000);
          timersRef.current.push(tArrowY);
        });
      });
    });
  };

  const handleManualSliderChange = (val: number) => {
    clearAllAnimations();
    if (sideMode === "idle") {
      setSideMode("both");
    }
    setSequenceStage(val >= 0.98 ? 4 : 3);
    setProgress(val);
  };

  const handleSelectChallengeOption = (optionId: string) => {
    setSelectedOptionId(optionId);
    handleTriggerAuto("both");
  };

  return (
    <div className="space-y-4">
      <ControlDeck
        presets={LIMIT_PRESETS}
        selectedPreset={selectedPreset}
        onSelectPreset={handleSelectPreset}
        selectedPoint={selectedPoint}
        onSelectPoint={handleSelectPoint}
        sideMode={sideMode}
        progress={progress}
        onManualSliderChange={handleManualSliderChange}
        onTriggerAuto={handleTriggerAuto}
        onReset={handleReset}
        labelMode={labelMode}
        onToggleLabelMode={() =>
          setLabelMode((prev) => (prev === "letters" ? "numbers" : "letters"))
        }
        challengeMode={challengeMode}
        onToggleChallengeMode={() => {
          handleReset();
          setChallengeMode((prev) => !prev);
        }}
        paceMode={paceMode}
        onChangePaceMode={setPaceMode}
        isAnimating={isAnimating}
      />

      <CartesianCanvas
        preset={selectedPreset}
        criticalPoint={selectedPoint}
        sideMode={sideMode}
        progress={progress}
        sequenceStage={sequenceStage}
        labelMode={labelMode}
        challengeMode={challengeMode}
        challengeRevealed={selectedOptionId !== null}
      />

      <PedagogicalPanel
        criticalPoint={selectedPoint}
        sideMode={sideMode}
        progress={progress}
        labelMode={labelMode}
        challengeMode={challengeMode}
        selectedOptionId={selectedOptionId}
        onSelectChallengeOption={handleSelectChallengeOption}
      />
    </div>
  );
}