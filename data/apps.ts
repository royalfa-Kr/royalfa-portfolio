export type AppCategory = 'educativas' | 'tools' | 'juegos';
export type AppStatus = 'Publicada' | 'Fase 1 (Prueba)' | 'En desarrollo' | 'Concepto' | 'Privada';

export interface AppItem {
  id: string;
  title: string;
  tags?: string[];
  description: string;
  category: AppCategory;
  status: AppStatus; // <-- Nueva propiedad agregada
  isExternal: boolean;
  url: string;
  coverPath?: string;
  techStack?: string[];
  subject?: string;
}

export const appsData: AppItem[] = [
  {
    id: "estructura-atomica",
    title: "Práctica de Estructura Atómica",
    description: "Herramienta interactiva para dominar la tabla periódica. A partir de un solo dato inicial (ej. Z=80), el estudiante debe deducir el resto de la estructura: elemento (Hg), protones, neutrones, electrones, masa atómica y carga.",
    category: "educativas",
    subject: "Química",
    status: "Publicada",
    isExternal: false,
    url: "/apps/educativas/estructura-atomica",
    techStack: ["Next.js", "React", "Química"]
  },
  {
    id: "circuitos",
    title: "Circuitos Eléctricos Ley de Ohm",
    description: "Herramienta interactiva para practicar la Ley de Ohm y el análisis de circuitos eléctricos. Permite al estudiante calcular voltaje, corriente y resistencia en diferentes configuraciones de circuitos.",
    category: "educativas",
    subject: "Física",
    status: "Publicada",
    isExternal: false,
    url: "/apps/educativas/fisica/circuitos",
    techStack: ["Next.js", "React", "Física"]
  },
  {
    id: "factorizacion1",
    title: "Factorización de Expresiones Algebraicas",
    description: "Herramienta interactiva para practicar la factorización de expresiones algebraicas. Permite al estudiante identificar y aplicar diferentes métodos de factorización.",
    category: "educativas",
    subject: "Matemáticas",
    status: "Publicada",
    isExternal: false,
    url: "/apps/educativas/matematicas/factorizacion1",
    techStack: ["Next.js", "React", "Matemáticas"]
  },
  {
    id: "Fracciones intro",
    title: "Aprender los básico de fracciones",
    description: "Herramienta interactiva para aprender de fracciones.",
    category: "educativas",
    subject: "Matemáticas",
    status: "Publicada",
    isExternal: false,
    url: "/apps/educativas/matematicas/fraccionesintro",
    techStack: ["Next.js", "React", "Matemáticas"]
  },
  {
    id: "venn-diagrams",
    title: "Diagramas de Venn",
    description: "Operaciones con conjuntos expresados en un diagrama de Venn.",
    category: "educativas",
    subject: "Matemáticas",
    status: "Publicada",
    isExternal: false,
    url: "/apps/educativas/venn",
    techStack: ["Next.js", "Lógica Matemática"]
  },
  {
    id: "memorama-geometrico",
    title: "Memorama Geométrico",
    description: "Juego de memoria para emparejar figuras geométricas (área y perímetro) con sus respectivas fórmulas matemáticas.",
    category: "educativas",
    subject: "Matemáticas",
    status: "Publicada",
    isExternal: false,
    url: "/apps/educativas/memorama-geometrico",
    techStack: ["Next.js", "React", "Geometría"]
  },
  {
    id: "tablas-verdad",
    title: "Tablas de Verdad",
    description: "Entrenador interactivo de lógica proposicional. Permite practicar la evaluación de conectores lógicos con validación instantánea fila por fila y sistema de auto-rellenado.",
    category: "educativas",
    subject: "Lógica",
    status: "Publicada",
    isExternal: false,
    url: "/apps/educativas/tablas-verdad",
    techStack: ["Next.js", "React", "Lógica"]
  },
  {
    id: "celula",
    title: "La Célula",
    description: "Diagrama interactivo 2D para explorar y evaluar el conocimiento de los organelos en células animales y vegetales. Incluye modo de estudio y evaluación.",
    category: "educativas",
    subject: "Biología",
    status: "En desarrollo",
    isExternal: false,
    url: "/apps/educativas/celula",
    techStack: ["Next.js", "React", "Biología"]
  },
  {
    id: "valencias",
    title: "Valencias Pro",
    description: "Rompecabezas interactivo de la tabla periódica. Arrastra y coloca los números de oxidación más comunes en su elemento correspondiente. Diseñado sin ayudas visuales para maximizar la retención.",
    category: "educativas",
    subject: "Química",
    status: "Publicada",
    isExternal: false,
    url: "/valencias.html",
    techStack: ["HTML", "JavaScript", "Química"]
  },
  {
    id: "Simbolos",
    title: "Nombres y Símbolos Químicos",
    description: "Juego de memoria para emparejar nombres y símbolos químicos. Diseñado para reforzar la memorización de los elementos de la tabla periódica.",
    category: "educativas",
    subject: "Química",
    status: "Publicada",
    isExternal: false,
    url: "/apps/educativas/quimica/simbolos",
    techStack: ["Next.js", "React", "Química"]
  },
  {
    id: "memorama-tablas",
    title: "Memorama de Tablas de Multiplicar",
    description: "Juego de memoria para emparejar multiplicaciones con sus resultados. Diseñado para reforzar la memorización de las tablas de multiplicar.",
    category: "educativas",
    subject: "Matemáticas",
    status: "Publicada",
    isExternal: false,
    url: "/apps/educativas/matematicas/memorama-tablas",
    techStack: ["Next.js", "React", "Matemáticas"]
  },
  {
    id: "legendary-tracker",
    title: "Legendary Marvel Log",
    description: "Bitácora de misiones para Marvel Legendary. Registra Masterminds, Schemes, fuerzas enemigas y puntuaciones de los agentes.",
    category: "juegos",
    subject: "Juegos de Mesa",
    status: "En desarrollo",
    isExternal: false,
    url: "/apps/juegos/MarvelLegendary",
    techStack: ["Next.js", "React", "Local Storage"]
  },
  {
    id: "arkhamwheel",
    title: "Arkham Wheel",
    description: "Rueda de la fortuna para el juego de mesa Arkham Horror LCG. Permite girar la rueda y obtener resultados aleatorios para investigadores, su rol, campañas y sets para jugar limited.",
    category: "juegos",
    subject: "Arkham Horror LCG",
    status: "Publicada",
    isExternal: false,
    url: "/apps/juegos/arkhamwheel",
    techStack: ["Next.js", "React", "Local Storage"]
  },
  {
    id: "civ7wheel",
    title: "Civ7 Wheel",
    description: "Rueda de la fortuna para el juego de mesa Civilization VII. Permite girar la rueda y obtener resultados aleatorios para líderes, civilizaciones y otros elementos.",
    category: "juegos",
    subject: "Civilization VII",
    status: "Publicada",
    isExternal: false,
    url: "/apps/juegos/civ7wheel",
    techStack: ["Next.js", "React", "Local Storage"]
  },
  {
    id: "series-tracker",
    title: "Series Tracker",
    description: "Herramienta local para llevar el control exacto de tus series, capítulos vistos y próximos estrenos utilizando IndexedDB para funcionar 100% offline.",
    category: "tools",
    subject: "Productividad",
    status: "En desarrollo", // O "En desarrollo" si prefieres marcarlo así
    isExternal: false,
    url: "/apps/tools/seriestracker",
    techStack: ["Next.js", "React", "Tool", "IndexedDB"]
  },
  {
    id: "NFLPredictor",
    title: "NFL Predictor",
    description: "Herramienta de predicción de resultados de la NFL basada en estadísticas históricas y actuales de los equipos. Permite a los usuarios hacer sus propias predicciones y comparar con las de analistas.",
    category: "tools",
    subject: "Análisis Deportivo",
    status: "Privada", // O "En desarrollo" si prefieres marcarlo así
    isExternal: false,
    url: "/apps/tools/nflPredictor",
    techStack: ["Next.js", "React", "Tool", "IndexedDB"]
  },
  {
    id: "SMD",
    title: "Sistema Métrico Decimal",
    description: "Herramienta interactiva para convertir unidades de longitud, masa y capacidad en el Sistema Métrico Decimal.",
    category: "educativas",
    subject: "Física",
    status: "Publicada", // O "En desarrollo" si prefieres marcarlo así
    isExternal: false,
    url: "/apps/educativas/SMD",
    techStack: ["Next.js", "React", "Física"]
  },
  {
    id: "mercado de juegos",
    title: "Mercado de Juegos",
    description: "Plataforma para descubrir y comprar juegos de mesa, videojuegos y otros productos relacionados.",
    category: "tools",
    subject: "Juegos",
    status: "Publicada", // O "En desarrollo" si prefieres marcarlo así
    isExternal: false,
    url: "/apps/tools/mercadojuegos",
    techStack: ["Next.js", "React", "comercio"]
  },
  {
    id: "Limites Laterales",
    title: "Límites Laterales",
    description: "Herramienta visual para explorar y entender los conceptos de límites laterales en cálculo.",
    category: "educativas",
    subject: "Matemáticas",
    status: "Publicada", // O "En desarrollo" si prefieres marcarlo así
    isExternal: false,
    url: "/apps/educativas/matematicas/limites",
    techStack: ["Next.js", "React", "Matemáticas"]
  },
  {
    id: "med-tracker",
    title: "MediControl",
    description: "Aplicación ligera PWA diseñada para usarse en el celular y llevar el control diario de tomas médicas.",
    category: "tools",
    subject: "Salud",
    status: "Fase 1 (Prueba)",
    isExternal: true,
    url: "https://tu-enlace-de-netlify.app", // Recuerda poner tu link real de Netlify aquí
    techStack: ["React", "PWA", "Offline"]
  }
];