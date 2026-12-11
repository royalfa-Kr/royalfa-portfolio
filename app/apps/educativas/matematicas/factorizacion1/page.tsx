"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  BookOpen, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  RotateCcw, 
  Award, 
  Trophy, 
  BrainCircuit, 
  Eraser, 
  Check, 
  Info, 
  Star, 
  HelpCircle, 
  Table as TableIcon, 
  BarChart3, 
  SlidersHorizontal,
  Binary,
  Percent,
  Eye,
  Shuffle
} from 'lucide-react';

// --- CONSTANTES DE SESIÓN ---
const SESSION_LENGTH = 5;

// --- UTILIDADES ---
type ExerciseConfig = {
  fractions: boolean;
  highPowers: boolean;
};

type ExerciseStep = {
  prompt: string;
  answer: string;
  isValidation?: boolean;
};

type CubeTerms = {
  r1Sq: string;
  prodTerm: string;
  r2Sq: string;
};

type PairData = {
  n1: number;
  n2: number;
  r1: string;
  r2: string;
  s1: '+' | '-';
  s2: '+' | '-';
};

type Exercise = {
  id: string;
  expression: string;
  type: string;
  typeName: string;
  hint: string;
  solveHint: string;
  assembleHint: string;
  steps: ExerciseStep[];
  buildSchemas: string[][];
  palette: string[];
  cubeTerms?: CubeTerms;
  termC?: number;
  termB?: number;
  vMid?: string;
  pairData?: PairData;
};

type SessionHistoryItem = {
  expression: string;
  type: string;
  status: 'success';
};

type Feedback = {
  message: string;
  type: 'success' | 'error' | 'warning' | '';
};

type AppMode = 'guide' | 'practice';
type Phase = 'identify' | 'solve' | 'assemble' | 'completed';
type CubeType = 'diff_cubes' | 'suma_cubos';

declare global {
  interface Window {
    katex?: {
      render: (tex: string, element: HTMLElement, options: { throwOnError: boolean; displayMode: boolean }) => void;
    };
  }
}

const getRandomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pickRandom = <T,>(arr: T[]): T =>
  arr[(arr.length * Math.random()) | 0];
const variables = ['x', 'y', 'a', 'b', 'm', 'n'];

const gcd = (a: number, b: number): number =>
  b === 0 ? Math.abs(a) : gcd(b, a % b);

const normalizeMathString = (str: string): string => {
  if (!str) return "";
  let clean = str.trim().toLowerCase();
  clean = clean.replace(/(^|[+-])1([a-z])/g, '$1$2');
  if (clean.startsWith('1') && clean.length > 1 && /[a-z]/.test(clean[1])) {
    clean = clean.substring(1);
  }
  return clean.replace(/\s+/g, '');
};

const getFactorPairs = (n: number): [number, number][] => {
  const absN = Math.abs(n);
  const pairs: [number, number][] = [];
  for (let i = 1; i <= Math.sqrt(absN); i++) {
    if (absN % i === 0) pairs.push([i, absN / i]);
  }
  return pairs;
};

// --- COMPONENTES DE APOYO ---
const KatexResources = () => (
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css" />
);

type MathViewProps = {
  tex: string;
  className?: string;
  isLoaded: boolean;
};

const MathView = ({ tex, className = "", isLoaded }: MathViewProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (containerRef.current && window.katex) {
      try {
        window.katex.render(tex, containerRef.current, { throwOnError: false, displayMode: true });
      } catch (e) { console.error("KaTeX Error:", e); }
    }
  }, [tex, isLoaded]);
  return <div ref={containerRef} className={`math-container flex justify-center ${className}`} />;
};

// --- MOTOR DE GENERACIÓN v2.9 ---
const GENERATORS: {
  diff_squares: (config: ExerciseConfig) => Exercise;
  cubos: (config: ExerciseConfig, forcedType?: CubeType) => Exercise;
  tcp: (config: ExerciseConfig) => Exercise;
  factor_comun: (config: ExerciseConfig) => Exercise;
  trinomio_simple: (config: ExerciseConfig) => Exercise;
} = {
  diff_squares: (config: ExerciseConfig): Exercise => {
    const v = pickRandom(variables);
    const expBase = config.highPowers ? pickRandom([2, 3, 4]) : 1;
    const expTotal = expBase * 2;
    const vExpr = `${v}^{${expTotal}}`;
    const r1Var = expBase === 1 ? v : `${v}^${expBase}`;

    if (config.fractions && Math.random() > 0.4) {
      const den = pickRandom([2, 3, 4, 5]);
      const num = getRandomInt(1, 4);
      const b = getRandomInt(1, 6);
      const r2 = `${b}`;
      const r1Palette = `${num}/${den}${r1Var}`;

      return {
        id: `ds_${Date.now()}`,
        expression: `\\frac{${num * num}}{${den * den}}${vExpr} - ${b * b}`,
        type: "diff_squares",
        typeName: "Diferencia de Cuadrados",
        hint: "Resta de dos cuadrados. En fracciones, extrae la raíz del numerador y del denominador.",
        solveHint: "Extrae la raíz cuadrada de cada término (incluyendo fracciones).",
        assembleHint: "Los binomios conjugados tienen los mismos términos: uno suma (+) y otro resta (-).",
        steps: [
          { prompt: `Raíz de la fracción con ${vExpr}`, answer: r1Palette },
          { prompt: `Raíz de ${b * b}`, answer: r2 }
        ],
        buildSchemas: [
          ["(", "R0", "+", "R1", ")", "(", "R0", "-", "R1", ")"],
          ["(", "R0", "-", "R1", ")", "(", "R0", "+", "R1", ")"]
        ],
        palette: [r1Palette, r2, "+", "-"]
      };
    }

    const a = getRandomInt(1, 8);
    const b = getRandomInt(1, 10);
    const r1 = `${a === 1 ? '' : a}${r1Var}`;
    const r2 = `${b}`;
    return {
      id: `ds_${Date.now()}`,
      expression: `${a * a === 1 ? '' : a * a}${vExpr} - ${b * b}`,
      type: "diff_squares",
      typeName: "Diferencia de Cuadrados",
      hint: "Busca si son solo 2 términos cuadrados con una resta en medio.",
      solveHint: "Extrae la raíz cuadrada de cada término dividiendo los exponentes pares entre 2.",
      assembleHint: "Los binomios conjugados tienen los mismos términos: uno suma (+) y otro resta (-).",
      steps: [
        { prompt: `Raíz cuadrada de ${a * a === 1 ? '' : a * a}${vExpr}`, answer: r1 },
        { prompt: `Raíz cuadrada de ${b * b}`, answer: r2 }
      ],
      buildSchemas: [
        ["(", "R0", "+", "R1", ")", "(", "R0", "-", "R1", ")"],
        ["(", "R0", "-", "R1", ")", "(", "R0", "+", "R1", ")"]
      ],
      palette: [r1, r2, "+", "-"]
    };
  },

  cubos: (config: ExerciseConfig, forcedType?: CubeType): Exercise => {
    const isSum = forcedType ? forcedType === 'suma_cubos' : Math.random() > 0.5;
    const v = pickRandom(variables);
    const expBase = config.highPowers ? pickRandom([2, 3]) : 1;
    const expTotal = expBase * 3;
    const vExpr = `${v}^{${expTotal}}`;
    const r1Var = expBase === 1 ? v : `${v}^${expBase}`;
    const sign = isSum ? "+" : "-";
    const opSign = isSum ? "-" : "+";

    let a = getRandomInt(1, 4);
    let b = getRandomInt(1, 5);

    let expr = "";
    let r1 = "";
    let r2 = `${b}`;
    let r1Sq = "";
    let prodTerm = "";
    let r2Sq = `${b * b}`;

    if (config.fractions && Math.random() > 0.4) {
      const den = pickRandom([2, 3]);
      const denCube = den * den * den;
      expr = `\\frac{1}{${denCube}}${vExpr} ${sign} ${b * b * b}`;
      r1 = `1/${den}${r1Var}`;
      const sqVar = expBase === 1 ? `${v}^2` : `${v}^${expBase * 2}`;
      r1Sq = `1/${den * den}${sqVar}`;
      prodTerm = b % den === 0 ? `${b / den === 1 ? '' : b / den}${r1Var}` : `${b}/${den}${r1Var}`;
    } else {
      const aCube = a * a * a;
      expr = `${aCube === 1 ? '' : aCube}${vExpr} ${sign} ${b * b * b}`;
      r1 = `${a === 1 ? '' : a}${r1Var}`;
      const sqVar = expBase === 1 ? `${v}^2` : `${v}^${expBase * 2}`;
      r1Sq = `${a * a === 1 ? '' : a * a}${sqVar}`;
      const prodCoef = a * b;
      prodTerm = `${prodCoef === 1 ? '' : prodCoef}${r1Var}`;
    }

    const typeKey = isSum ? "suma_cubos" : "diff_cubes";
    const typeTitle = isSum ? "Suma de Cubos" : "Diferencia de Cubos";

    return {
      id: `cub_${Date.now()}`,
      expression: expr,
      type: typeKey,
      typeName: typeTitle,
      cubeTerms: { r1Sq, prodTerm, r2Sq },
      hint: `${typeTitle}: se factoriza en un binomio por un trinomio especial (a ${sign} b)(a² ${opSign} ab + b²).`,
      solveHint: "Extrae las raíces cúbicas de ambos términos primero.",
      assembleHint: `El binomio lleva signo (${sign}). El trinomio tiene signos alternados con (${opSign}) en el centro.`,
      steps: [
        { prompt: `Raíz cúbica del 1er término`, answer: r1 },
        { prompt: `Raíz cúbica del 2do término`, answer: r2 }
      ],
      buildSchemas: [
        ["(", "R0", sign, "R1", ")", "(", "R0^2", opSign, "prod", "+", "R1^2", ")"]
      ],
      palette: Array.from(new Set([r1, r2, "+", "-", r1Sq, prodTerm, r2Sq]))
    };
  },

  tcp: (config: ExerciseConfig): Exercise => {
    const v = pickRandom(variables);
    const expBase = config.highPowers ? 2 : 1;
    const expTotal = expBase * 2;
    const vExpr = expBase === 1 ? `${v}^2` : `${v}^{${expTotal}}`;
    const r1Var = expBase === 1 ? v : `${v}^${expBase}`;
    const a = getRandomInt(1, 4);
    const b = getRandomInt(1, 7);
    const sign = pickRandom(['+', '-']);
    const r1 = `${a === 1 ? '' : a}${r1Var}`;
    const r2 = `${b}`;
    const midExp = expBase === 1 ? v : `${v}^${expBase}`;

    return {
      id: `tcp_${Date.now()}`,
      expression: `${a * a === 1 ? '' : a * a}${vExpr} ${sign} ${2 * a * b}${midExp} + ${b * b}`,
      type: "tcp",
      typeName: "Trinomio Cuadrado Perfecto",
      hint: "Extremos cuadrados y centro = 2 veces sus raíces.",
      solveHint: "Calcula las raíces de los extremos y valida el signo central.",
      assembleHint: `El binomio hereda el signo del centro (${sign}).`,
      steps: [
        { prompt: `Raíz del primer término`, answer: r1 },
        { prompt: `Raíz del tercer término`, answer: r2 },
        { prompt: `Validación: 2 ⋅ (${r1}) ⋅ (${r2})`, answer: `${2 * a * b}${midExp}`, isValidation: true }
      ],
      buildSchemas: [["(", "R0", sign, "R1", ")", "^2"]],
      palette: [r1, r2, "+", "-"]
    };
  },

  factor_comun: (config: ExerciseConfig): Exercise => {
    const v = pickRandom(variables);
    const hasVar = Math.random() > 0.4;
    const baseF = getRandomInt(2, 9);
    const c1 = getRandomInt(2, 5);
    const c2 = getRandomInt(2, 5);

    const total1 = baseF * c1;
    const total2 = baseF * c2;
    const realMCD = gcd(total1, total2);

    const rem1 = total1 / realMCD;
    const rem2 = total2 / realMCD;

    const fVar = hasVar ? v : "";
    const commonFactor = `${realMCD}${fVar}`;
    const powShift = config.highPowers ? 2 : 1;

    const r1VarPart = powShift === 1 ? v : `${v}^${powShift}`;
    const r1 = `${rem1 === 1 ? '' : rem1}${r1VarPart}`;
    const r2 = `${rem2}`;

    const term1Exp = hasVar ? powShift + 1 : powShift;
    const term1_v = term1Exp === 1 ? v : `${v}^${term1Exp}`;
    const term2_v = hasVar ? v : "";

    return {
      id: `fc_${Date.now()}`,
      expression: `${total1}${term1_v} + ${total2}${term2_v}`,
      type: "factor_comun",
      typeName: "Factor Común",
      hint: "Busca el MCD de los números y las letras comunes con menor exponente.",
      solveHint: "Divide cada término de la expresión entre el factor común.",
      assembleHint: "El factor común queda fuera multiplicando al paréntesis.",
      steps: [
        { prompt: `¿Cuál es el factor común?`, answer: commonFactor },
        { prompt: `Divide 1er término / ${commonFactor}`, answer: r1 },
        { prompt: `Divide 2do término / ${commonFactor}`, answer: r2 }
      ],
      buildSchemas: [["R0", "(", "R1", "+", "R2", ")"]],
      palette: Array.from(new Set([commonFactor, r1, r2, "+", "-"]))
    };
  },

  trinomio_simple: (config: ExerciseConfig): Exercise => {
    const v = pickRandom(variables);
    const expBase = config.highPowers ? 2 : 1;
    const vQuad = expBase === 1 ? `${v}^2` : `${v}^{${expBase * 2}}`;
    const vMid = expBase === 1 ? v : `${v}^${expBase}`;

    let n1 = getRandomInt(-8, 8);
    let n2 = getRandomInt(-8, 8);
    if (n1 === 0) n1 = 1;
    if (n2 === 0) n2 = 1;
    // Evitar generar un TCP aquí para darle prioridad exclusiva a TCP
    if (n1 === n2) n2 = n1 > 0 ? n1 - 1 || -2 : n1 + 1 || 2;

    const b = n1 + n2;
    const c = n1 * n2;
    const r1 = `${Math.abs(n1)}`;
    const r2 = `${Math.abs(n2)}`;
    const s1 = n1 >= 0 ? '+' : '-';
    const s2 = n2 >= 0 ? '+' : '-';

    return {
      id: `ts_${Date.now()}`,
      expression: `${vQuad} ${b >= 0 ? '+' : ''}${b}${vMid} ${c >= 0 ? '+' : ''}${c}`,
      type: "trinomio_simple",
      typeName: "Trinomio x² + bx + c",
      termC: c,
      termB: b,
      vMid,
      pairData: { n1, n2, r1, r2, s1, s2 },
      hint: "Busca dos números que multiplicados den C y sumados den B.",
      solveHint: "Selecciona el par correcto de la tabla y luego escribe los números con su signo.",
      assembleHint: "Completa los dos binomios colocando la variable, los signos y los números.",
      steps: [
        { prompt: `Primer número (con signo si es negativo)`, answer: `${n1}` },
        { prompt: `Segundo número (con signo si es negativo)`, answer: `${n2}` }
      ],
      buildSchemas: [
        ["(", "V_MID", s1, "ABS_0", ")", "(", "V_MID", s2, "ABS_1", ")"],
        ["(", "V_MID", s2, "ABS_1", ")", "(", "V_MID", s1, "ABS_0", ")"]
      ],
      palette: Array.from(new Set([vMid, r1, r2, "+", "-"]))
    };
  }
};

export default function App() {
  const [appMode, setAppMode] = useState<AppMode>('guide');
  const [exerciseConfig, setExerciseConfig] = useState<ExerciseConfig>({
    fractions: false,
    highPowers: false
  });
  const [currentExercise, setCurrentExercise] = useState<Exercise | null>(null);
  const [phase, setPhase] = useState<Phase>('identify');
  const [currentStep, setCurrentStep] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<Feedback>({ message: '', type: '' });
  const [score, setScore] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);
  const [sessionHistory, setSessionHistory] = useState<SessionHistoryItem[]>([]);
  const [isSessionFinished, setIsSessionFinished] = useState(false);
  const [sessionStats, setSessionStats] = useState({ correct: 0, mistakes: 0, currentMistakes: 0 });
  const [answers, setAnswers] = useState<string[]>([]);
  const [isKatexLoaded, setIsKatexLoaded] = useState(false);
  const [slots, setSlots] = useState<(string | null)[]>([]);
  const [showManualTip, setShowManualTip] = useState(false);
  const [selectedPairIndex, setSelectedPairIndex] = useState<number | null>(null);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = "https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js";
    script.async = true;
    script.onload = () => {
      setIsKatexLoaded(true);
      startNewSession();
    };
    document.head.appendChild(script);
  }, []);

  const startNewSession = () => {
    setSessionCount(0);
    setSessionHistory([]);
    setIsSessionFinished(false);
    setScore(0);
    setSessionStats({ correct: 0, mistakes: 0, currentMistakes: 0 });
    nextExercise(true);
  };

  const nextExercise = (isFirst = false, isSkip = false) => {
    if (!isFirst && !isSkip && sessionCount >= SESSION_LENGTH - 1) {
      setIsSessionFinished(true);
      return;
    }
    if (!isFirst && !isSkip) setSessionCount(prev => prev + 1);

    const types: ('diff_squares' | 'tcp' | 'factor_comun' | 'trinomio_simple' | CubeType)[] =
      ['diff_squares', 'tcp', 'factor_comun', 'trinomio_simple', 'diff_cubes', 'suma_cubos'];
    const chosenType = pickRandom(types);

    let nextEx;
    if (chosenType === 'diff_cubes') {
      nextEx = GENERATORS.cubos(exerciseConfig, 'diff_cubes');
    } else if (chosenType === 'suma_cubos') {
      nextEx = GENERATORS.cubos(exerciseConfig, 'suma_cubos');
    } else {
      nextEx = GENERATORS[chosenType](exerciseConfig);
    }

    setCurrentExercise(nextEx);
    setPhase('identify');
    setCurrentStep(0);
    setUserInput('');
    setAnswers([]);
    setFeedback({ message: '', type: '' });
    setSlots([]);
    setShowManualTip(false);
    setSelectedPairIndex(null);
    setSessionStats(prev => ({ ...prev, currentMistakes: 0 }));
  };

  const handlePairSelection = (pair: [number, number], index: number) => {
    if (!currentExercise?.pairData) return;
    const target1 = Math.abs(currentExercise.pairData.n1);
    const target2 = Math.abs(currentExercise.pairData.n2);
    const isMatch = (pair[0] === target1 && pair[1] === target2) || (pair[0] === target2 && pair[1] === target1);
    if (isMatch) {
      setSelectedPairIndex(index);
      setFeedback({ message: `¡Exacto! Con ${pair[0]} y ${pair[1]} puedes obtener ${currentExercise.termB ?? 0}. Ahora ingrésalos con sus signos.`, type: 'success' });
    } else {
      setFeedback({ message: `Con ${pair[0]} y ${pair[1]} no es posible sumar o restar ${currentExercise.termB ?? 0}. Prueba otro par.`, type: 'error' });
      handleMistake();
    }
  };

  const revealSolution = () => {
    if (!currentExercise) return;
    if (phase === 'identify') {
      setFeedback({ message: `Solución: Es un caso de ${currentExercise.typeName}.`, type: 'success' });
      setTimeout(() => { setPhase('solve'); setFeedback({ message: '', type: '' }); }, 1000);
    } else if (phase === 'solve') {
      if (currentExercise.type === 'trinomio_simple' && appMode === 'guide' && selectedPairIndex === null) {
        if (!currentExercise.pairData) return;
        const pairs = getFactorPairs(currentExercise.termC ?? 0);
        const target1 = Math.abs(currentExercise.pairData.n1);
        const target2 = Math.abs(currentExercise.pairData.n2);
        const idx = pairs.findIndex(p => (p[0] === target1 && p[1] === target2) || (p[0] === target2 && p[1] === target1));
        setSelectedPairIndex(idx);
      }
      const step = currentExercise.steps[currentStep];
      setUserInput(step.answer);
      setFeedback({ message: `Respuesta revelada: ${step.answer}`, type: 'success' });
    } else if (phase === 'assemble') {
      const schema = currentExercise.buildSchemas[0];
      const solvedSlots = schema.map((s: string) => {
        if (s === "R0") return currentExercise.steps[0].answer;
        if (s === "R1") return currentExercise.steps[1].answer;
        if (s === "R2") return currentExercise.steps[2]?.answer || '';
        if (s === "R3") return currentExercise.steps[3]?.answer || '';
        if (s === "R0^2") return currentExercise.cubeTerms?.r1Sq || `${currentExercise.steps[0].answer}^2`;
        if (s === "R1^2") return currentExercise.cubeTerms?.r2Sq || `${currentExercise.steps[1].answer}^2`;
        if (s === "prod") return currentExercise.cubeTerms?.prodTerm || '';
        if (s === "V_MID") return currentExercise.vMid ?? '';
        if (s === "ABS_0") return `${Math.abs(Number(currentExercise.steps[0].answer))}`;
        if (s === "ABS_1") return `${Math.abs(Number(currentExercise.steps[1].answer))}`;
        return s;
      });
      setSlots(solvedSlots);
      setFeedback({ message: 'Estructura completada.', type: 'success' });
    }
  };

  const handleIdentify = (typeId: string) => {
    if (!currentExercise) return;
    if (currentExercise.type === 'tcp' && typeId === 'trinomio_simple') {
      setFeedback({
        message: '¡Ojo! Aunque tiene forma cuadrática, este trinomio tiene una estructura especial (sus extremos son cuadrados exactos y el centro es el doble producto). Revísalo como TCP.',
        type: 'warning'
      });
      return;
    }

    const isMatch = typeId === currentExercise.type || 
      (currentExercise.type.startsWith('factor_comun') && typeId === 'factor_comun') ||
      ((currentExercise.type === 'diff_cubes' || currentExercise.type === 'suma_cubos') && typeId === currentExercise.type);

    if (isMatch) {
      setFeedback({ message: `¡Correcto! Es una ${currentExercise.typeName}.`, type: 'success' });
      setSessionStats(prev => ({ ...prev, correct: prev.correct + 1, currentMistakes: 0 }));
      setTimeout(() => { setPhase('solve'); setFeedback({ message: '', type: '' }); }, 800);
    } else {
      setFeedback({ message: 'Ese tipo no corresponde a la estructura dada.', type: 'error' });
      handleMistake();
    }
  };

  const handleMistake = () => {
    setSessionStats(prev => ({ 
      ...prev, 
      mistakes: prev.mistakes + 1, 
      currentMistakes: prev.currentMistakes + 1 
    }));
  };

  const handleStepSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userInput || !currentExercise) return;
    const step = currentExercise.steps[currentStep];
    let isCorrect = normalizeMathString(userInput) === normalizeMathString(step.answer);

    // En trinomio_simple, aceptar los dos números en cualquier orden
    if (currentExercise.type === 'trinomio_simple') {
      const n1 = normalizeMathString(currentExercise.steps[0].answer);
      const n2 = normalizeMathString(currentExercise.steps[1].answer);
      const val = normalizeMathString(userInput);
      if (currentStep === 0 && (val === n1 || val === n2)) {
        isCorrect = true;
      } else if (currentStep === 1) {
        const prevAns = normalizeMathString(answers[0]);
        const remaining = prevAns === n1 ? n2 : n1;
        isCorrect = val === remaining;
      }
    }

    if (isCorrect) {
      setAnswers([...answers, userInput.trim()]);
      setFeedback({ message: '¡Muy bien!', type: 'success' });
      if (currentStep < currentExercise.steps.length - 1) {
        setTimeout(() => { 
          setCurrentStep(currentStep + 1); 
          setUserInput(''); 
          setFeedback({ message: '', type: '' }); 
          setShowManualTip(false); 
        }, 600);
      } else {
        const schema = currentExercise.buildSchemas[0];
        const initialSlots = schema.map((s: string): string | null => {
          const interactive = ["R0", "R1", "R2", "R3", "V_MID", "ABS_0", "ABS_1", "+", "-", currentExercise.palette[0]];
          if (interactive.includes(s) || (currentExercise.type.includes('cub') && ["R0^2", "R1^2", "prod"].includes(s))) return null;
          return s;
        });
        setSlots(initialSlots);
        setTimeout(() => { 
          setPhase('assemble'); 
          setFeedback({ message: '', type: '' }); 
          setShowManualTip(false); 
        }, 600);
      }
    } else {
      setFeedback({ message: 'Revisa tu cálculo e inténtalo de nuevo.', type: 'error' });
      handleMistake();
    }
  };

  const handlePieceClick = (piece: string) => {
    const firstEmpty = slots.findIndex(s => s === null);
    if (firstEmpty === -1) return;
    setSlots(prev => {
      const next = [...prev];
      next[firstEmpty] = piece;
      return next;
    });
  };

  const clearSlotByIndex = (index: number) => {
    if (slots[index] === null) return;
    const fixed = ["(", ")", "^2"];
    if (typeof slots[index] === 'string' && fixed.includes(slots[index])) return;
    setSlots(prev => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
  };

  const clearLastSlot = () => {
    const fixed = ["(", ")", "^2"];
    const lastFilledIndex = [...slots].reverse().findIndex(s => s !== null && !fixed.includes(s));
    if (lastFilledIndex === -1) return;
    const actualIndex = slots.length - 1 - lastFilledIndex;
    clearSlotByIndex(actualIndex);
  };

  const validateAssembly = () => {
    if (!currentExercise) return;
    if (slots.some(s => s === null)) {
      setFeedback({ message: "Aún hay espacios vacíos por completar.", type: 'error' });
      return;
    }
    const isAnyCorrect = currentExercise.buildSchemas.some((schema: string[]) => {
      const correctSequence = schema.map((s: string) => {
        if (s === "R0") return normalizeMathString(currentExercise.steps[0].answer);
        if (s === "R1") return normalizeMathString(currentExercise.steps[1].answer);
        if (s === "R2") return normalizeMathString(currentExercise.steps[2]?.answer || '');
        if (s === "R3") return normalizeMathString(currentExercise.steps[3]?.answer || '');
        if (s === "R0^2") return normalizeMathString(currentExercise.cubeTerms?.r1Sq || `${currentExercise.steps[0].answer}^2`);
        if (s === "R1^2") return normalizeMathString(currentExercise.cubeTerms?.r2Sq || `${currentExercise.steps[1].answer}^2`);
        if (s === "prod") return normalizeMathString(currentExercise.cubeTerms?.prodTerm || '');
        if (s === "V_MID") return normalizeMathString(currentExercise.vMid ?? '');
        if (s === "ABS_0") return `${Math.abs(Number(currentExercise.steps[0].answer))}`;
        if (s === "ABS_1") return `${Math.abs(Number(currentExercise.steps[1].answer))}`;
        return s;
      });
      const normalizedSlots = slots.map(s => normalizeMathString(s ?? ''));
      return JSON.stringify(normalizedSlots) === JSON.stringify(correctSequence);
    });

    if (isAnyCorrect) {
      setScore(s => s + 20);
      setSessionHistory(prev => [...prev, { expression: currentExercise.expression, type: currentExercise.typeName, status: 'success' }]);
      setPhase('completed');
    } else {
      setFeedback({ message: "La estructura no es correcta.", type: 'error' });
      handleMistake();
    }
  };

  const finalResultTex = useMemo(() => {
    if (phase !== 'completed' || !slots.length) return '';
    return slots.join(" ").replace(/\^2/g, "^2");
  }, [phase, slots]);

  const canShowTip = (appMode === 'guide' && sessionStats.currentMistakes >= 1) || (appMode === 'practice' && sessionStats.currentMistakes >= 3);

  if (isSessionFinished) {
    return (
      <div className="w-full text-inherit p-4 md:p-6 font-sans flex flex-col items-center justify-center animate-in fade-in duration-700">
        <KatexResources />
        <div className="max-w-2xl w-full bg-slate-900/75 backdrop-blur-md rounded-[3rem] shadow-2xl border border-amber-500/20 overflow-hidden">
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-12 text-center text-slate-950">
            <Trophy className="w-20 h-20 mx-auto mb-4 animate-bounce text-slate-950" />
            <h1 className="text-4xl font-black mb-2 tracking-tighter">¡Sesión Finalizada!</h1>
            <p className="opacity-90 font-bold tracking-wide">Resultados de tu práctica actual</p>
          </div>
          <div className="p-10">
            <div className="grid grid-cols-2 gap-4 mb-8 text-center">
              <div className="bg-emerald-950/50 p-6 rounded-3xl border border-emerald-500/30">
                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Aciertos</p>
                <p className="text-3xl font-black text-emerald-300">{sessionStats.correct}</p>
              </div>
              <div className="bg-rose-950/50 p-6 rounded-3xl border border-rose-500/30">
                <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">Errores Totales</p>
                <p className="text-3xl font-black text-rose-300">{sessionStats.mistakes}</p>
              </div>
            </div>
            <h3 className="text-sm font-black text-amber-400/80 uppercase tracking-widest mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4" /> Desglose de la Sesión
            </h3>
            <div className="space-y-3 mb-10 overflow-y-auto max-h-60 pr-2">
              {sessionHistory.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                  <div className="flex-1 text-amber-100">
                    <MathView tex={item.expression} className="text-sm !justify-start" isLoaded={isKatexLoaded} />
                    <p className="text-[10px] font-bold text-amber-400/60 mt-1 uppercase tracking-tight">{item.type}</p>
                  </div>
                  <CheckCircle2 className="text-emerald-400 w-6 h-6" />
                </div>
              ))}
            </div>
            <button onClick={startNewSession} className="w-full bg-amber-500 text-slate-950 font-black py-6 rounded-3xl shadow-xl hover:bg-amber-400 transition-all flex items-center justify-center gap-3 active:scale-95">
              Nueva Sesión <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentExercise) return null;

  return (
    <div className="w-full text-inherit p-4 md:p-6 font-sans flex flex-col items-center">
      <KatexResources />
      <nav className="w-full max-w-3xl flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="bg-amber-500 p-2 rounded-xl shadow-lg shadow-amber-500/20">
            <BrainCircuit className="text-slate-950 w-5 h-5" />
          </div>
          <h1 className="text-lg font-black text-amber-400 tracking-tight">FactorizApp <span className="text-amber-300/60 font-medium text-xs ml-1 tracking-normal italic">v2.9</span></h1>
        </div>
        <div className="flex gap-2 items-center">
          <div className="bg-slate-900/80 border border-white/10 p-1 rounded-xl flex gap-1 mr-2 shadow-inner">
            <button onClick={() => setAppMode('guide')} className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${appMode === 'guide' ? 'bg-amber-500 shadow-sm text-slate-950' : 'text-slate-400 hover:text-amber-200'}`}>GUÍA</button>
            <button onClick={() => setAppMode('practice')} className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${appMode === 'practice' ? 'bg-amber-500 shadow-sm text-slate-950' : 'text-slate-400 hover:text-amber-200'}`}>PRÁCTICA</button>
          </div>
          <div className="bg-slate-900/80 px-3 py-1.5 rounded-xl shadow-sm border border-amber-500/20 flex items-center gap-2">
            <span className="text-[10px] font-black text-amber-400 uppercase tracking-tighter">{sessionCount + 1}/{SESSION_LENGTH}</span>
          </div>
        </div>
      </nav>

      {/* Controles de Configuración ON/OFF */}
      <div className="w-full max-w-3xl mb-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900/60 backdrop-blur-sm border border-white/10 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-200/80">
          <SlidersHorizontal className="w-4 h-4 text-amber-400" />
          <span>Dificultad Personalizada:</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setExerciseConfig(prev => ({ ...prev, fractions: !prev.fractions }))}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
              exerciseConfig.fractions 
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40' 
                : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            <span>Fracciones:</span>
            <span className={`text-[10px] uppercase font-black px-1.5 py-0.5 rounded ${exerciseConfig.fractions ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-slate-400'}`}>
              {exerciseConfig.fractions ? 'ON' : 'OFF'}
            </span>
          </button>

          <button 
            onClick={() => setExerciseConfig(prev => ({ ...prev, highPowers: !prev.highPowers }))}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
              exerciseConfig.highPowers 
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40' 
                : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            <span>Exponentes Mayores:</span>
            <span className={`text-[10px] uppercase font-black px-1.5 py-0.5 rounded ${exerciseConfig.highPowers ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-slate-400'}`}>
              {exerciseConfig.highPowers ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      </div>

      <main className="w-full max-w-3xl">
        <div className="bg-slate-900/75 backdrop-blur-md rounded-[2.5rem] shadow-2xl border border-amber-500/20 overflow-hidden transition-all duration-500 relative">
          <div className="bg-black/30 px-6 md:px-8 py-3 border-b border-white/10 flex flex-wrap justify-between items-center gap-2 text-[10px] font-bold text-slate-400 tracking-widest uppercase">
            <div className="flex items-center gap-2">
               <div className={`w-1.5 h-1.5 rounded-full ${phase === 'completed' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
               <span className="text-amber-200/70">Fase: {phase === 'assemble' ? 'Construcción' : phase}</span>
            </div>
            <div className="flex items-center gap-3">
               {phase !== 'completed' && (
                 <>
                   <button onClick={revealSolution} title="Ver respuesta" className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 transition-colors">
                     <Eye className="w-3 h-3" /> <span className="hidden sm:inline">Ver Respuesta</span>
                   </button>
                   <button onClick={() => nextExercise(false, true)} title="Generar otro ejercicio" className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors">
                     <Shuffle className="w-3 h-3" /> <span className="hidden sm:inline">Otro Ejercicio</span>
                   </button>
                 </>
               )}
               <div className="flex gap-1 items-center font-black text-amber-400 text-xs ml-1">
                 <Star className={`w-3 h-3 ${score > 0 ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`} />
                 <span>{score} pts</span>
               </div>
            </div>
          </div>
          <div className="p-8 md:p-10">
            <div className="text-center mb-6">
              <div className="py-8 px-4 bg-black/40 rounded-3xl border border-amber-500/20 shadow-inner text-amber-300">
                <MathView tex={currentExercise.expression} isLoaded={isKatexLoaded} className="text-4xl md:text-5xl font-light" />
              </div>
            </div>

            {/* Tip del Profesor */}
            {(appMode === 'guide' || showManualTip) && (
              <div className="mb-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex gap-4 items-start relative transition-all animate-in slide-in-from-top-2">
                 <div className="bg-amber-500/20 p-2 rounded-lg text-amber-400"><BookOpen className="w-4 h-4" /></div>
                 <div className="flex-1 text-balance">
                    <h4 className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1 flex items-center gap-1"><Info className="w-3 h-3" /> Soporte Pedagógico</h4>
                    <p className="text-sm text-amber-100/90 font-medium leading-tight">{phase === 'identify' ? currentExercise.hint : phase === 'assemble' ? currentExercise.assembleHint : currentExercise.solveHint}</p>
                 </div>
              </div>
            )}

            {/* Tabla Interactiva de Factores (Trinomio Simple) */}
            {currentExercise.type === 'trinomio_simple' && phase === 'solve' && (appMode === 'guide' || showManualTip) && (
              <div className="mb-6 animate-in fade-in duration-500">
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
                  <h5 className="text-[10px] font-black text-amber-400 uppercase mb-3 flex items-center gap-2">
                    <TableIcon className="w-3 h-3" /> Selecciona el par de factores de C = {Math.abs(currentExercise.termC ?? 0)} que te sirve:
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {getFactorPairs(currentExercise.termC ?? 0).map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handlePairSelection(p, i)}
                        className={`px-4 py-2 rounded-xl text-xs font-mono font-bold shadow-sm transition-all border ${
                          selectedPairIndex === i
                            ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200 scale-105'
                            : 'bg-black/40 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                        }`}
                      >
                        {p[0]} × {p[1]}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-amber-200/70 mt-2 italic">
                    {selectedPairIndex === null 
                      ? `Haz clic en la multiplicación que al sumar o restar dé B = ${currentExercise.termB ?? 0}.`
                      : `¡Bien! Ahora escribe los dos números con su signo correcto para que sumen ${currentExercise.termB ?? 0} y multipliquen ${currentExercise.termC ?? 0}.`}
                  </p>
                </div>
              </div>
            )}

            {appMode === 'practice' && canShowTip && !showManualTip && (
              <div className="mb-6 text-center">
                <button onClick={() => setShowManualTip(true)} className="bg-amber-500/15 text-amber-300 px-4 py-2 rounded-xl text-[10px] font-black shadow-sm border border-amber-500/30 flex items-center gap-2 mx-auto hover:bg-amber-500/25"><HelpCircle className="w-4 h-4" /> ¿OBTENER PISTA?</button>
              </div>
            )}

            <div className="min-h-[280px] flex flex-col items-center justify-center">
              {phase === 'identify' && (
                <div className="w-full animate-in slide-in-from-bottom-4 duration-500">
                  <h2 className="text-center text-lg font-black text-amber-200 mb-6">Clasifica la expresión:</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { id: 'factor_comun', label: 'Factor Común' },
                      { id: 'diff_squares', label: 'Diferencia de Cuadrados' },
                      { id: 'tcp', label: 'Trinomio Cuadrado Perfecto' },
                      { id: 'trinomio_simple', label: 'Trinomio x² + bx + c' },
                      { id: 'diff_cubes', label: 'Diferencia de Cubos' },
                      { id: 'suma_cubos', label: 'Suma de Cubos' }
                    ].map(type => (
                      <button key={type.id} onClick={() => handleIdentify(type.id)} className="p-4 bg-white/5 border-2 border-white/10 rounded-2xl hover:border-amber-400 hover:bg-amber-500/15 transition-all font-bold text-amber-100 text-xs shadow-sm active:scale-95">
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {phase === 'solve' && (
                <div className="w-full max-w-sm animate-in zoom-in-95 duration-300">
                  {currentExercise.type === 'trinomio_simple' && appMode === 'guide' && selectedPairIndex === null ? (
                    <div className="text-center p-6 bg-white/5 border border-amber-500/20 rounded-2xl">
                      <p className="text-sm font-bold text-amber-300">Paso previo: Selecciona arriba la multiplicación correcta de la tabla.</p>
                    </div>
                  ) : (
                    <>
                      <div className="text-center mb-6">
                        <p className="text-amber-400/60 text-[10px] font-bold tracking-widest uppercase mb-1">Paso {currentStep + 1} de {currentExercise.steps.length}</p>
                        <h3 className="text-xl font-black text-amber-100 leading-tight">{currentExercise.steps[currentStep].prompt}</h3>
                      </div>
                      <form onSubmit={handleStepSubmit} className="space-y-4">
                        <input type="text" autoFocus value={userInput} onChange={e => setUserInput(e.target.value)} className="w-full bg-black/40 border-2 border-white/15 rounded-2xl px-6 py-4 text-2xl text-center font-mono text-amber-300 focus:border-amber-400 outline-none shadow-inner placeholder:text-slate-600" placeholder="..." />
                        <button type="submit" className="w-full bg-amber-500 text-slate-950 font-black py-4 rounded-2xl shadow-lg hover:bg-amber-400 flex justify-center items-center gap-2 active:scale-95">Confirmar <ChevronRight className="w-5 h-5"/></button>
                      </form>
                    </>
                  )}
                </div>
              )}
              {phase === 'assemble' && (
                <div className="w-full animate-in fade-in duration-500 text-center">
                  <h2 className="text-2xl font-black text-amber-200 mb-4 tracking-tighter">Construcción Final</h2>
                  <div className="flex flex-wrap justify-center items-center gap-1.5 mb-8 p-4 md:p-5 bg-black/40 rounded-3xl border-2 border-dashed border-amber-500/30 min-h-[100px]">
                    {slots.map((s, i) => (
                      <div key={i} onClick={() => clearSlotByIndex(i)} className={`flex items-center justify-center transition-all duration-300 cursor-pointer ${s === "^2" ? 'w-8 h-10 -mt-8' : s !== null && ['(', ')'].includes(s) ? 'min-w-[20px] h-[48px] px-0.5 text-xl font-mono border-2' : 'min-w-[36px] h-[48px] px-2 rounded-xl text-base font-mono border-2'} ${s === null ? 'bg-white/5 border-amber-400/50 text-amber-400/60 shadow-inner scale-105' : s !== null && ['(', ')'].includes(s) ? 'bg-transparent border-transparent text-amber-400/50 font-black cursor-default' : s === "^2" ? 'bg-amber-500 border-amber-400 text-slate-950 scale-110 font-bold shadow-md cursor-default' : 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm font-bold hover:bg-rose-500/20 hover:border-rose-400'}`}>
                        {s === "^2" ? "²" : (s || "?")}
                      </div>
                    ))}
                  </div>
                  <div className="space-y-4">
                    <div className="flex flex-wrap justify-center gap-2">
                      {currentExercise.palette.map((p, i) => (
                        <button key={i} onClick={() => handlePieceClick(p)} className="px-4 py-2.5 bg-white/5 border-2 border-white/15 rounded-xl font-mono text-base font-bold text-amber-200 hover:border-amber-400 hover:bg-amber-500/15 active:scale-90 transition-all shadow-sm">{p}</button>
                      ))}
                      <button onClick={clearLastSlot} className="p-2.5 bg-rose-500/15 text-rose-300 rounded-xl hover:bg-rose-500/25 border border-rose-500/30 transition-colors"><Eraser className="w-5 h-5" /></button>
                    </div>
                    <button onClick={validateAssembly} className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-4 rounded-2xl flex justify-center items-center gap-2 shadow-lg active:scale-95">Verificar Estructura <Check className="w-5 h-5" /></button>
                  </div>
                </div>
              )}
              {phase === 'completed' && (
                <div className="text-center space-y-6 animate-in zoom-in-95 duration-700">
                  <div className="bg-emerald-500/20 p-6 rounded-full inline-block border-4 border-emerald-500/30 shadow-xl text-emerald-400"><Award className="w-10 h-10" /></div>
                  <h2 className="text-3xl font-black text-amber-300 tracking-tighter italic">¡Excelente Logro!</h2>
                  <div className="bg-emerald-950/50 border-2 border-emerald-500/30 p-8 rounded-[2.5rem] shadow-inner text-emerald-300"><MathView tex={finalResultTex} isLoaded={isKatexLoaded} className="text-4xl md:text-5xl font-black" /></div>
                  <button onClick={() => nextExercise()} className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-12 py-4 rounded-2xl shadow-xl flex items-center gap-2 mx-auto active:scale-95 transition-all">Siguiente Ejercicio <ChevronRight className="w-5 h-5"/></button>
                </div>
              )}
            </div>
            {feedback.message && (
              <div className={`mt-6 p-4 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top-4 border-2 ${feedback.type === 'success' ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30' : feedback.type === 'warning' ? 'bg-amber-950/70 text-amber-200 border-amber-400/50' : 'bg-rose-950/60 text-rose-300 border-rose-500/30'}`}>
                 {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <p className="font-bold text-xs leading-tight">{feedback.message}</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}