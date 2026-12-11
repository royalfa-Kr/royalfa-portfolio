export interface PieceSegment {
  id: string;
  xMin: number;
  xMax: number;
  leftClosed: boolean;
  rightClosed: boolean;
  evaluate: (x: number) => number;
  label?: string;
}

export interface IsolatedPoint {
  x: number;
  y: number;
  closed: boolean;
}

export interface CriticalPoint {
  id: string;
  xValue: number;
  letterLabel: string;
  numberLabel: string;
  leftLimit: number | "infinity" | "-infinity" | "none";
  rightLimit: number | "infinity" | "-infinity" | "none";
  leftLetterLabel: string;
  rightLetterLabel: string;
  bilateralExists: boolean;
  bilateralValue: number | "none";
  bilateralLetterLabel: string;
  functionValue: number | "none";
  pedagogicalHint: string;
  distractorOptions: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface LimitPreset {
  id: string;
  title: string;
  subtitle: string;
  domain: [number, number];
  range: [number, number];
  asymptotesX?: number[];
  segments: PieceSegment[];
  isolatedPoints?: IsolatedPoint[];
  criticalPoints: CriticalPoint[];
}

export const LIMIT_PRESETS: LimitPreset[] = [
  {
    id: "grafica-maestra",
    title: "1. Gráfica Maestra (Salto y Extremo)",
    subtitle: "Recta creciente y curva iniciando debajo del eje en (-2, -2)",
    domain: [-6, 4],
    range: [-3, 6],
    segments: [
      {
        id: "tramo-recta",
        xMin: -5,
        xMax: -2,
        leftClosed: true,
        rightClosed: false,
        evaluate: (x) => x + 5,
        label: "f",
      },
      {
        id: "tramo-curva",
        xMin: -2,
        xMax: 3,
        leftClosed: true,
        rightClosed: false,
        evaluate: (x) => -2 + 7 * Math.pow((x + 2) / 5, 1.8),
      },
    ],
    criticalPoints: [
      {
        id: "pt-a",
        xValue: -3,
        letterLabel: "a",
        numberLabel: "-3",
        leftLimit: 2,
        rightLimit: 2,
        leftLetterLabel: "L₁",
        rightLetterLabel: "L₁",
        bilateralExists: true,
        bilateralValue: 2,
        bilateralLetterLabel: "L₁",
        functionValue: 2,
        pedagogicalHint:
          "Por la izquierda subimos a 2 y por la derecha bajamos a 2. ¡Ambos caminos entran a la misma puerta (y = 2), no se suman!",
        distractorOptions: [
          {
            id: "opt-1",
            label: "2",
            isCorrect: true,
            feedback: "¡Exacto! Ambos límites laterales llegan a 2.",
          },
          {
            id: "opt-2",
            label: "4",
            isCorrect: false,
            feedback: "Cuidado: los límites laterales NO se suman (2 + 2). Ambos apuntan al mismo valor: 2.",
          },
          {
            id: "opt-3",
            label: "No existe",
            isCorrect: false,
            feedback: "Sí existe porque la curva es continua en este punto.",
          },
        ],
      },
      {
        id: "pt-b",
        xValue: -2,
        letterLabel: "b",
        numberLabel: "-2",
        leftLimit: 3,
        rightLimit: -2,
        leftLetterLabel: "L₂",
        rightLetterLabel: "L₃",
        bilateralExists: false,
        bilateralValue: "none",
        bilateralLetterLabel: "No existe",
        functionValue: -2,
        pedagogicalHint:
          "Por la izquierda la recta sube al hueco en y = 3, pero por la derecha la curva parte del punto sólido abajo en y = -2. Como son distintos, no hay límite total.",
        distractorOptions: [
          {
            id: "opt-1",
            label: "No existe",
            isCorrect: true,
            feedback: "¡Correcto! Por izquierda tiende a 3 y por derecha a -2. Al ser diferentes, no existe límite.",
          },
          {
            id: "opt-2",
            label: "-2",
            isCorrect: false,
            feedback: "-2 es solo el límite por la derecha (y el punto sólido), pero por la izquierda llega a 3.",
          },
          {
            id: "opt-3",
            label: "3",
            isCorrect: false,
            feedback: "3 es el límite por la izquierda, pero por la derecha la función empieza en -2.",
          },
        ],
      },
      {
        id: "pt-c",
        xValue: 3,
        letterLabel: "c",
        numberLabel: "3",
        leftLimit: 5,
        rightLimit: "none",
        leftLetterLabel: "L₄",
        rightLetterLabel: "∅",
        bilateralExists: false,
        bilateralValue: "none",
        bilateralLetterLabel: "No existe",
        functionValue: "none",
        pedagogicalHint:
          "Por la izquierda subimos hacia el hueco en y = 5, pero a la derecha de c no hay gráfica: no me puedo mover porque ahí no hay función.",
        distractorOptions: [
          {
            id: "opt-1",
            label: "No existe",
            isCorrect: true,
            feedback: "¡Bien visto! Aunque por la izquierda tiende a 5, por la derecha no existe función.",
          },
          {
            id: "opt-2",
            label: "5",
            isCorrect: false,
            feedback: "5 es únicamente el límite lateral izquierdo. Para que exista límite total deben existir ambos lados.",
          },
          {
            id: "opt-3",
            label: "0",
            isCorrect: false,
            feedback: "A la derecha de c no hay gráfica dibujada.",
          },
        ],
      },
    ],
  },
  {
    id: "punto-distractor",
    title: "2. Hueco vs. Punto Sólido Aislado",
    subtitle: "Prueba pedagógica: el límite ignora el punto negro desplazado",
    domain: [-2, 6],
    range: [-1, 6],
    segments: [
      {
        id: "parabola-izq",
        xMin: -1.5,
        xMax: 2,
        leftClosed: true,
        rightClosed: false,
        evaluate: (x) => 4 - 0.5 * Math.pow(x - 2, 2),
      },
      {
        id: "recta-der",
        xMin: 2,
        xMax: 5.5,
        leftClosed: false,
        rightClosed: true,
        evaluate: (x) => 4 - 0.8 * (x - 2),
      },
    ],
    isolatedPoints: [{ x: 2, y: 1, closed: true }],
    criticalPoints: [
      {
        id: "pt-2",
        xValue: 2,
        letterLabel: "a",
        numberLabel: "2",
        leftLimit: 4,
        rightLimit: 4,
        leftLetterLabel: "L₁",
        rightLetterLabel: "L₁",
        bilateralExists: true,
        bilateralValue: 4,
        bilateralLetterLabel: "L₁",
        functionValue: 1,
        pedagogicalHint:
          "¡Fíjate! El punto negro está en y = 1, pero los caminos sobre la curva por izquierda y por derecha apuntan al hueco blanco en y = 4. Al límite solo le importa a dónde te acercas, no el punto aislado.",
        distractorOptions: [
          {
            id: "opt-1",
            label: "4",
            isCorrect: true,
            feedback: "¡Excelente! Ambos caminos sobre la curva convergen al hueco en y = 4.",
          },
          {
            id: "opt-2",
            label: "1",
            isCorrect: false,
            feedback: "1 es el valor evaluado f(2) (el punto negro), pero la curva no se acerca a 1.",
          },
          {
            id: "opt-3",
            label: "8",
            isCorrect: false,
            feedback: "Recuerda que los límites laterales no se suman (4 + 4); ambos llegan a 4.",
          },
        ],
      },
    ],
  },
  {
    id: "convergencia-pico",
    title: "3. Curva Suave y Cambio de Pendiente",
    subtitle: "Encuentro en curva continua y en esquina (pico) con punto sólido",
    domain: [-4, 5],
    range: [-1, 5],
    segments: [
      {
        id: "curva-izq",
        xMin: -3.5,
        xMax: 2,
        leftClosed: true,
        rightClosed: true,
        evaluate: (x) => 0.5 + 0.12 * Math.pow(x - 2, 2),
      },
      {
        id: "tramo-final",
        xMin: 2,
        xMax: 4.5,
        leftClosed: true,
        rightClosed: false,
        evaluate: (x) => 0.5 + 0.8 * (x - 2),
      },
    ],
    criticalPoints: [
      {
        id: "pt-a-neg1",
        xValue: -1,
        letterLabel: "a",
        numberLabel: "-1",
        leftLimit: 1.58,
        rightLimit: 1.58,
        leftLetterLabel: "L₁",
        rightLetterLabel: "L₁",
        bilateralExists: true,
        bilateralValue: 1.58,
        bilateralLetterLabel: "L₁",
        functionValue: 1.58,
        pedagogicalHint:
          "En un punto interior suave como a = -1, ambos lados bajan o suben exactamente al mismo nivel (y ≈ 1.6).",
        distractorOptions: [
          {
            id: "opt-1",
            label: "1.58",
            isCorrect: true,
            feedback: "¡Correcto! Ambos lados convergen al mismo valor sobre la curva.",
          },
          {
            id: "opt-2",
            label: "3.16",
            isCorrect: false,
            feedback: "Recuerda no sumar los límites laterales; el límite es el punto de encuentro.",
          },
          {
            id: "opt-3",
            label: "No existe",
            isCorrect: false,
            feedback: "La curva pasa sin interrupciones por este punto, así que el límite sí existe.",
          },
        ],
      },
      {
        id: "pt-b-conv",
        xValue: 2,
        letterLabel: "b",
        numberLabel: "2",
        leftLimit: 0.5,
        rightLimit: 0.5,
        leftLetterLabel: "L₂",
        rightLetterLabel: "L₂",
        bilateralExists: true,
        bilateralValue: 0.5,
        bilateralLetterLabel: "L₂",
        functionValue: 0.5,
        pedagogicalHint:
          "Por la izquierda bajamos hasta y = 0.5 y por la derecha también bajamos hasta y = 0.5. Aunque haya un pico, ¡ambos llegan al mismo punto!",
        distractorOptions: [
          {
            id: "opt-1",
            label: "0.5",
            isCorrect: true,
            feedback: "¡Muy bien! Ambos lados coinciden en 0.5.",
          },
          {
            id: "opt-2",
            label: "1",
            isCorrect: false,
            feedback: "No sumes 0.5 + 0.5; ambos caminos llegan al mismo nivel 0.5.",
          },
          {
            id: "opt-3",
            label: "No existe",
            isCorrect: false,
            feedback: "Aunque cambia de curva a recta (un pico), ambos lados llegan al mismo punto.",
          },
        ],
      },
    ],
  },
];