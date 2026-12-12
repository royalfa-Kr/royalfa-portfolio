"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ============================================================================
// TIPOS Y CONSTANTES
// ============================================================================

type CivAttribute =
  | "Económico"
  | "Militar"
  | "Científico"
  | "Cultural"
  | "Diplomático"
  | "Expansionista"
  | "Comodín";

type CivEra = "Antigüedad" | "Exploración" | "Edad Moderna";
type ProgressionEra = "Exploración" | "Edad Moderna";
type ContentSource = "Base" | "Cuenta 2K" | "DLC";
type WheelMode = "leader" | "civ";

interface LeaderItem {
  id: string;
  baseId: string;
  name: string;
  persona?: string;
  attributes: CivAttribute[];
  abilityTitle: string;
  abilitySummary: string;
  source: ContentSource;
  defaultEnabled: boolean;
}

interface CivItem {
  id: string;
  name: string;
  era: CivEra;
  attributes: CivAttribute[];
  abilitySummary: string;
  source: ContentSource;
  defaultEnabled: boolean;
}

interface PlayerSlot {
  id: number;
  name: string;
  leaderId: string | null;
  civs: Record<CivEra, string | null>;
  unlockedCivs: Record<ProgressionEra, string[]>;
  allowKeepPreviousCiv: boolean;
}

interface HistoryPlayerRecord {
  name: string;
  leaderId: string | null;
  leaderLabel: string | null;
  civs: Record<CivEra, { id: string; label: string } | null>;
  unlockedCivs?: Record<ProgressionEra, string[]>;
  allowKeepPreviousCiv?: boolean;
}

interface HistoryEntry {
  id: string;
  dateIso: string;
  updatedAtIso?: string;
  currentEra: CivEra;
  outcomeNote: string;
  winnerName: string;
  stars: number;
  players: HistoryPlayerRecord[];
}

interface WheelSlice {
  id: string;
  label: string;
  sublabel?: string;
}

interface ExcludedMatchState {
  leaderIds: string[];
  civIds: string[];
}

const ERAS_ORDER: CivEra[] = ["Antigüedad", "Exploración", "Edad Moderna"];

const OUTCOME_PRESETS = [
  "Victoria Económica",
  "Victoria Cultural",
  "Victoria Científica",
  "Victoria Militar",
  "Se dejó — Ganaba la IA",
  "Se dejó — Archivo corrupto",
];

const STORAGE_KEYS = {
  ENABLED_LEADERS: "civ7wheel_enabled_leaders_v1",
  ENABLED_CIVS: "civ7wheel_enabled_civs_v1",
  HISTORY: "civ7wheel_history_v1",
  SETTINGS: "civ7wheel_settings_v1",
};

// Paleta sobria y armónica inspirada en Civilization VII (exclusiva para el canvas)
const WHEEL_PALETTE = [
  "#1e293b", // Pizarra azulada
  "#2b231d", // Bronce oscuro
  "#192b28", // Verde jade profundo
  "#2d1f29", // Borgoña sobrio
  "#232738", // Índigo nocturno
  "#2f291c", // Ocre apagado
  "#1c2a33", // Petróleo oscuro
  "#2a222d", // Ciruela ahumada
];

const ATTRIBUTE_STYLES: Record<CivAttribute, string> = {
  Económico: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  Militar: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  Científico: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  Cultural: "border-purple-500/40 bg-purple-500/10 text-purple-300",
  Diplomático: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  Expansionista: "border-lime-500/40 bg-lime-500/10 text-lime-300",
  Comodín: "border-slate-400/40 bg-slate-400/10 text-slate-200",
};

// ============================================================================
// CATÁLOGO COMPLETO DE CIVILIZATION VII (100% EN ESPAÑOL)
// ============================================================================

const LEADERS_CATALOG: LeaderItem[] = [
  // --- JUEGO BASE (Activos por default) ---
  {
    id: "amina",
    baseId: "amina",
    name: "Amina",
    attributes: ["Económico", "Militar"],
    abilityTitle: "Reina Guerrera de Zazzau",
    abilitySummary:
      "Aumenta la capacidad de recursos en ciudades, genera Oro adicional por recursos asignados y otorga fuerza de combate en llanuras y desiertos.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "ashoka-renunciante",
    baseId: "ashoka",
    name: "Ashoka",
    persona: "Renunciante Mundial",
    attributes: ["Diplomático", "Expansionista"],
    abilityTitle: "Dhammaraja",
    abilitySummary:
      "Convierte el exceso de Felicidad en Alimento, potencia el crecimiento durante celebraciones y reduce el coste de edificios de Felicidad.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "augusto",
    baseId: "augusto",
    name: "Augusto",
    attributes: ["Cultural", "Expansionista"],
    abilityTitle: "Imperium Maius",
    abilitySummary:
      "Gana Producción en la capital por cada pueblo vinculado, permite comprar edificios culturales en pueblos y reduce el coste de compra con Oro.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "benjamin-franklin",
    baseId: "benjamin-franklin",
    name: "Benjamin Franklin",
    attributes: ["Diplomático", "Científico"],
    abilityTitle: "El Primer Estadounidense",
    abilitySummary:
      "Potencia la Ciencia y Producción en edificios productivos y permite mantener múltiples esfuerzos diplomáticos activos simultáneamente.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "catalina",
    baseId: "catalina",
    name: "Catalina la Grande",
    attributes: ["Cultural", "Científico"],
    abilityTitle: "Estrella del Norte",
    abilitySummary:
      "Otorga Cultura adicional por Grandes Obras exhibidas y bonificaciones de Ciencia en asentamientos fundados en tundra.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "carlomagno",
    baseId: "carlomagno",
    name: "Carlomagno",
    attributes: ["Militar", "Científico"],
    abilityTitle: "Padre de Europa",
    abilitySummary:
      "Los edificios militares y científicos ganan Felicidad por adyacencia; genera unidades de caballería gratuitas al iniciar celebraciones.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "confucio",
    baseId: "confucio",
    name: "Confucio",
    attributes: ["Expansionista", "Científico"],
    abilityTitle: "Ke Ju",
    abilitySummary:
      "Acelera el crecimiento de las ciudades y otorga Ciencia adicional por cada Especialista asignado en distritos urbanos.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "federico-oblicuo",
    baseId: "federico",
    name: "Federico",
    persona: "Oblicuo",
    attributes: ["Militar", "Científico"],
    abilityTitle: "Ejército con Estado",
    abilitySummary:
      "Otorga mayor radio de mando a los Comandantes y genera una unidad de infantería gratuita cada vez que completas un edificio científico.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "harriet-tubman",
    baseId: "harriet-tubman",
    name: "Harriet Tubman",
    attributes: ["Diplomático", "Militar"],
    abilityTitle: "Combahee",
    abilitySummary:
      "Aumenta la Influencia en acciones de espionaje, otorga apoyo bélico extra en guerras defensivas e ignora penalizaciones de movimiento en vegetación.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "hatshepsut",
    baseId: "hatshepsut",
    name: "Hatshepsut",
    attributes: ["Cultural", "Económico"],
    abilityTitle: "Esposa del Dios Amón",
    abilitySummary:
      "Genera Cultura adicional por recursos importados y acelera la construcción de edificios y Maravillas en ciudades adyacentes a ríos navegables.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "himiko-reina",
    baseId: "himiko",
    name: "Himiko",
    persona: "Reina de Wa",
    attributes: ["Diplomático", "Científico"],
    abilityTitle: "Amiga de Wei",
    abilitySummary:
      "Desbloquea un esfuerzo diplomático exclusivo que otorga Ciencia a ambos líderes y permite apoyar esfuerzos aliados sin coste de Influencia.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "ibn-battuta",
    baseId: "ibn-battuta",
    name: "Ibn Battuta",
    attributes: ["Expansionista", "Comodín"],
    abilityTitle: "Los Viajes",
    abilitySummary:
      "Recibe puntos de atributo comodín tras el primer principio de cada era, amplía la visión de todas las unidades y mejora la exploración de mapas.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "isabel",
    baseId: "isabel",
    name: "Isabel",
    attributes: ["Económico", "Expansionista"],
    abilityTitle: "Siete Ciudades de Oro",
    abilitySummary:
      "Recibe Oro al descubrir Maravillas Naturales, duplica los rendimientos de sus casillas y reduce el coste de unidades navales.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "jose-rizal",
    baseId: "jose-rizal",
    name: "José Rizal",
    attributes: ["Cultural", "Diplomático"],
    abilityTitle: "Pambansang Bayani",
    abilitySummary:
      "Obtiene Cultura y Oro adicionales en eventos narrativos, alarga la duración de las celebraciones y aumenta la Felicidad hacia ellas.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "lafayette",
    baseId: "lafayette",
    name: "Lafayette",
    attributes: ["Cultural", "Diplomático"],
    abilityTitle: "Héroe de Dos Mundos",
    abilitySummary:
      "Desbloquea reformas diplomáticas que añaden ranuras de política social y otorga fuerza de combate extra por cada tradición equipada.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "maquiavelo",
    baseId: "maquiavelo",
    name: "Maquiavelo",
    attributes: ["Diplomático", "Económico"],
    abilityTitle: "Il Principe",
    abilitySummary:
      "Gana Influencia adicional por era y obtiene Oro cada vez que sus propuestas diplomáticas son aceptadas o rechazadas; puede reclutar unidades de ciudades-estado.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "pachacutec",
    baseId: "pachacutec",
    name: "Pachacútec",
    attributes: ["Económico", "Expansionista"],
    abilityTitle: "Agitador de la Tierra",
    abilitySummary:
      "Todos los edificios ganan adyacencia de Alimento junto a montañas y los Especialistas cercanos a montañas no consumen mantenimiento de Felicidad.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "trung-trac",
    baseId: "trung-trac",
    name: "Trung Trac",
    attributes: ["Militar", "Científico"],
    abilityTitle: "Hai Bà Trưng",
    abilitySummary:
      "Otorga ascensos gratuitos a su primer Comandante, acelera la experiencia militar y bonifica la Ciencia en ciudades situadas en terreno tropical.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "jerjes-rey",
    baseId: "jerjes",
    name: "Jerjes",
    persona: "Rey de Reyes",
    attributes: ["Económico", "Militar"],
    abilityTitle: "Aplastador de Rebeliones",
    abilitySummary:
      "Fuerza de combate extra atacando en territorio neutral o enemigo, bonificación masiva de Cultura y Oro al capturar asentamientos y mayor límite de asentamientos.",
    source: "Base",
    defaultEnabled: true,
  },

  // --- PERSONAS ALTERNATIVAS, CUENTA 2K Y DLCs (Desactivados por default) ---
  {
    id: "ashoka-conquistador",
    baseId: "ashoka",
    name: "Ashoka",
    persona: "Conquistador Mundial",
    attributes: ["Diplomático", "Militar"],
    abilityTitle: "Devaraja",
    abilitySummary:
      "Gana Producción extra en ciudades felices, aumenta la fuerza de combate contra distritos fortificados y activa celebraciones al conquistar asentamientos.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "federico-barroco",
    baseId: "federico",
    name: "Federico",
    persona: "Barroco",
    attributes: ["Cultural", "Militar"],
    abilityTitle: "Hohenfriedberger",
    abilitySummary:
      "Obtiene una Gran Obra al capturar un asentamiento por primera vez y genera una unidad de infantería gratuita al completar edificios culturales.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "himiko-chaman",
    baseId: "himiko",
    name: "Himiko",
    persona: "Alta Chamán",
    attributes: ["Cultural", "Diplomático"],
    abilityTitle: "Miko de Amaterasu",
    abilitySummary:
      "Aumenta la Felicidad en edificios de Felicidad y multiplica la producción de Cultura a cambio de una ligera reducción en Ciencia.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "jerjes-aquemenida",
    baseId: "jerjes",
    name: "Jerjes",
    persona: "El Aqueménida",
    attributes: ["Cultural", "Económico"],
    abilityTitle: "Ruta de la Seda",
    abilitySummary:
      "Aumenta el límite de rutas comerciales con otros líderes, otorga Cultura y Oro por mejoras únicas y bonifica la construcción de mejoras culturales.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "napoleon-emperador",
    baseId: "napoleon",
    name: "Napoleón",
    persona: "Emperador",
    attributes: ["Diplomático", "Económico"],
    abilityTitle: "Empereur des Français",
    abilitySummary:
      "Desbloquea el Sistema Continental para reducir rutas comerciales rivales y genera Oro adicional por cada líder hostil o enemistado.",
    source: "Cuenta 2K",
    defaultEnabled: false,
  },
  {
    id: "napoleon-revolucionario",
    baseId: "napoleon",
    name: "Napoleón",
    persona: "Revolucionario",
    attributes: ["Cultural", "Militar"],
    abilityTitle: "La Grande Armée",
    abilitySummary:
      "Aumenta el movimiento de todas las unidades terrestres y otorga Cultura igual a una fracción de la fuerza de cada unidad enemiga derrotada.",
    source: "Cuenta 2K",
    defaultEnabled: false,
  },
  {
    id: "tecumseh",
    baseId: "tecumseh",
    name: "Tecumseh",
    attributes: ["Diplomático", "Militar"],
    abilityTitle: "Nicaakiyakoolaakwe",
    abilitySummary:
      "Otorga Alimento, Producción y fuerza de combate adicionales a todas sus unidades por cada ciudad-estado de la que sea suzerano.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "ada-lovelace",
    baseId: "ada-lovelace",
    name: "Ada Lovelace",
    attributes: ["Científico", "Cultural"],
    abilityTitle: "Hechicera de los Números",
    abilitySummary:
      "Aumenta la Ciencia en ciudades al completar maestrías cívicas y otorga Cultura adicional al desbloquear tecnologías clave.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "simon-bolivar",
    baseId: "simon-bolivar",
    name: "Simón Bolívar",
    attributes: ["Expansionista", "Militar"],
    abilityTitle: "El Libertador",
    abilitySummary:
      "Recibe apoyo bélico gratuito en sus guerras y puede comprar un edificio gratis al capturar un asentamiento por primera vez.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "gengis-kan",
    baseId: "gengis-kan",
    name: "Gengis Kan",
    attributes: ["Expansionista", "Militar"],
    abilityTitle: "Elegido de Tengri",
    abilitySummary:
      "Potencia la fuerza de combate de la caballería y permite a los Comandantes convertir unidades independientes adyacentes a su bando.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "lakshmibai",
    baseId: "lakshmibai",
    name: "Lakshmibai",
    attributes: ["Diplomático", "Militar"],
    abilityTitle: "Rani de Jhansi",
    abilitySummary:
      "Aumenta la Influencia para incorporar ciudades-estado y otorga recompensas de Influencia y combate al derrotar unidades enemigas.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "edward-teach",
    baseId: "edward-teach",
    name: "Edward Teach",
    persona: "Barbanegra",
    attributes: ["Económico", "Militar"],
    abilityTitle: "Terror de los Mares",
    abilitySummary:
      "Todas sus unidades navales adquieren la habilidad de piratería para saquear rutas y capturar barcos derrotados generando Oro adicional.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "sayyida-al-hurra",
    baseId: "sayyida-al-hurra",
    name: "Sayyida al-Hurra",
    attributes: ["Diplomático", "Militar"],
    abilityTitle: "Reina Pirata de Tetuán",
    abilitySummary:
      "Combina dominio naval con bonificaciones de Influencia y Cultura por unidades navales estacionadas y acciones marítimas.",
    source: "DLC",
    defaultEnabled: false,
  },
];

const CIVS_CATALOG: CivItem[] = [
  // --- ERA DE LA ANTIGÜEDAD: 10 ACTIVAS POR DEFAULT ---
  {
    id: "aksum",
    name: "Aksum",
    era: "Antigüedad",
    attributes: ["Cultural", "Económico"],
    abilitySummary:
      "Bonificación de Oro sobre recursos, comercio marítimo costero con el Dhow y generación de Cultura mediante el Hawilt.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "egipto",
    name: "Egipto",
    era: "Antigüedad",
    attributes: ["Cultural", "Económico"],
    abilitySummary:
      "Aumenta la Producción en ríos navegables, acelera la construcción de Maravillas y potencia la Necrópolis con el Tjaty.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "grecia",
    name: "Grecia",
    era: "Antigüedad",
    attributes: ["Cultural", "Diplomático"],
    abilitySummary:
      "Genera Influencia adicional en el Palacio, domina la diplomacia con ciudades-estado y defiende con Hoplitas y la Acrópolis.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "jemer",
    name: "Jemer",
    era: "Antigüedad",
    attributes: ["Expansionista", "Científico"],
    abilitySummary:
      "Distritos inmunes a inundaciones que conservan los rendimientos de llanuras aluviales, con enorme crecimiento poblacional vía Baray.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "misisipianos",
    name: "Los Misisipianos",
    era: "Antigüedad",
    attributes: ["Expansionista", "Económico"],
    abilitySummary:
      "Todos los edificios ganan adyacencia de Alimento por recursos cercanos, apoyados por el Montículo de Plataforma y el Arquero de Flechas Ardientes.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "maurya",
    name: "Maurya",
    era: "Antigüedad",
    attributes: ["Militar", "Científico"],
    abilitySummary:
      "Permite elegir un Panteón adicional al desbloquear Misticismo, combina Felicidad con Ciencia y despliega el Purabhettarah.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "mayas",
    name: "Mayas",
    era: "Antigüedad",
    attributes: ["Diplomático", "Científico"],
    abilitySummary:
      "El Palacio gana Ciencia por casillas de vegetación adyacentes y su barrio único Uwaybil K'uh convierte Ciencia en Producción al investigar tecnologías.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "persia",
    name: "Persia",
    era: "Antigüedad",
    attributes: ["Económico", "Militar"],
    abilitySummary:
      "La infantería obtiene fuerza de combate adicional al atacar, con Inmortales que se curan al vencer y Pairidaeza que rinden Oro y Cultura.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "roma",
    name: "Roma",
    era: "Antigüedad",
    attributes: ["Cultural", "Militar"],
    abilitySummary:
      "Cultura extra por distritos en la capital, Legiones más fuertes por cada Tradición equipada y Legados capaces de fundar nuevos asentamientos.",
    source: "Base",
    defaultEnabled: true,
  },
  {
    id: "tonga",
    name: "Tonga",
    era: "Antigüedad",
    attributes: ["Expansionista", "Diplomático"],
    abilitySummary:
      "Civilización marítima de la Antigüedad enfocada en exploración oceánica temprana, asentamientos costeros y proyección de Influencia.",
    source: "DLC",
    defaultEnabled: true,
  },

  // --- ANTIGÜEDAD (Desactivadas por default) ---
  {
    id: "han",
    name: "Han",
    era: "Antigüedad",
    attributes: ["Diplomático", "Científico"],
    abilitySummary:
      "La Capital y nuevos pueblos ganan población extra tras su primer crecimiento, con la Gran Muralla y el Chu-Ko-Nu defensivo.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "cartago",
    name: "Cartago",
    era: "Antigüedad",
    attributes: ["Económico", "Militar"],
    abilitySummary:
      "Imperio comercial con una única ciudad capital apoyada por numerosos pueblos, doble generación de colonos/comerciantes y el puerto Cothon.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "asiria",
    name: "Asiria",
    era: "Antigüedad",
    attributes: ["Militar", "Científico"],
    abilitySummary:
      "Obtiene tecnologías al capturar asentamientos enemigos y fortalece su maquinaria de asedio junto a la Biblioteca Real.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "silla",
    name: "Silla",
    era: "Antigüedad",
    attributes: ["Económico", "Diplomático"],
    abilitySummary:
      "Enfocada en rutas comerciales prósperas, Cultura derivada de recursos y la élite militar Hwarang.",
    source: "DLC",
    defaultEnabled: false,
  },

  // --- ERA DE LA EXPLORACIÓN (Desactivadas por default) ---
  {
    id: "abasi",
    name: "Abasí",
    era: "Exploración",
    attributes: ["Cultural", "Científico"],
    abilitySummary:
      "Genera Oro al crear Especialistas rurales y dispara la Ciencia y Cultura urbana mediante el barrio Ulema y los eruditos Alim.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "chola",
    name: "Chola",
    era: "Exploración",
    attributes: ["Económico", "Diplomático"],
    abilitySummary:
      "Aumenta el alcance y ganancia de rutas comerciales marítimas y domina los océanos con el Kalam y comandantes Ottru.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "espana",
    name: "España",
    era: "Exploración",
    attributes: ["Expansionista", "Militar"],
    abilitySummary:
      "Bonificación de Oro, Alimento y Producción en asentamientos de tierras lejanas, con Tercios, Conquistadores y Flotas del Tesoro.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "hawai",
    name: "Hawái",
    era: "Exploración",
    attributes: ["Expansionista", "Cultural"],
    abilitySummary:
      "Gana Cultura cada vez que un asentamiento se expande a casillas marinas y potencia el Alimento y Felicidad en terrenos costeros.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "inca",
    name: "Inca",
    era: "Exploración",
    attributes: ["Expansionista", "Económico"],
    abilitySummary:
      "Permite trabajar casillas de montaña para obtener Alimento y Producción, construye Andenes y conecta su imperio mediante Chasquis.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "majapahit",
    name: "Majapahit",
    era: "Exploración",
    attributes: ["Económico", "Cultural"],
    abilitySummary:
      "Aumenta el límite de Especialistas en todas las ciudades salvo la capital y combina dominio naval Cetbang con gran generación cultural.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "ming",
    name: "Ming",
    era: "Exploración",
    attributes: ["Económico", "Científico"],
    abilitySummary:
      "Potencia la Ciencia en la capital a cambio de disciplina en políticas sociales, defendiendo sus fronteras con la Gran Muralla Ming y el Xunleichong.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "mongolia",
    name: "Mongolia",
    era: "Exploración",
    attributes: ["Expansionista", "Militar"],
    abilitySummary:
      "No genera Flotas del Tesoro, pero obtiene puntos de legado al conquistar asentamientos en tierras natales con hordas de Keshigs.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "normandos",
    name: "Normandos",
    era: "Exploración",
    attributes: ["Diplomático", "Militar"],
    abilitySummary:
      "Unidades terrestres ganan movimiento embarcado y caballería Chevaler gratuita al construir fortificaciones Donjon.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "songhai",
    name: "Songhai",
    era: "Exploración",
    attributes: ["Económico", "Militar"],
    abilitySummary:
      "Aumenta la capacidad de recursos en ciudades fluviales, protege sus barcos comerciales del saqueo y genera tesoros desde sus ríos navegables.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "shawnee",
    name: "Shawnee",
    era: "Exploración",
    attributes: ["Económico", "Diplomático"],
    abilitySummary:
      "Asentamientos junto a ríos navegables ganan Alimento extra y los recursos potencian la Producción y Cultura mediante el Mawaskawe Skote.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "bulgaria",
    name: "Bulgaria",
    era: "Exploración",
    attributes: ["Expansionista", "Militar"],
    abilitySummary:
      "Convierte el saqueo de mejoras enemigas en Alimento masivo para todos sus pueblos y despliega la caballería Bolyar.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "dai-viet",
    name: "Dai Viet",
    era: "Exploración",
    attributes: ["Expansionista", "Cultural"],
    abilitySummary:
      "Acelera la fortificación defensiva en terrenos tropicales y convierte su infraestructura cultural en resiliencia militar.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "republica-pirata",
    name: "República Pirata",
    era: "Exploración",
    attributes: ["Económico", "Militar"],
    abilitySummary:
      "Economía basada en el corso, asaltos costeros, captura de barcos mercantes y control de puertos clandestinos.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "islandia",
    name: "Islandia",
    era: "Exploración",
    attributes: ["Cultural", "Militar"],
    abilitySummary:
      "Navegación oceánica temprana con barcos vikingos, sagas culturales y asentamientos autosuficientes en latitudes extremas.",
    source: "DLC",
    defaultEnabled: false,
  },

  // --- EDAD MODERNA (Desactivadas por default) ---
  {
    id: "america",
    name: "América",
    era: "Edad Moderna",
    attributes: ["Económico", "Expansionista"],
    abilitySummary:
      "Gana Oro cada vez que mejora un recurso y acelera la producción industrial con el Prospector, el Parque Industrial y los Marines.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "buganda",
    name: "Buganda",
    era: "Edad Moderna",
    attributes: ["Cultural", "Expansionista"],
    abilitySummary:
      "Obtiene Cultura adicional al saquear edificios o mejoras, domina cuerpos de agua interiores y despliega incursiones rápidas.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "francia",
    name: "Imperio Francés",
    era: "Edad Moderna",
    attributes: ["Militar", "Cultural"],
    abilitySummary:
      "Permite elegir beneficios adicionales en celebraciones, potencia la Cultura urbana con la Avenida y despliega la Guardia Imperial.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "meiji",
    name: "Japón Meiji",
    era: "Edad Moderna",
    attributes: ["Militar", "Científico"],
    abilitySummary:
      "Obtiene Ciencia equivalente a una parte del coste cada vez que sobreconstruye un edificio, apoyado por el Zaibatsu y el caza Zero.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "mexico",
    name: "México",
    era: "Edad Moderna",
    attributes: ["Cultural", "Diplomático"],
    abilitySummary:
      "Comienza con un gobierno único, genera Revolucionarios que otorgan grandes impulsos de Cultura y potencia la Felicidad con el Zócalo.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "mogol",
    name: "Mogol",
    era: "Edad Moderna",
    attributes: ["Económico", "Expansionista"],
    abilitySummary:
      "Genera una cantidad masiva de Oro a cambio de penalizaciones en otros rendimientos, pudiendo incluso comprar Maravillas directamente con Oro.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "prusia",
    name: "Prusia",
    era: "Edad Moderna",
    attributes: ["Militar", "Diplomático"],
    abilitySummary:
      "Todas las unidades ganan fuerza de combate adicional por cada civilización hostil, respaldadas por Húsares, Stukas y el Estado Mayor.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "qing",
    name: "Qing",
    era: "Edad Moderna",
    attributes: ["Económico", "Expansionista"],
    abilitySummary:
      "Aumenta Oro, Cultura e Influencia por recursos importados y potencia sus ingresos comerciales mediante el Cohong.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "rusia",
    name: "Rusia",
    era: "Edad Moderna",
    attributes: ["Cultural", "Científico"],
    abilitySummary:
      "Otorga Cultura y Ciencia adicionales en casillas de tundra, con artillería Katyusha y el distrito urbano Obshchina.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "siam",
    name: "Siam",
    era: "Edad Moderna",
    attributes: ["Cultural", "Diplomático"],
    abilitySummary:
      "Desbloquea una acción diplomática para convertirse instantáneamente en suzerano de una ciudad-estado con mayor coste de Influencia.",
    source: "Base",
    defaultEnabled: false,
  },
  {
    id: "gran-bretana",
    name: "Gran Bretaña",
    era: "Edad Moderna",
    attributes: ["Económico", "Expansionista"],
    abilitySummary:
      "Reduce el coste de edificios en pueblos y potencia la producción industrial y naval con la Manufactura y la Marina Real.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "nepal",
    name: "Nepal",
    era: "Edad Moderna",
    attributes: ["Diplomático", "Cultural"],
    abilitySummary:
      "Convierte las casillas montañosas en centros de Cultura y Producción mediante los Sherpas y despliega infantería de élite Gurkha.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "qajar",
    name: "Qajar",
    era: "Edad Moderna",
    attributes: ["Diplomático", "Expansionista"],
    abilitySummary:
      "Aprovecha la diplomacia estratégica y la modernización interna para obtener fuertes bonificaciones en ciudades clave.",
    source: "DLC",
    defaultEnabled: false,
  },
  {
    id: "otomano",
    name: "Imperio Otomano",
    era: "Edad Moderna",
    attributes: ["Militar", "Cultural"],
    abilitySummary:
      "Potencia la conquista territorial, el poder de asedio y la síntesis cultural en asentamientos incorporados.",
    source: "DLC",
    defaultEnabled: false,
  },
];

const DEFAULT_LEADER_IDS = LEADERS_CATALOG.filter((l) => l.defaultEnabled).map((l) => l.id);
const DEFAULT_CIV_IDS = CIVS_CATALOG.filter((c) => c.defaultEnabled).map((c) => c.id);

function createEmptyPlayer(id: number, name = `Jugador ${id}`): PlayerSlot {
  return {
    id,
    name,
    leaderId: null,
    civs: {
      Antigüedad: null,
      Exploración: null,
      "Edad Moderna": null,
    },
    unlockedCivs: {
      Exploración: [],
      "Edad Moderna": [],
    },
    allowKeepPreviousCiv: false,
  };
}

const INITIAL_PLAYERS: PlayerSlot[] = [
  createEmptyPlayer(1),
  createEmptyPlayer(2),
  createEmptyPlayer(3),
  createEmptyPlayer(4),
];

// ============================================================================
// UTILIDADES
// ============================================================================

function formatLeaderLabel(leader: LeaderItem): string {
  return leader.persona ? `${leader.name} (${leader.persona})` : leader.name;
}

function formatEraShort(era: CivEra): string {
  if (era === "Edad Moderna") return "Moderna";
  return era;
}

function getPreviousCivId(player: PlayerSlot, era: CivEra): string | null {
  if (era === "Exploración") return player.civs.Antigüedad;
  if (era === "Edad Moderna") return player.civs.Exploración ?? player.civs.Antigüedad;
  return null;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function createInitialSlices(mode: WheelMode, ids: string[]): WheelSlice[] {
  if (mode === "leader") {
    return LEADERS_CATALOG.filter((l) => ids.includes(l.id)).map((l) => ({
      id: l.id,
      label: l.name,
      sublabel: l.persona,
    }));
  }
  return CIVS_CATALOG.filter((c) => ids.includes(c.id)).map((c) => ({
    id: c.id,
    label: c.name,
    sublabel: c.era,
  }));
}

/**
 * Normaliza entradas antiguas del historial (v1.0) al nuevo formato multi-era con desenlace y estrellas.
 */
function normalizeHistoryList(rawList: unknown[]): HistoryEntry[] {
  const result: HistoryEntry[] = [];
  for (const item of rawList) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.id !== "string" || typeof obj.dateIso !== "string") continue;
    if (!Array.isArray(obj.players)) continue;

    const normalizedPlayers: HistoryPlayerRecord[] = obj.players.map((rawP) => {
      const p = (rawP ?? {}) as Record<string, unknown>;
      const name = typeof p.name === "string" ? p.name : "Jugador";
      const leaderId = typeof p.leaderId === "string" ? p.leaderId : null;
      const leaderLabel = typeof p.leaderLabel === "string" ? p.leaderLabel : null;

      // Formato nuevo con mapa civs por era
      if (p.civs && typeof p.civs === "object") {
        const rawCivs = p.civs as Record<string, unknown>;
        const parseEraCiv = (key: CivEra) => {
          const val = rawCivs[key];
          if (val && typeof val === "object") {
            const cObj = val as Record<string, unknown>;
            if (typeof cObj.id === "string" && typeof cObj.label === "string") {
              return { id: cObj.id, label: cObj.label };
            }
          }
          return null;
        };

        const rawUnlocks =
          p.unlockedCivs && typeof p.unlockedCivs === "object"
            ? (p.unlockedCivs as Record<string, unknown>)
            : null;

        return {
          name,
          leaderId,
          leaderLabel,
          civs: {
            Antigüedad: parseEraCiv("Antigüedad"),
            Exploración: parseEraCiv("Exploración"),
            "Edad Moderna": parseEraCiv("Edad Moderna"),
          },
          unlockedCivs: {
            Exploración: Array.isArray(rawUnlocks?.Exploración)
              ? rawUnlocks.Exploración.filter((x): x is string => typeof x === "string")
              : [],
            "Edad Moderna": Array.isArray(rawUnlocks?.["Edad Moderna"])
              ? rawUnlocks["Edad Moderna"].filter((x): x is string => typeof x === "string")
              : [],
          },
          allowKeepPreviousCiv: Boolean(p.allowKeepPreviousCiv),
        };
      }

      // Migración de formato v1.0 (civId / civLabel)
      const legacyCivId = typeof p.civId === "string" ? p.civId : null;
      const legacyCivLabel = typeof p.civLabel === "string" ? p.civLabel : null;
      return {
        name,
        leaderId,
        leaderLabel,
        civs: {
          Antigüedad:
            legacyCivId && legacyCivLabel
              ? { id: legacyCivId, label: legacyCivLabel.replace(/\s*\(.*?\)\s*$/, "") }
              : null,
          Exploración: null,
          "Edad Moderna": null,
        },
      };
    });

    const era: CivEra =
      obj.currentEra === "Exploración" || obj.currentEra === "Edad Moderna"
        ? obj.currentEra
        : "Antigüedad";

    result.push({
      id: obj.id,
      dateIso: obj.dateIso,
      updatedAtIso: typeof obj.updatedAtIso === "string" ? obj.updatedAtIso : undefined,
      currentEra: era,
      outcomeNote: typeof obj.outcomeNote === "string" ? obj.outcomeNote : "",
      winnerName: typeof obj.winnerName === "string" ? obj.winnerName : "",
      stars: typeof obj.stars === "number" ? Math.max(0, Math.min(5, obj.stars)) : 0,
      players: normalizedPlayers,
    });
  }
  return result;
}

/**
 * Formatea la línea de progresión de un jugador:
 * Roy: Himiko (Reina de Wa) / Persia (Antigüedad) / España (Exploración) / México (Moderna)
 */
function formatPlayerLineageParts(record: HistoryPlayerRecord): string[] {
  const parts: string[] = [];
  if (record.leaderLabel) {
    parts.push(record.leaderLabel);
  }
  for (const era of ERAS_ORDER) {
    const civRec = record.civs[era];
    if (civRec) {
      parts.push(`${civRec.label} (${formatEraShort(era)})`);
    }
  }
  return parts;
}

/**
 * Copia texto al portapapeles de forma compatible con iframes y navegadores modernos.
 */
async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof document !== "undefined") {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (ok) return true;
    }
  } catch {
    // Continuar con fallback moderno
  }
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export default function App() {
  // --- Estado de colección y filtros ---
  const [enabledLeaderIds, setEnabledLeaderIds] = useState<string[]>(DEFAULT_LEADER_IDS);
  const [enabledCivIds, setEnabledCivIds] = useState<string[]>(DEFAULT_CIV_IDS);
  const [noRepeats, setNoRepeats] = useState<boolean>(true);
  const [excludeSameLeaderPersonas, setExcludeSameLeaderPersonas] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // --- Estado de partida actual, era y jugadores ---
  const [currentMatchId, setCurrentMatchId] = useState<string | null>(null);
  const [currentEra, setCurrentEra] = useState<CivEra>("Antigüedad");
  const [playerCount, setPlayerCount] = useState<number>(3);
  const [players, setPlayers] = useState<PlayerSlot[]>(INITIAL_PLAYERS);
  const [activePlayerId, setActivePlayerId] = useState<number>(1);
  const [wheelMode, setWheelMode] = useState<WheelMode>("leader");

  // --- Desenlace de la partida actual (editable para guardar en historial) ---
  const [matchOutcomeNote, setMatchOutcomeNote] = useState<string>("");
  const [matchWinnerName, setMatchWinnerName] = useState<string>("");
  const [matchStars, setMatchStars] = useState<number>(0);

  // --- Estado visual de la ruleta (congelamiento 100% preciso) ---
  const [wheelSlices, setWheelSlices] = useState<WheelSlice[]>(() =>
    createInitialSlices("leader", DEFAULT_LEADER_IDS)
  );
  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [isComboSequence, setIsComboSequence] = useState<boolean>(false);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState<{
    mode: WheelMode;
    playerId: number;
    itemId: string;
    era: CivEra;
  } | null>(null);

  // --- Modales, historial y edición de resultados ---
  const [catalogOpen, setCatalogOpen] = useState<boolean>(false);
  const [catalogTab, setCatalogTab] = useState<WheelMode>("leader");
  const [catalogSearch, setCatalogSearch] = useState<string>("");
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
  const [excludedLastMatch, setExcludedLastMatch] = useState<ExcludedMatchState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // --- Referencias (canvas, animación, audio) ---
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const comboTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastTickSliceRef = useRef<number>(-1);

  // --- Mapas rápidos ---
  const leaderMap = useMemo(() => {
    const map = new Map<string, LeaderItem>();
    for (const l of LEADERS_CATALOG) map.set(l.id, l);
    return map;
  }, []);

  const civMap = useMemo(() => {
    const map = new Map<string, CivItem>();
    for (const c of CIVS_CATALOG) map.set(c.id, c);
    return map;
  }, []);

  const civsByEra = useMemo(() => {
    return {
      Antigüedad: CIVS_CATALOG.filter((c) => c.era === "Antigüedad"),
      Exploración: CIVS_CATALOG.filter((c) => c.era === "Exploración"),
      "Edad Moderna": CIVS_CATALOG.filter((c) => c.era === "Edad Moderna"),
    };
  }, []);

  const activePlayers = useMemo(() => players.slice(0, playerCount), [players, playerCount]);
  const activePlayer = useMemo(
    () => activePlayers.find((p) => p.id === activePlayerId) ?? activePlayers[0],
    [activePlayers, activePlayerId]
  );

  // --- Toast helper ---
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  // --- Cargar fuente Cinzel + hidratar localStorage en cliente ---
  useEffect(() => {
    if (typeof document !== "undefined") {
      const linkId = "civ7wheel-cinzel-font";
      if (!document.getElementById(linkId)) {
        const link = document.createElement("link");
        link.id = linkId;
        link.rel = "stylesheet";
        link.href =
          "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&display=swap";
        document.head.appendChild(link);
      }
    }

    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const savedLeaders = window.localStorage.getItem(STORAGE_KEYS.ENABLED_LEADERS);
        const savedCivs = window.localStorage.getItem(STORAGE_KEYS.ENABLED_CIVS);
        const savedHistory = window.localStorage.getItem(STORAGE_KEYS.HISTORY);
        const savedSettings = window.localStorage.getItem(STORAGE_KEYS.SETTINGS);

        let loadedLeaders = DEFAULT_LEADER_IDS;
        if (savedLeaders) {
          const parsed = JSON.parse(savedLeaders);
          if (Array.isArray(parsed)) {
            const valid = parsed.filter(
              (id): id is string => typeof id === "string" && leaderMap.has(id)
            );
            loadedLeaders = valid;
            setEnabledLeaderIds(valid);
          }
        }

        if (savedCivs) {
          const parsed = JSON.parse(savedCivs);
          if (Array.isArray(parsed)) {
            const valid = parsed.filter(
              (id): id is string => typeof id === "string" && civMap.has(id)
            );
            setEnabledCivIds(valid);
          }
        }

        if (savedHistory) {
          const parsed = JSON.parse(savedHistory);
          if (Array.isArray(parsed)) {
            setHistory(normalizeHistoryList(parsed));
          }
        }

        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          if (typeof parsed.noRepeats === "boolean") setNoRepeats(parsed.noRepeats);
          if (typeof parsed.excludeSameLeaderPersonas === "boolean") {
            setExcludeSameLeaderPersonas(parsed.excludeSameLeaderPersonas);
          }
          if (typeof parsed.soundEnabled === "boolean") setSoundEnabled(parsed.soundEnabled);
        }

        setWheelSlices(createInitialSlices("leader", loadedLeaders));
      } catch {
        // Ignorar errores de almacenamiento corrupto o bloqueado
      } finally {
        setHydrated(true);
      }
    });

    return () => {
      cancelled = true;
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (comboTimerRef.current !== null) window.clearTimeout(comboTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, [leaderMap, civMap]);

  // --- Guardar cambios en localStorage tras hidratar ---
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.ENABLED_LEADERS, JSON.stringify(enabledLeaderIds));
    } catch {
      // Ignorar modo privado
    }
  }, [enabledLeaderIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.ENABLED_CIVS, JSON.stringify(enabledCivIds));
    } catch {
      // Ignorar modo privado
    }
  }, [enabledCivIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch {
      // Ignorar modo privado
    }
  }, [history, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.SETTINGS,
        JSON.stringify({ noRepeats, excludeSameLeaderPersonas, soundEnabled })
      );
    } catch {
      // Ignorar modo privado
    }
  }, [noRepeats, excludeSameLeaderPersonas, soundEnabled, hydrated]);

  // --- Audio Web API (sin archivos externos) ---
  const getAudioContext = useCallback((): AudioContext | null => {
    if (!soundEnabled || typeof window === "undefined") return null;
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === "suspended") {
        void audioCtxRef.current.resume();
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, [soundEnabled]);

  const playTickSound = useCallback(() => {
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.028);

      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.032);
    } catch {
      // Ignorar fallos de audio
    }
  }, [getAudioContext]);

  const playRevealSound = useCallback(() => {
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [392.0, 493.88, 587.33, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const start = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.055, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.55);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    } catch {
      // Ignorar fallos de audio
    }
  }, [getAudioContext]);

  // --- Calcular pool disponible para un modo, era, jugador y filtros opcionales ---
  const computeAvailableSlices = useCallback(
    (
      mode: WheelMode,
      targetPlayerId: number,
      currentPlayers: PlayerSlot[],
      options?: {
        overrideEra?: CivEra;
        excludeOwnPreviousId?: string | null;
        overrideCount?: number;
        overrideNoRepeats?: boolean;
        overrideExcludePersonas?: boolean;
        overrideExcludedMatch?: ExcludedMatchState | null;
        overrideEnabledLeaders?: string[];
        overrideEnabledCivs?: string[];
      }
    ): WheelSlice[] => {
      const era = options?.overrideEra ?? currentEra;
      const count = options?.overrideCount ?? playerCount;
      const useNoRepeats = options?.overrideNoRepeats ?? noRepeats;
      const useExcludePersonas =
        options?.overrideExcludePersonas ?? excludeSameLeaderPersonas;
      const excludedMatch =
        options && "overrideExcludedMatch" in options
          ? options.overrideExcludedMatch
          : excludedLastMatch;
      const activeLeaders = options?.overrideEnabledLeaders ?? enabledLeaderIds;
      const activeCivs = options?.overrideEnabledCivs ?? enabledCivIds;
      const excludeOwnPrev = options?.excludeOwnPreviousId;

      const activeList = currentPlayers.slice(0, count);
      const targetPlayer = activeList.find((p) => p.id === targetPlayerId);

      if (mode === "leader") {
        const takenLeaderIds = new Set<string>();
        const takenBaseIds = new Set<string>();

        if (useNoRepeats) {
          for (const p of activeList) {
            if (p.id === targetPlayerId) continue;
            if (p.leaderId) {
              takenLeaderIds.add(p.leaderId);
              const l = leaderMap.get(p.leaderId);
              if (l && useExcludePersonas) {
                takenBaseIds.add(l.baseId);
              }
            }
          }
        }

        const excludedFromHistory = new Set(excludedMatch?.leaderIds ?? []);

        const basePool = LEADERS_CATALOG.filter((l) => {
          if (!activeLeaders.includes(l.id)) return false;
          if (excludedFromHistory.has(l.id)) return false;
          if (useNoRepeats && takenLeaderIds.has(l.id)) return false;
          if (useNoRepeats && useExcludePersonas && takenBaseIds.has(l.baseId)) return false;
          return true;
        });

        const filtered =
          excludeOwnPrev && basePool.length > 1
            ? basePool.filter((l) => l.id !== excludeOwnPrev)
            : basePool;

        return filtered.map((l) => ({
          id: l.id,
          label: l.name,
          sublabel: l.persona,
        }));
      }

      // --- MODO CIVILIZACIONES ---
      // Civilizaciones ya tomadas por OTROS jugadores en la era activa
      const takenCivIds = new Set<string>();
      if (useNoRepeats) {
        for (const p of activeList) {
          if (p.id === targetPlayerId) continue;
          const pickedInEra = p.civs[era];
          if (pickedInEra) takenCivIds.add(pickedInEra);
        }
      }

      const excludedFromHistory = new Set(excludedMatch?.civIds ?? []);

      // 1) En ERA DE LA ANTIGÜEDAD: usa el catálogo global activado (comportamiento v1.0)
      if (era === "Antigüedad") {
        const basePool = CIVS_CATALOG.filter((c) => {
          if (!activeCivs.includes(c.id)) return false;
          if (excludedFromHistory.has(c.id)) return false;
          if (useNoRepeats && takenCivIds.has(c.id)) return false;
          return true;
        });

        const filtered =
          excludeOwnPrev && basePool.length > 1
            ? basePool.filter((c) => c.id !== excludeOwnPrev)
            : basePool;

        return filtered.map((c) => ({
          id: c.id,
          label: c.name,
          sublabel: c.era,
        }));
      }

      // 2) En EXPLORACIÓN o EDAD MODERNA: usa los desbloqueos individuales del jugador activo
      const unlockedForEra = targetPlayer?.unlockedCivs[era] ?? [];
      const eraCivs = civsByEra[era].filter((c) => {
        if (!unlockedForEra.includes(c.id)) return false;
        if (excludedFromHistory.has(c.id)) return false;
        if (useNoRepeats && takenCivIds.has(c.id)) return false;
        return true;
      });

      const slices: WheelSlice[] = eraCivs.map((c) => ({
        id: c.id,
        label: c.name,
        sublabel: c.era,
      }));

      // Opción opcional (desactivada por default) de conservar la civilización de la era anterior
      if (targetPlayer?.allowKeepPreviousCiv) {
        const prevCivId = getPreviousCivId(targetPlayer, era);
        if (prevCivId && !(useNoRepeats && takenCivIds.has(prevCivId))) {
          const prevCiv = civMap.get(prevCivId);
          if (prevCiv && !slices.some((s) => s.id === prevCiv.id)) {
            slices.push({
              id: prevCiv.id,
              label: prevCiv.name,
              sublabel: "Conservar",
            });
          }
        }
      }

      const filtered =
        excludeOwnPrev && slices.length > 1
          ? slices.filter((s) => s.id !== excludeOwnPrev)
          : slices;

      return filtered;
    },
    [
      currentEra,
      playerCount,
      noRepeats,
      excludeSameLeaderPersonas,
      enabledLeaderIds,
      enabledCivIds,
      excludedLastMatch,
      leaderMap,
      civMap,
      civsByEra,
    ]
  );

  // --- Regla de casa: orden sugerido de giro en Exploración / Edad Moderna (menos civs disponibles primero) ---
  const suggestedTurnOrder = useMemo(() => {
    if (currentEra === "Antigüedad") return [];
    const list = activePlayers.map((p) => {
      const availableCount = computeAvailableSlices("civ", p.id, players, {
        overrideEra: currentEra,
      }).length;
      const alreadyPicked = Boolean(p.civs[currentEra]);
      return {
        playerId: p.id,
        name: p.name,
        availableCount,
        alreadyPicked,
      };
    });

    // Primero los que aún no han girado en esta era, ordenados por menos opciones disponibles (> 0 primero)
    return list.sort((a, b) => {
      if (a.alreadyPicked !== b.alreadyPicked) return a.alreadyPicked ? 1 : -1;
      if (a.availableCount === 0 && b.availableCount > 0) return 1;
      if (b.availableCount === 0 && a.availableCount > 0) return -1;
      if (a.availableCount !== b.availableCount) return a.availableCount - b.availableCount;
      return a.playerId - b.playerId;
    });
  }, [currentEra, activePlayers, players, computeAvailableSlices]);

  // --- Mapa de civilizaciones ya tomadas por otros jugadores en la era actual ---
  const takenCivOwnerMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!noRepeats) return map;
    for (const p of activePlayers) {
      if (p.id === activePlayerId) continue;
      const picked = p.civs[currentEra];
      if (picked) map.set(picked, p.name);
    }
    return map;
  }, [activePlayers, activePlayerId, currentEra, noRepeats]);

  // --- Dibujar Canvas de la Ruleta ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 440;
    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = size / 2 - 12;
    const innerRadius = 36;

    ctx.clearRect(0, 0, size, size);

    // Anillo exterior metálico oscuro
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius + 6, 0, Math.PI * 2);
    ctx.fillStyle = "#0a0d12";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#c8a45d";
    ctx.stroke();

    const n = wheelSlices.length;

    if (n === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
      ctx.fillStyle = "#121720";
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 14px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Sin opciones disponibles", cx, cy - 10);
      ctx.fillStyle = "#64748b";
      ctx.font = "400 12px Inter, system-ui, sans-serif";
      ctx.fillText(
        currentEra !== "Antigüedad" && wheelMode === "civ"
          ? `Marca las civs desbloqueadas de ${activePlayer?.name ?? "este jugador"}`
          : "Activa más elementos en Catálogo",
        cx,
        cy + 14
      );
      return;
    }

    const sliceAngle = (Math.PI * 2) / n;

    for (let i = 0; i < n; i++) {
      const startAngle = rotation + i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const isWinner = winnerIndex === i && !isSpinning;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerRadius, startAngle, endAngle);
      ctx.closePath();

      if (isWinner) {
        const grad = ctx.createRadialGradient(cx, cy, innerRadius, cx, cy, outerRadius);
        grad.addColorStop(0, "#7a5c22");
        grad.addColorStop(0.55, "#b38c3d");
        grad.addColorStop(1, "#d8b468");
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = WHEEL_PALETTE[i % WHEEL_PALETTE.length];
      }
      ctx.fill();

      // Separadores finos
      ctx.lineWidth = isWinner ? 2.2 : 1;
      ctx.strokeStyle = isWinner ? "#f7e3b0" : "rgba(200, 164, 93, 0.28)";
      ctx.stroke();

      // Texto de la rebanada
      const midAngle = startAngle + sliceAngle / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(midAngle);

      const fontSize = n > 24 ? 9.5 : n > 16 ? 11 : n > 10 ? 12.5 : 14;
      const maxTextWidth = outerRadius - innerRadius - 26;
      const slice = wheelSlices[i];
      const displayText =
        slice.sublabel && n <= 16
          ? `${slice.label} (${slice.sublabel.split(" ")[0]})`
          : slice.label;

      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.font = `${isWinner ? "700" : "500"} ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = isWinner ? "#0a0d12" : "#e2e8f0";

      let trimmed = displayText;
      while (ctx.measureText(trimmed).width > maxTextWidth && trimmed.length > 4) {
        trimmed = `${trimmed.slice(0, -2)}…`;
      }

      ctx.fillText(trimmed, outerRadius - 14, 0);
      ctx.restore();
    }

    // Aro interior decorativo
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(200, 164, 93, 0.55)";
    ctx.stroke();

    // Medallón central
    ctx.beginPath();
    ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
    const centerGrad = ctx.createRadialGradient(cx, cy - 8, 4, cx, cy, innerRadius);
    centerGrad.addColorStop(0, "#1f2735");
    centerGrad.addColorStop(1, "#0a0d12");
    ctx.fillStyle = centerGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#c8a45d";
    ctx.stroke();

    // Emblema "VII" en el centro
    ctx.fillStyle = "#c8a45d";
    ctx.font = "700 15px Cinzel, 'Playfair Display', Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("VII", cx, cy + 1);
  }, [wheelSlices, rotation, winnerIndex, isSpinning, currentEra, wheelMode, activePlayer]);

  // --- Motor de giro con precisión 100% en la zona segura [25%, 75%] ---
  const executeSpin = useCallback(
    (
      mode: WheelMode,
      eraToAssign: CivEra,
      targetPlayerId: number,
      slicesToUse: WheelSlice[],
      onComplete?: (wonId: string) => void
    ) => {
      if (slicesToUse.length === 0) {
        showToast(
          mode === "leader"
            ? "No quedan Líderes disponibles en la ruleta."
            : eraToAssign !== "Antigüedad"
            ? `Marca las civs desbloqueadas de ${eraToAssign} para este jugador.`
            : "No quedan Civilizaciones disponibles en la ruleta."
        );
        setIsComboSequence(false);
        return;
      }

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      setWheelMode(mode);
      setWheelSlices(slicesToUse);
      setWinnerIndex(null);
      setIsSpinning(true);

      const n = slicesToUse.length;
      const sliceAngle = (Math.PI * 2) / n;

      // 1. Elegir índice ganador al azar
      const chosenIdx = Math.floor(Math.random() * n);

      // 2. Zona central segura [0.25, 0.75] dentro de la rebanada debajo de -Math.PI / 2
      const safeFraction = 0.25 + Math.random() * 0.5;
      const pointerAngle = -Math.PI / 2;
      const twoPi = Math.PI * 2;

      const rawTargetMod = pointerAngle - (chosenIdx + safeFraction) * sliceAngle;
      const targetMod = ((rawTargetMod % twoPi) + twoPi) % twoPi;

      const startRotation = rotationRef.current;
      const currentMod = ((startRotation % twoPi) + twoPi) % twoPi;
      const forwardDelta = (targetMod - currentMod + twoPi) % twoPi;

      const extraSpins = 5 + Math.floor(Math.random() * 3);
      const totalDelta = extraSpins * twoPi + forwardDelta;
      const finalRotation = startRotation + totalDelta;

      const durationMs = 3500 + Math.floor(Math.random() * 600);
      const startTime = performance.now();
      lastTickSliceRef.current = -1;

      const animate = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        const currentRot = startRotation + totalDelta * eased;

        rotationRef.current = currentRot;
        setRotation(currentRot);

        const relAngle = (((pointerAngle - currentRot) % twoPi) + twoPi) % twoPi;
        const sliceUnderPointer = Math.floor(relAngle / sliceAngle) % n;
        if (sliceUnderPointer !== lastTickSliceRef.current) {
          lastTickSliceRef.current = sliceUnderPointer;
          if (t < 0.99) playTickSound();
        }

        if (t < 1) {
          rafRef.current = window.requestAnimationFrame(animate);
        } else {
          rotationRef.current = finalRotation;
          setRotation(finalRotation);
          setIsSpinning(false);
          setWinnerIndex(chosenIdx);
          playRevealSound();

          const wonSlice = slicesToUse[chosenIdx];
          setPlayers((prev) =>
            prev.map((p) => {
              if (p.id !== targetPlayerId) return p;
              if (mode === "leader") {
                return { ...p, leaderId: wonSlice.id };
              }
              return {
                ...p,
                civs: {
                  ...p.civs,
                  [eraToAssign]: wonSlice.id,
                },
              };
            })
          );
          setLastResult({
            mode,
            playerId: targetPlayerId,
            itemId: wonSlice.id,
            era: eraToAssign,
          });

          if (onComplete) {
            onComplete(wonSlice.id);
          }
        }
      };

      rafRef.current = window.requestAnimationFrame(animate);
    },
    [playTickSound, playRevealSound, showToast]
  );

  // --- Acciones de giro ---
  const handleSpinCurrentMode = () => {
    if (isSpinning || isComboSequence) return;
    const pool = computeAvailableSlices(wheelMode, activePlayerId, players);
    executeSpin(wheelMode, currentEra, activePlayerId, pool);
  };

  const handleSpinCombo = () => {
    if (isSpinning || isComboSequence) return;
    const leaderPool = computeAvailableSlices("leader", activePlayerId, players, {
      overrideEra: "Antigüedad",
    });
    if (leaderPool.length === 0) {
      showToast("No quedan Líderes disponibles para el combo.");
      return;
    }

    setIsComboSequence(true);
    executeSpin("leader", "Antigüedad", activePlayerId, leaderPool, (wonLeaderId) => {
      const updatedPlayers = players.map((p) =>
        p.id === activePlayerId ? { ...p, leaderId: wonLeaderId } : p
      );

      comboTimerRef.current = window.setTimeout(() => {
        const civPool = computeAvailableSlices("civ", activePlayerId, updatedPlayers, {
          overrideEra: currentEra,
        });
        if (civPool.length === 0) {
          showToast("Líder asignado, pero no quedan Civilizaciones disponibles.");
          setIsComboSequence(false);
          return;
        }
        executeSpin("civ", currentEra, activePlayerId, civPool, () => {
          setIsComboSequence(false);
        });
      }, 1150);
    });
  };

  const handleReroll = (playerId: number, mode: WheelMode, eraOverride?: CivEra) => {
    if (isSpinning || isComboSequence) return;
    const targetEra = eraOverride ?? currentEra;
    setActivePlayerId(playerId);
    if (mode === "civ" && targetEra !== currentEra) {
      setCurrentEra(targetEra);
    }
    const target = players.find((p) => p.id === playerId);
    const previousId = mode === "leader" ? target?.leaderId : target?.civs[targetEra];
    const pool = computeAvailableSlices(mode, playerId, players, {
      overrideEra: targetEra,
      excludeOwnPreviousId: previousId,
    });
    executeSpin(mode, targetEra, playerId, pool);
  };

  const handleSwitchMode = (mode: WheelMode) => {
    if (isSpinning || isComboSequence) return;
    setWheelMode(mode);
    setWheelSlices(computeAvailableSlices(mode, activePlayerId, players));
    setWinnerIndex(null);
  };

  const handleSwitchEra = (era: CivEra) => {
    if (isSpinning || isComboSequence) return;
    setCurrentEra(era);
    // En Exploración y Edad Moderna solo se sortea Civilización
    const nextMode: WheelMode = era === "Antigüedad" ? wheelMode : "civ";
    setWheelMode(nextMode);
    setWheelSlices(
      computeAvailableSlices(nextMode, activePlayerId, players, { overrideEra: era })
    );
    setWinnerIndex(null);
  };

  const handleShuffle = () => {
    if (isSpinning || isComboSequence) return;
    const pool = computeAvailableSlices(wheelMode, activePlayerId, players);
    setWheelSlices(shuffleArray(pool));
    setWinnerIndex(null);
    showToast("Orden de la ruleta mezclado");
  };

  const handleSelectPlayer = (id: number) => {
    if (isSpinning || isComboSequence) return;
    setActivePlayerId(id);
    setWheelSlices(computeAvailableSlices(wheelMode, id, players));
    setWinnerIndex(null);
  };

  const handlePlayerCountChange = (count: number) => {
    if (isSpinning || isComboSequence) return;
    setPlayerCount(count);
    const nextActive = activePlayerId > count ? 1 : activePlayerId;
    setActivePlayerId(nextActive);
    setWheelSlices(
      computeAvailableSlices(wheelMode, nextActive, players, { overrideCount: count })
    );
    setWinnerIndex(null);
  };

  const handlePlayerNameChange = (id: number, name: string) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  };

  // --- Gestión de desbloqueos por jugador en Exploración / Edad Moderna ---
  const handleTogglePlayerUnlock = (playerId: number, era: ProgressionEra, civId: string) => {
    if (isSpinning || isComboSequence) return;
    const updatedPlayers = players.map((p) => {
      if (p.id !== playerId) return p;
      const currentList = p.unlockedCivs[era];
      const exists = currentList.includes(civId);
      const nextList = exists
        ? currentList.filter((id) => id !== civId)
        : [...currentList, civId];
      return {
        ...p,
        unlockedCivs: {
          ...p.unlockedCivs,
          [era]: nextList,
        },
      };
    });
    setPlayers(updatedPlayers);
    if (playerId === activePlayerId && currentEra === era && wheelMode === "civ") {
      setWheelSlices(computeAvailableSlices("civ", playerId, updatedPlayers, { overrideEra: era }));
      setWinnerIndex(null);
    }
  };

  const handleSetAllPlayerUnlocks = (playerId: number, era: ProgressionEra, all: boolean) => {
    if (isSpinning || isComboSequence) return;
    const nextIds = all ? civsByEra[era].map((c) => c.id) : [];
    const updatedPlayers = players.map((p) => {
      if (p.id !== playerId) return p;
      return {
        ...p,
        unlockedCivs: {
          ...p.unlockedCivs,
          [era]: nextIds,
        },
      };
    });
    setPlayers(updatedPlayers);
    if (playerId === activePlayerId && currentEra === era && wheelMode === "civ") {
      setWheelSlices(computeAvailableSlices("civ", playerId, updatedPlayers, { overrideEra: era }));
      setWinnerIndex(null);
    }
  };

  const handleToggleKeepPreviousCiv = (playerId: number, allow: boolean) => {
    if (isSpinning || isComboSequence) return;
    const updatedPlayers = players.map((p) =>
      p.id === playerId ? { ...p, allowKeepPreviousCiv: allow } : p
    );
    setPlayers(updatedPlayers);
    if (playerId === activePlayerId && wheelMode === "civ") {
      setWheelSlices(computeAvailableSlices("civ", playerId, updatedPlayers));
      setWinnerIndex(null);
    }
  };

  const handleNewMatch = () => {
    if (isSpinning || isComboSequence) return;
    const resetPlayers = players.map((p) => createEmptyPlayer(p.id, p.name));
    setPlayers(resetPlayers);
    setCurrentMatchId(null);
    setCurrentEra("Antigüedad");
    setWheelMode("leader");
    setMatchOutcomeNote("");
    setMatchWinnerName("");
    setMatchStars(0);
    setLastResult(null);
    setWheelSlices(
      computeAvailableSlices("leader", activePlayerId, resetPlayers, {
        overrideEra: "Antigüedad",
      })
    );
    setWinnerIndex(null);
    showToast("Nueva partida iniciada desde la Antigüedad");
  };

  // --- Construir registros de jugadores para Historial / Copiar ---
  const buildPlayerRecords = useCallback((): HistoryPlayerRecord[] => {
    return activePlayers.map((p) => {
      const leader = p.leaderId ? leaderMap.get(p.leaderId) : null;
      const makeEraRec = (era: CivEra) => {
        const cid = p.civs[era];
        if (!cid) return null;
        const civ = civMap.get(cid);
        return civ ? { id: civ.id, label: civ.name } : null;
      };
      return {
        name: p.name,
        leaderId: p.leaderId,
        leaderLabel: leader ? formatLeaderLabel(leader) : null,
        civs: {
          Antigüedad: makeEraRec("Antigüedad"),
          Exploración: makeEraRec("Exploración"),
          "Edad Moderna": makeEraRec("Edad Moderna"),
        },
        unlockedCivs: {
          Exploración: [...p.unlockedCivs.Exploración],
          "Edad Moderna": [...p.unlockedCivs["Edad Moderna"]],
        },
        allowKeepPreviousCiv: p.allowKeepPreviousCiv,
      };
    });
  }, [activePlayers, leaderMap, civMap]);

  // --- Copiar resumen para WhatsApp / Discord ---
  const handleCopySummary = async () => {
    const records = buildPlayerRecords();
    const lines: string[] = [
      `🏛️ *Civilization VII — Partida (${currentEra})*`,
      "",
    ];

    for (const r of records) {
      const parts = formatPlayerLineageParts(r);
      lines.push(`• *${r.name}*: ${parts.length > 0 ? parts.join(" / ") : "Pendiente"}`);
    }

    if (matchOutcomeNote.trim() || matchWinnerName.trim() || matchStars > 0) {
      lines.push("");
      const starsStr = matchStars > 0 ? " " + "★".repeat(matchStars) : "";
      const winnerStr = matchWinnerName.trim() ? ` [${matchWinnerName.trim()}]` : "";
      lines.push(`📌 Resultado: ${matchOutcomeNote.trim() || "Registrado"}${winnerStr}${starsStr}`);
    }

    const ok = await copyTextSafe(lines.join("\n"));
    showToast(
      ok
        ? "Resumen copiado para WhatsApp / Discord"
        : "No se pudo copiar al portapapeles"
    );
  };

  // --- Historial de Partidas (Guardar / Actualizar / Continuar / Editar resultado) ---
  const handleSaveMatch = () => {
    const hasAnyPick = activePlayers.some(
      (p) => p.leaderId || p.civs.Antigüedad || p.civs.Exploración || p.civs["Edad Moderna"]
    );
    if (!hasAnyPick) {
      showToast("Sortea al menos un Líder o Civilización antes de guardar");
      return;
    }

    const nowIso = new Date().toISOString();
    const records = buildPlayerRecords();

    if (currentMatchId && history.some((h) => h.id === currentMatchId)) {
      setHistory((prev) =>
        prev.map((h) =>
          h.id === currentMatchId
            ? {
                ...h,
                updatedAtIso: nowIso,
                currentEra,
                outcomeNote: matchOutcomeNote.trim(),
                winnerName: matchWinnerName.trim(),
                stars: matchStars,
                players: records,
              }
            : h
        )
      );
      showToast("Partida actualizada en el historial");
      return;
    }

    const newId = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const entry: HistoryEntry = {
      id: newId,
      dateIso: nowIso,
      currentEra,
      outcomeNote: matchOutcomeNote.trim(),
      winnerName: matchWinnerName.trim(),
      stars: matchStars,
      players: records,
    };

    setCurrentMatchId(newId);
    setHistory((prev) => [entry, ...prev].slice(0, 40));
    showToast("Partida guardada en el historial");
  };

  const handleContinueFromHistory = (entry: HistoryEntry, targetEra?: CivEra) => {
    if (isSpinning || isComboSequence) return;
    const count = Math.max(1, Math.min(4, entry.players.length));
    const nextEra = targetEra ?? entry.currentEra;

    const loadedPlayers: PlayerSlot[] = [1, 2, 3, 4].map((slotId) => {
      const rec = entry.players[slotId - 1];
      if (!rec) return createEmptyPlayer(slotId);
      return {
        id: slotId,
        name: rec.name,
        leaderId: rec.leaderId,
        civs: {
          Antigüedad: rec.civs.Antigüedad?.id ?? null,
          Exploración: rec.civs.Exploración?.id ?? null,
          "Edad Moderna": rec.civs["Edad Moderna"]?.id ?? null,
        },
        unlockedCivs: {
          Exploración: rec.unlockedCivs?.Exploración ?? [],
          "Edad Moderna": rec.unlockedCivs?.["Edad Moderna"] ?? [],
        },
        allowKeepPreviousCiv: Boolean(rec.allowKeepPreviousCiv),
      };
    });

    const nextMode: WheelMode = nextEra === "Antigüedad" ? "leader" : "civ";
    setCurrentMatchId(entry.id);
    setPlayerCount(count);
    setPlayers(loadedPlayers);
    setActivePlayerId(1);
    setCurrentEra(nextEra);
    setWheelMode(nextMode);
    setMatchOutcomeNote(entry.outcomeNote);
    setMatchWinnerName(entry.winnerName);
    setMatchStars(entry.stars);
    setLastResult(null);
    setWheelSlices(
      computeAvailableSlices(nextMode, 1, loadedPlayers, {
        overrideEra: nextEra,
        overrideCount: count,
      })
    );
    setWinnerIndex(null);
    setHistoryOpen(false);
    showToast(`Partida cargada en ${nextEra}`);
  };

  const handleUpdateHistoryMeta = (
    id: string,
    patch: Partial<Pick<HistoryEntry, "outcomeNote" | "winnerName" | "stars">>
  ) => {
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
    if (id === currentMatchId) {
      if (patch.outcomeNote !== undefined) setMatchOutcomeNote(patch.outcomeNote);
      if (patch.winnerName !== undefined) setMatchWinnerName(patch.winnerName);
      if (patch.stars !== undefined) setMatchStars(patch.stars);
    }
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (currentMatchId === id) setCurrentMatchId(null);
    if (editingHistoryId === id) setEditingHistoryId(null);
  };

  const handleToggleExcludeLastMatch = () => {
    if (isSpinning || isComboSequence) return;
    if (excludedLastMatch) {
      setExcludedLastMatch(null);
      setWheelSlices(
        computeAvailableSlices(wheelMode, activePlayerId, players, {
          overrideExcludedMatch: null,
        })
      );
      setWinnerIndex(null);
      showToast("Picks de la última partida restaurados");
      return;
    }
    if (history.length === 0) {
      showToast("Aún no hay partidas guardadas en el historial");
      return;
    }
    const latest = history[0];
    const leaderIds = latest.players
      .map((p) => p.leaderId)
      .filter((id): id is string => Boolean(id));
    const civIds: string[] = [];
    for (const p of latest.players) {
      for (const era of ERAS_ORDER) {
        const c = p.civs[era];
        if (c && !civIds.includes(c.id)) civIds.push(c.id);
      }
    }

    const nextExcluded = { leaderIds, civIds };
    setExcludedLastMatch(nextExcluded);
    setWheelSlices(
      computeAvailableSlices(wheelMode, activePlayerId, players, {
        overrideExcludedMatch: nextExcluded,
      })
    );
    setWinnerIndex(null);
    showToast(`Excluidos ${leaderIds.length} líderes y ${civIds.length} civs de la última partida`);
  };

  // --- Aplicar cambios del catálogo y actualizar la ruleta ---
  const applyCatalogAndSync = (nextLeaders: string[], nextCivs: string[]) => {
    setEnabledLeaderIds(nextLeaders);
    setEnabledCivIds(nextCivs);
    if (!isSpinning && !isComboSequence) {
      setWheelSlices(
        computeAvailableSlices(wheelMode, activePlayerId, players, {
          overrideEnabledLeaders: nextLeaders,
          overrideEnabledCivs: nextCivs,
        })
      );
      setWinnerIndex(null);
    }
  };

  // --- Filtros del catálogo ---
  const filteredCatalogLeaders = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return LEADERS_CATALOG;
    return LEADERS_CATALOG.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        (l.persona && l.persona.toLowerCase().includes(q)) ||
        l.attributes.some((a) => a.toLowerCase().includes(q)) ||
        l.source.toLowerCase().includes(q)
    );
  }, [catalogSearch]);

  const filteredCatalogCivs = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return CIVS_CATALOG;
    return CIVS_CATALOG.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.era.toLowerCase().includes(q) ||
        c.attributes.some((a) => a.toLowerCase().includes(q)) ||
        c.source.toLowerCase().includes(q)
    );
  }, [catalogSearch]);

  // --- Datos para la tarjeta de resultado destacada ---
  const activeLeader = activePlayer?.leaderId ? leaderMap.get(activePlayer.leaderId) ?? null : null;
  const activeEraCivId = activePlayer?.civs[currentEra] ?? null;
  const activeCiv = activeEraCivId ? civMap.get(activeEraCivId) ?? null : null;
  const lastWonLeader =
    lastResult?.mode === "leader" ? leaderMap.get(lastResult.itemId) ?? null : null;
  const lastWonCiv = lastResult?.mode === "civ" ? civMap.get(lastResult.itemId) ?? null : null;

  const displayLeader = activeLeader ?? lastWonLeader;
  const displayCiv = activeCiv ?? lastWonCiv;

  const activePlayerPrevCivId = activePlayer ? getPreviousCivId(activePlayer, currentEra) : null;
  const activePlayerPrevCiv = activePlayerPrevCivId
    ? civMap.get(activePlayerPrevCivId) ?? null
    : null;

  const serifStyle = { fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif" };

  return (
    <div
      className="min-h-screen w-full text-slate-100 px-4 py-6 md:px-8 md:py-8"
      style={{
        background:
          "radial-gradient(circle at top center, #141b26 0%, #0a0d12 55%, #07090d 100%)",
      }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {/* ================================================================
            BARRA SUPERIOR
        ================================================================ */}
        <header className="flex flex-col gap-4 border-b border-[#c8a45d]/25 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <a
              href="/apps/juegos"
              onClick={(e) => {
                if (typeof window !== "undefined" && window.location.pathname === "/") {
                  e.preventDefault();
                  showToast("Enlace configurado para /apps/juegos");
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase text-slate-400 transition hover:text-[#c8a45d]"
            >
              <span>←</span>
              <span>Volver a Juegos</span>
            </a>
            <h1
              className="text-2xl font-semibold tracking-wide text-[#e5cc95] sm:text-3xl"
              style={serifStyle}
            >
              Civilization VII · Ruleta de Partida
            </h1>
            <p className="text-xs text-slate-400 sm:text-sm">
              Sorteo sin repeticiones para 1 a 4 jugadores · Progresión por Eras (Antigüedad → Exploración → Moderna).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              className="rounded-lg border border-[#c8a45d]/30 bg-[#121720] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-[#c8a45d] hover:text-[#e5cc95]"
              title={soundEnabled ? "Silenciar audio" : "Activar audio"}
            >
              {soundEnabled ? "🔊 Audio" : "🔇 Silencio"}
            </button>

            <button
              type="button"
              onClick={() => {
                setCatalogTab(wheelMode);
                setCatalogOpen(true);
              }}
              className="rounded-lg border border-[#c8a45d]/45 bg-[#121720] px-3.5 py-2 text-xs font-medium text-[#e5cc95] transition hover:bg-[#1a2230]"
            >
              ⚙ Catálogo ({enabledLeaderIds.length} L · {enabledCivIds.length} C)
            </button>

            <button
              type="button"
              onClick={() => setHistoryOpen((v) => !v)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                historyOpen
                  ? "border-[#c8a45d] bg-[#c8a45d]/15 text-[#f3dfb0]"
                  : "border-[#c8a45d]/30 bg-[#121720] text-slate-300 hover:border-[#c8a45d]/60"
              }`}
            >
              📜 Historial ({history.length})
            </button>
          </div>
        </header>

        {/* Notificación flotante discreta */}
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#c8a45d]/60 bg-[#121720]/95 px-4 py-2.5 text-xs font-medium text-[#f3dfb0] shadow-xl">
            {toastMessage}
          </div>
        )}

        {/* ================================================================
            PANEL DESPLEGABLE DE HISTORIAL DE PARTIDAS
        ================================================================ */}
        {historyOpen && (
          <section className="rounded-xl border border-[#c8a45d]/30 bg-[#121720]/95 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#e5cc95]" style={serifStyle}>
                  Historial de Partidas
                </h2>
                <p className="text-xs text-slate-400">
                  Continúa partidas en Exploración o Edad Moderna, registra qué ocurrió y marca victorias con estrellas.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleToggleExcludeLastMatch}
                  disabled={history.length === 0 && !excludedLastMatch}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
                    excludedLastMatch
                      ? "border-amber-400/70 bg-amber-500/15 text-amber-200"
                      : "border-[#c8a45d]/40 bg-[#0a0d12] text-[#e5cc95] hover:border-[#c8a45d]"
                  }`}
                >
                  {excludedLastMatch
                    ? "✕ Quitar exclusión de última partida"
                    : "🚫 Excluir picks de la última partida"}
                </button>
                <button
                  type="button"
                  onClick={handleSaveMatch}
                  className="rounded-lg border border-[#c8a45d]/60 bg-[#c8a45d]/15 px-3 py-1.5 text-xs font-semibold text-[#f3dfb0] transition hover:bg-[#c8a45d]/25"
                >
                  {currentMatchId ? "↻ Actualizar Partida Activa" : "+ Guardar Partida Actual"}
                </button>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="rounded-lg border border-slate-800 bg-[#0a0d12]/70 p-4 text-center text-xs text-slate-400">
                Todavía no has guardado ninguna partida. Sortea los combos y presiona &ldquo;Guardar Partida Actual&rdquo;.
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {history.map((entry, idx) => {
                  const formattedDate = new Date(entry.dateIso).toLocaleDateString("es-MX", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  const isActiveLoaded = entry.id === currentMatchId;
                  const isEditing = editingHistoryId === entry.id;

                  return (
                    <div
                      key={entry.id}
                      className={`rounded-xl border p-3.5 space-y-3 ${
                        isActiveLoaded
                          ? "border-[#c8a45d]/70 bg-[#17202e]/90"
                          : "border-slate-800 bg-[#0a0d12]/80"
                      }`}
                    >
                      {/* Encabezado del registro */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-[#c8a45d]">
                            {idx === 0 ? "Última · " : ""}
                            {formattedDate}
                          </span>
                          <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-300">
                            {entry.currentEra}
                          </span>
                          {isActiveLoaded && (
                            <span className="rounded bg-[#c8a45d]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#f3dfb0]">
                              En curso
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteHistory(entry.id)}
                          className="text-[11px] text-slate-500 transition hover:text-rose-400"
                          title="Eliminar registro"
                        >
                          Eliminar
                        </button>
                      </div>

                      {/* Progresión completa por jugador */}
                      <ul className="space-y-1.5 text-xs">
                        {entry.players.map((p, pIdx) => {
                          const lineage = formatPlayerLineageParts(p);
                          return (
                            <li key={pIdx} className="leading-relaxed text-slate-300">
                              <span className="font-semibold text-slate-100">{p.name}:</span>{" "}
                              {lineage.length > 0 ? (
                                lineage.map((seg, sIdx) => (
                                  <React.Fragment key={sIdx}>
                                    {sIdx > 0 && <span className="text-slate-600"> / </span>}
                                    <span className={sIdx === 0 ? "text-[#e5cc95]" : "text-slate-200"}>
                                      {seg}
                                    </span>
                                  </React.Fragment>
                                ))
                              ) : (
                                <span className="text-slate-500">—</span>
                              )}
                            </li>
                          );
                        })}
                      </ul>

                      {/* Desenlace, Ganador y Estrellas */}
                      {(entry.outcomeNote || entry.winnerName || entry.stars > 0) && !isEditing && (
                        <div className="rounded-lg border border-[#c8a45d]/25 bg-[#121720]/90 px-3 py-2 text-xs space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-medium text-slate-200">
                              {entry.outcomeNote || "Resultado registrado"}
                            </span>
                            {entry.stars > 0 && (
                              <span className="tracking-widest text-amber-400" aria-label={`${entry.stars} estrellas`}>
                                {"★".repeat(entry.stars)}
                                <span className="text-slate-700">{"★".repeat(5 - entry.stars)}</span>
                              </span>
                            )}
                          </div>
                          {entry.winnerName && (
                            <div className="text-[11px] text-[#e5cc95]">
                              🏆 Ganador: {entry.winnerName}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Editor inline del desenlace */}
                      {isEditing && (
                        <div className="rounded-lg border border-[#c8a45d]/35 bg-[#121720] p-3 space-y-2.5 text-xs">
                          <div className="flex flex-wrap gap-1">
                            {OUTCOME_PRESETS.map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() =>
                                  handleUpdateHistoryMeta(entry.id, { outcomeNote: preset })
                                }
                                className="rounded border border-slate-700 bg-[#0a0d12] px-2 py-0.5 text-[10px] text-slate-300 hover:border-[#c8a45d] hover:text-[#e5cc95]"
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            value={entry.outcomeNote}
                            onChange={(e) =>
                              handleUpdateHistoryMeta(entry.id, { outcomeNote: e.target.value })
                            }
                            placeholder="¿Qué sucedió? (ej. Victoria económica ROY, archivo corrupto...)"
                            className="w-full rounded-md border border-slate-700 bg-[#0a0d12] px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-[#c8a45d]"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <input
                              type="text"
                              value={entry.winnerName}
                              onChange={(e) =>
                                handleUpdateHistoryMeta(entry.id, { winnerName: e.target.value })
                              }
                              placeholder="Ganador (ej. Roy, IA...)"
                              className="w-40 rounded-md border border-slate-700 bg-[#0a0d12] px-2.5 py-1 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-[#c8a45d]"
                            />
                            <div className="flex items-center gap-1">
                              <span className="text-[11px] text-slate-400 mr-1">Estrellas:</span>
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() =>
                                    handleUpdateHistoryMeta(entry.id, {
                                      stars: entry.stars === star ? 0 : star,
                                    })
                                  }
                                  className={`text-base leading-none transition ${
                                    star <= entry.stars
                                      ? "text-amber-400"
                                      : "text-slate-600 hover:text-amber-300"
                                  }`}
                                  title={`${star} estrellas`}
                                >
                                  ★
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Acciones del registro: Continuar en Era o Editar resultado */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleContinueFromHistory(entry, "Exploración")}
                            className="rounded-md border border-[#c8a45d]/45 bg-[#1a2230] px-2.5 py-1 text-[11px] font-medium text-[#f3dfb0] transition hover:border-[#c8a45d]"
                          >
                            ▶ Exploración
                          </button>
                          <button
                            type="button"
                            onClick={() => handleContinueFromHistory(entry, "Edad Moderna")}
                            className="rounded-md border border-[#c8a45d]/35 bg-[#0a0d12] px-2.5 py-1 text-[11px] font-medium text-[#e5cc95] transition hover:border-[#c8a45d]"
                          >
                            ▶ Moderna
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setEditingHistoryId(isEditing ? null : entry.id)}
                          className="rounded-md border border-slate-700 bg-[#0a0d12] px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-[#c8a45d]/60 hover:text-[#e5cc95]"
                        >
                          {isEditing ? "✓ Listo" : "★ Resultado / Nota"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ================================================================
            CONTENIDO PRINCIPAL EN UNA SOLA PANTALLA
        ================================================================ */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* --------------------------------------------------------------
              COLUMNA IZQUIERDA (7 cols): RULETA + DESBLOQUEOS ERA + DETALLE
          -------------------------------------------------------------- */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-[#c8a45d]/30 bg-[#121720]/90 p-4 sm:p-6 space-y-5">
              {/* Barra de Progresión de Era de la Partida */}
              <div className="flex flex-col gap-2.5 border-b border-slate-800/90 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex rounded-lg border border-[#c8a45d]/30 bg-[#0a0d12] p-1">
                  {ERAS_ORDER.map((era, idx) => (
                    <button
                      key={era}
                      type="button"
                      disabled={isSpinning || isComboSequence}
                      onClick={() => handleSwitchEra(era)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                        currentEra === era
                          ? "bg-[#c8a45d] text-[#0a0d12]"
                          : "text-slate-400 hover:text-slate-100"
                      }`}
                    >
                      {idx === 0 ? "I. " : idx === 1 ? "II. " : "III. "}
                      {formatEraShort(era)}
                    </button>
                  ))}
                </div>

                {currentMatchId && (
                  <span className="text-[11px] font-medium text-[#c8a45d]">
                    ● Partida vinculada al historial
                  </span>
                )}
              </div>

              {/* Controles superiores de la ruleta */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                {/* Selector Líderes / Civilizaciones */}
                <div className="inline-flex rounded-lg border border-[#c8a45d]/30 bg-[#0a0d12] p-1">
                  <button
                    type="button"
                    disabled={isSpinning || isComboSequence}
                    onClick={() => handleSwitchMode("leader")}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                      wheelMode === "leader"
                        ? "bg-[#c8a45d] text-[#0a0d12]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Líderes
                  </button>
                  <button
                    type="button"
                    disabled={isSpinning || isComboSequence}
                    onClick={() => handleSwitchMode("civ")}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                      wheelMode === "civ"
                        ? "bg-[#c8a45d] text-[#0a0d12]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Civs · {formatEraShort(currentEra)}
                  </button>
                </div>

                {/* Indicador de jugador activo + Shuffle */}
                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <span className="text-xs text-slate-400">
                    Turno:{" "}
                    <strong className="text-[#e5cc95]">{activePlayer?.name}</strong>
                  </span>
                  <button
                    type="button"
                    disabled={isSpinning || isComboSequence}
                    onClick={handleShuffle}
                    className="rounded-lg border border-slate-700 bg-[#0a0d12] px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-[#c8a45d]/60 hover:text-[#e5cc95] disabled:opacity-40"
                    title="Mezclar posiciones en la ruleta"
                  >
                    🔀 Mezclar
                  </button>
                </div>
              </div>

              {/* Aviso si la última partida está excluida */}
              {excludedLastMatch && (
                <div className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                  <span>
                    Excluyendo temporalmente los picks de la última partida guardada.
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleExcludeLastMatch}
                    className="ml-3 underline hover:text-white"
                  >
                    Restaurar
                  </button>
                </div>
              )}

              {/* Canvas de la ruleta con flecha superior fija */}
              <div className="relative mx-auto flex w-full max-w-[440px] items-center justify-center pt-3">
                {/* Puntero dorado superior (-Math.PI / 2) */}
                <div
                  className="pointer-events-none absolute top-0 left-1/2 z-20 -translate-x-1/2"
                  aria-hidden="true"
                >
                  <svg width="28" height="28" viewBox="0 0 28 28">
                    <polygon
                      points="14,26 4,4 24,4"
                      fill="#e5cc95"
                      stroke="#0a0d12"
                      strokeWidth="2.2"
                    />
                  </svg>
                </div>

                <canvas
                  ref={canvasRef}
                  className="h-auto w-full max-w-[420px] rounded-full shadow-2xl"
                  style={{ aspectRatio: "1 / 1" }}
                />
              </div>

              {/* Botones de acción principales */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  disabled={isSpinning || isComboSequence || wheelSlices.length === 0}
                  onClick={handleSpinCurrentMode}
                  className="flex-1 rounded-xl border border-[#c8a45d] bg-[#c8a45d] px-5 py-3 text-sm font-semibold text-[#0a0d12] transition hover:bg-[#d8b770] disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none sm:min-w-[210px]"
                >
                  {isSpinning
                    ? "Girando..."
                    : wheelMode === "leader"
                    ? "Girar Líder"
                    : `Girar Civ (${formatEraShort(currentEra)})`}
                </button>

                {currentEra === "Antigüedad" && (
                  <button
                    type="button"
                    disabled={isSpinning || isComboSequence}
                    onClick={handleSpinCombo}
                    className="flex-1 rounded-xl border border-[#c8a45d]/70 bg-[#1a2230] px-5 py-3 text-sm font-semibold text-[#f3dfb0] transition hover:border-[#c8a45d] hover:bg-[#232d40] disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none sm:min-w-[230px]"
                  >
                    {isComboSequence
                      ? "Sorteando Combo..."
                      : "✦ Sortear Combo (Líder + Civ)"}
                  </button>
                )}
              </div>
            </div>

            {/* ==============================================================
                PANEL DE DESBLOQUEOS POR JUGADOR (SOLO EN EXPLORACIÓN / MODERNA)
            ============================================================== */}
            {currentEra !== "Antigüedad" && activePlayer && (
              <div className="rounded-2xl border border-[#c8a45d]/35 bg-[#121720]/95 p-4 sm:p-5 space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#e5cc95]" style={serifStyle}>
                      Desbloqueos de {currentEra} · {activePlayer.name}
                    </h2>
                    <p className="text-xs text-slate-400">
                      Marca únicamente las civilizaciones que desbloqueó este jugador. Las ya tomadas por otros se excluyen solas.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isSpinning || isComboSequence}
                      onClick={() => handleSetAllPlayerUnlocks(activePlayer.id, currentEra, true)}
                      className="rounded-md border border-slate-700 bg-[#0a0d12] px-2.5 py-1 text-[11px] text-slate-300 hover:border-[#c8a45d]/60 hover:text-[#e5cc95]"
                    >
                      Todas
                    </button>
                    <button
                      type="button"
                      disabled={isSpinning || isComboSequence}
                      onClick={() => handleSetAllPlayerUnlocks(activePlayer.id, currentEra, false)}
                      className="rounded-md border border-slate-800 bg-[#0a0d12] px-2.5 py-1 text-[11px] text-slate-400 hover:text-rose-300"
                    >
                      Limpiar
                    </button>
                  </div>
                </div>

                {/* Regla de casa: Orden de giro sugerido (quien menos civs disponibles tiene gira primero) */}
                {suggestedTurnOrder.length > 0 && (
                  <div className="rounded-xl border border-slate-800 bg-[#0a0d12]/80 px-3 py-2.5 space-y-1.5">
                    <div className="text-[11px] font-medium text-[#c8a45d]">
                      ⚖ Orden sugerido de giro (menos opciones disponibles primero):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {suggestedTurnOrder.map((item, idx) => (
                        <button
                          key={item.playerId}
                          type="button"
                          disabled={isSpinning || isComboSequence}
                          onClick={() => handleSelectPlayer(item.playerId)}
                          className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
                            item.playerId === activePlayerId
                              ? "border-[#c8a45d] bg-[#c8a45d]/15 text-[#f3dfb0] font-semibold"
                              : item.alreadyPicked
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300/80"
                              : "border-slate-800 bg-[#121720] text-slate-300 hover:border-slate-600"
                          }`}
                        >
                          {idx + 1}. {item.name}{" "}
                          <span className="opacity-75">
                            ({item.alreadyPicked ? "✓ listo" : `${item.availableCount} disp.`})
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Checklist de Civilizaciones de la Era */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {civsByEra[currentEra].map((civ) => {
                    const isUnlocked = activePlayer.unlockedCivs[currentEra].includes(civ.id);
                    const takenBy = takenCivOwnerMap.get(civ.id);

                    return (
                      <button
                        key={civ.id}
                        type="button"
                        disabled={isSpinning || isComboSequence}
                        onClick={() => handleTogglePlayerUnlock(activePlayer.id, currentEra, civ.id)}
                        className={`flex flex-col items-start rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                          takenBy
                            ? "border-slate-800/70 bg-[#0a0d12]/40 text-slate-500 line-through"
                            : isUnlocked
                            ? "border-[#c8a45d]/70 bg-[#1a2333] text-[#f3dfb0]"
                            : "border-slate-800 bg-[#0a0d12]/70 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span className="font-medium truncate">{civ.name}</span>
                          {!takenBy && isUnlocked && (
                            <span className="text-[10px] text-[#c8a45d]">✓</span>
                          )}
                        </div>
                        {takenBy ? (
                          <span className="text-[10px] no-underline text-rose-400/90">
                            Tomada ({takenBy})
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500">
                            {civ.attributes.join(" · ")}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Opción desactivada por default para permitir conservar la Civ de la era anterior */}
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0a0d12]/70 px-3 py-2.5 text-xs">
                  <span className="text-slate-300">
                    Habilitar opción de conservar Civ anterior en la ruleta{" "}
                    <span className="text-slate-500">
                      ({activePlayerPrevCiv ? activePlayerPrevCiv.name : "sin civ previa"})
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    disabled={!activePlayerPrevCiv || isSpinning || isComboSequence}
                    checked={activePlayer.allowKeepPreviousCiv}
                    onChange={(e) =>
                      handleToggleKeepPreviousCiv(activePlayer.id, e.target.checked)
                    }
                    className="h-4 w-4 accent-[#c8a45d] disabled:opacity-40"
                  />
                </label>
              </div>
            )}

            {/* Tarjeta de Resultado Detallado del Jugador Activo */}
            <div className="rounded-2xl border border-[#c8a45d]/30 bg-[#121720]/90 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h2
                  className="text-sm font-semibold tracking-wide text-[#e5cc95]"
                  style={serifStyle}
                >
                  Detalle de Selección · {activePlayer?.name}
                </h2>
                <span className="text-[11px] uppercase tracking-wider text-slate-500">
                  {currentEra}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Tarjeta de Líder */}
                <div className="rounded-xl border border-slate-800 bg-[#0a0d12]/80 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-[#c8a45d]">
                        Líder
                      </span>
                      <h3 className="text-base font-semibold text-slate-100" style={serifStyle}>
                        {displayLeader ? displayLeader.name : "Sin asignar"}
                      </h3>
                      {displayLeader?.persona && (
                        <div className="text-xs text-[#e5cc95]/90">
                          Persona: {displayLeader.persona}
                        </div>
                      )}
                    </div>
                    {displayLeader && (
                      <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
                        {displayLeader.source}
                      </span>
                    )}
                  </div>

                  {displayLeader ? (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {displayLeader.attributes.map((attr) => (
                          <span
                            key={attr}
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${ATTRIBUTE_STYLES[attr]}`}
                          >
                            {attr}
                          </span>
                        ))}
                      </div>
                      <div className="text-xs leading-relaxed text-slate-300">
                        <strong className="text-slate-100">{displayLeader.abilityTitle}:</strong>{" "}
                        {displayLeader.abilitySummary}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-500">
                      Gira la ruleta en modo Líderes o usa &ldquo;Sortear Combo&rdquo;.
                    </div>
                  )}
                </div>

                {/* Tarjeta de Civilización */}
                <div className="rounded-xl border border-slate-800 bg-[#0a0d12]/80 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-[#c8a45d]">
                        Civilización ({formatEraShort(currentEra)})
                      </span>
                      <h3 className="text-base font-semibold text-slate-100" style={serifStyle}>
                        {displayCiv ? displayCiv.name : "Sin asignar"}
                      </h3>
                      {displayCiv && (
                        <div className="text-xs text-[#e5cc95]/90">Era: {displayCiv.era}</div>
                      )}
                    </div>
                    {displayCiv && (
                      <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
                        {displayCiv.source}
                      </span>
                    )}
                  </div>

                  {displayCiv ? (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {displayCiv.attributes.map((attr) => (
                          <span
                            key={attr}
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${ATTRIBUTE_STYLES[attr]}`}
                          >
                            {attr}
                          </span>
                        ))}
                      </div>
                      <div className="text-xs leading-relaxed text-slate-300">
                        {displayCiv.abilitySummary}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-500">
                      Gira la ruleta para asignar la civilización de {currentEra}.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* --------------------------------------------------------------
              COLUMNA DERECHA (5 cols): MODO PARTIDA CON AMIGOS + RE-ROLLS + DESENLACE
          -------------------------------------------------------------- */}
          <aside className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-[#c8a45d]/30 bg-[#121720]/90 p-4 sm:p-5 space-y-4">
              {/* Encabezado y selector de número de jugadores */}
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#e5cc95]" style={serifStyle}>
                  Partida con Amigos
                </h2>

                <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0a0d12] p-1">
                  {[1, 2, 3, 4].map((num) => (
                    <button
                      key={num}
                      type="button"
                      disabled={isSpinning || isComboSequence}
                      onClick={() => handlePlayerCountChange(num)}
                      className={`h-7 w-7 rounded-md text-xs font-semibold transition ${
                        playerCount === num
                          ? "bg-[#c8a45d] text-[#0a0d12]"
                          : "text-slate-400 hover:text-white"
                      }`}
                      title={`${num} ${num === 1 ? "jugador" : "jugadores"}`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              {/* Opciones de Modo Sin Repetidos */}
              <div className="space-y-2 rounded-xl border border-slate-800 bg-[#0a0d12]/75 p-3 text-xs">
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <span className="text-slate-300">Modo Sin Repetidos (entre jugadores)</span>
                  <input
                    type="checkbox"
                    checked={noRepeats}
                    onChange={(e) => {
                      const val = e.target.checked;
                      setNoRepeats(val);
                      if (!isSpinning && !isComboSequence) {
                        setWheelSlices(
                          computeAvailableSlices(wheelMode, activePlayerId, players, {
                            overrideNoRepeats: val,
                          })
                        );
                        setWinnerIndex(null);
                      }
                    }}
                    className="h-4 w-4 accent-[#c8a45d]"
                  />
                </label>

                {noRepeats && (
                  <label className="flex cursor-pointer items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
                    <span className="text-slate-400">
                      Excluir otras personas del mismo líder
                    </span>
                    <input
                      type="checkbox"
                      checked={excludeSameLeaderPersonas}
                      onChange={(e) => {
                        const val = e.target.checked;
                        setExcludeSameLeaderPersonas(val);
                        if (!isSpinning && !isComboSequence) {
                          setWheelSlices(
                            computeAvailableSlices(wheelMode, activePlayerId, players, {
                              overrideExcludePersonas: val,
                            })
                          );
                          setWinnerIndex(null);
                        }
                      }}
                      className="h-4 w-4 accent-[#c8a45d]"
                    />
                  </label>
                )}
              </div>

              {/* Tarjetas de jugadores con nombre editable y progresión por eras */}
              <div className="space-y-3">
                {activePlayers.map((player) => {
                  const isSelected = player.id === activePlayerId;
                  const pLeader = player.leaderId ? leaderMap.get(player.leaderId) : null;
                  const pCivAnt = player.civs.Antigüedad ? civMap.get(player.civs.Antigüedad) : null;
                  const pCivExp = player.civs.Exploración ? civMap.get(player.civs.Exploración) : null;
                  const pCivMod = player.civs["Edad Moderna"]
                    ? civMap.get(player.civs["Edad Moderna"])
                    : null;

                  const showExpSlot = currentEra !== "Antigüedad" || Boolean(pCivExp);
                  const showModSlot = currentEra === "Edad Moderna" || Boolean(pCivMod);

                  return (
                    <div
                      key={player.id}
                      onClick={() => handleSelectPlayer(player.id)}
                      className={`cursor-pointer rounded-xl border p-3.5 transition ${
                        isSelected
                          ? "border-[#c8a45d] bg-[#192130]/90 shadow-md"
                          : "border-slate-800 bg-[#0a0d12]/70 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              isSelected ? "bg-[#c8a45d]" : "bg-slate-600"
                            }`}
                          />
                          <input
                            type="text"
                            value={player.name}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handlePlayerNameChange(player.id, e.target.value)}
                            maxLength={24}
                            aria-label={`Nombre del jugador ${player.id}`}
                            className="w-full bg-transparent text-sm font-semibold text-slate-100 outline-none border-b border-transparent focus:border-[#c8a45d]/60"
                          />
                        </div>
                        {isSelected && (
                          <span className="shrink-0 rounded bg-[#c8a45d]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#e5cc95]">
                            Activo
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {/* Slot Líder */}
                        <div className="rounded-lg border border-slate-800/90 bg-[#0d121a] p-2 flex flex-col justify-between gap-1.5">
                          <div>
                            <div className="text-[10px] uppercase tracking-wider text-slate-500">
                              Líder
                            </div>
                            <div className="font-medium text-[#e5cc95] truncate">
                              {pLeader ? formatLeaderLabel(pLeader) : "—"}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={isSpinning || isComboSequence}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReroll(player.id, "leader");
                            }}
                            className="self-start text-[11px] text-slate-400 transition hover:text-[#c8a45d] disabled:opacity-40"
                          >
                            ↻ Re-roll Líder
                          </button>
                        </div>

                        {/* Slot Antigüedad */}
                        <div
                          className={`rounded-lg border p-2 flex flex-col justify-between gap-1.5 ${
                            currentEra === "Antigüedad"
                              ? "border-[#c8a45d]/35 bg-[#0d121a]"
                              : "border-slate-800/80 bg-[#0d121a]/70"
                          }`}
                        >
                          <div>
                            <div className="text-[10px] uppercase tracking-wider text-slate-500">
                              Antigüedad
                            </div>
                            <div className="font-medium text-slate-100 truncate">
                              {pCivAnt ? pCivAnt.name : "—"}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={isSpinning || isComboSequence}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReroll(player.id, "civ", "Antigüedad");
                            }}
                            className="self-start text-[11px] text-slate-400 transition hover:text-[#c8a45d] disabled:opacity-40"
                          >
                            ↻ Re-roll
                          </button>
                        </div>

                        {/* Slot Exploración */}
                        {showExpSlot && (
                          <div
                            className={`rounded-lg border p-2 flex flex-col justify-between gap-1.5 ${
                              currentEra === "Exploración"
                                ? "border-[#c8a45d]/45 bg-[#111824]"
                                : "border-slate-800/80 bg-[#0d121a]/70"
                            }`}
                          >
                            <div>
                              <div className="text-[10px] uppercase tracking-wider text-[#c8a45d]/80">
                                Exploración
                              </div>
                              <div className="font-medium text-slate-100 truncate">
                                {pCivExp ? pCivExp.name : "—"}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={isSpinning || isComboSequence}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReroll(player.id, "civ", "Exploración");
                              }}
                              className="self-start text-[11px] text-slate-400 transition hover:text-[#c8a45d] disabled:opacity-40"
                            >
                              ↻ Re-roll Exp.
                            </button>
                          </div>
                        )}

                        {/* Slot Edad Moderna */}
                        {showModSlot && (
                          <div
                            className={`rounded-lg border p-2 flex flex-col justify-between gap-1.5 ${
                              currentEra === "Edad Moderna"
                                ? "border-[#c8a45d]/45 bg-[#111824]"
                                : "border-slate-800/80 bg-[#0d121a]/70"
                            }`}
                          >
                            <div>
                              <div className="text-[10px] uppercase tracking-wider text-[#c8a45d]/80">
                                Edad Moderna
                              </div>
                              <div className="font-medium text-slate-100 truncate">
                                {pCivMod ? pCivMod.name : "—"}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={isSpinning || isComboSequence}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReroll(player.id, "civ", "Edad Moderna");
                              }}
                              className="self-start text-[11px] text-slate-400 transition hover:text-[#c8a45d] disabled:opacity-40"
                            >
                              ↻ Re-roll Mod.
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Registro rápido de desenlace / ganador / estrellas para guardar */}
              <div className="rounded-xl border border-slate-800 bg-[#0a0d12]/75 p-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#e5cc95]">
                    Desenlace / Victoria (opcional)
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setMatchStars(matchStars === star ? 0 : star)}
                        className={`text-sm leading-none transition ${
                          star <= matchStars
                            ? "text-amber-400"
                            : "text-slate-600 hover:text-amber-300"
                        }`}
                        title={`${star} estrellas`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={matchOutcomeNote}
                  onChange={(e) => setMatchOutcomeNote(e.target.value)}
                  placeholder="Ej. Victoria económica ROY, archivo corrupto, ganaba IA..."
                  className="w-full rounded-md border border-slate-800 bg-[#121720] px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-[#c8a45d]/60"
                />
                <div className="flex flex-wrap gap-1">
                  {OUTCOME_PRESETS.slice(0, 4).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setMatchOutcomeNote(preset)}
                      className="rounded border border-slate-800 bg-[#121720] px-2 py-0.5 text-[10px] text-slate-400 hover:border-[#c8a45d]/50 hover:text-[#e5cc95]"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Acciones de la partida */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="rounded-lg border border-[#c8a45d]/50 bg-[#1a2230] px-3 py-2 text-xs font-medium text-[#f3dfb0] transition hover:border-[#c8a45d] hover:bg-[#232d40]"
                >
                  📋 Copiar Resumen
                </button>
                <button
                  type="button"
                  onClick={handleSaveMatch}
                  className="rounded-lg border border-slate-700 bg-[#0a0d12] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-[#c8a45d]/60 hover:text-[#e5cc95]"
                >
                  {currentMatchId ? "💾 Actualizar Partida" : "💾 Guardar Partida"}
                </button>
                <button
                  type="button"
                  disabled={isSpinning || isComboSequence}
                  onClick={handleNewMatch}
                  className="col-span-2 rounded-lg border border-slate-800 bg-transparent px-3 py-1.5 text-xs text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-40"
                >
                  Nueva Partida (reiniciar selecciones y volver a Antigüedad)
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ================================================================
          MODAL DE CATÁLOGO Y FILTROS (LÍDERES Y CIVILIZACIONES)
      ================================================================ */}
      {catalogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setCatalogOpen(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl border border-[#c8a45d]/40 bg-[#121720] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera modal */}
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-[#e5cc95]" style={serifStyle}>
                  Catálogo de Civilization VII
                </h2>
                <p className="text-xs text-slate-400">
                  Activa o desactiva Líderes, Personas y Civilizaciones al instante. Se guarda automáticamente.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCatalogOpen(false)}
                className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-[#c8a45d] hover:text-white"
              >
                ✕ Cerrar
              </button>
            </div>

            {/* Tabs y buscador */}
            <div className="space-y-3 border-b border-slate-800 px-5 py-3.5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex rounded-lg border border-slate-800 bg-[#0a0d12] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogTab("leader");
                      setCatalogSearch("");
                    }}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                      catalogTab === "leader"
                        ? "bg-[#c8a45d] text-[#0a0d12]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Líderes ({enabledLeaderIds.length}/{LEADERS_CATALOG.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogTab("civ");
                      setCatalogSearch("");
                    }}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                      catalogTab === "civ"
                        ? "bg-[#c8a45d] text-[#0a0d12]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Civilizaciones ({enabledCivIds.length}/{CIVS_CATALOG.length})
                  </button>
                </div>

                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder={
                    catalogTab === "leader"
                      ? "Buscar líder, persona o atributo..."
                      : "Buscar civilización, era o atributo..."
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0a0d12] px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-[#c8a45d] sm:w-64"
                />
              </div>

              {/* Botones rápidos */}
              {catalogTab === "leader" ? (
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => applyCatalogAndSync(DEFAULT_LEADER_IDS, enabledCivIds)}
                    className="rounded-md border border-[#c8a45d]/40 bg-[#0a0d12] px-2.5 py-1 text-[#e5cc95] hover:border-[#c8a45d]"
                  >
                    Solo Base (Default)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyCatalogAndSync(
                        LEADERS_CATALOG.map((l) => l.id),
                        enabledCivIds
                      )
                    }
                    className="rounded-md border border-slate-700 bg-[#0a0d12] px-2.5 py-1 text-slate-300 hover:border-slate-500"
                  >
                    Activar Todos
                  </button>
                  <button
                    type="button"
                    onClick={() => applyCatalogAndSync([], enabledCivIds)}
                    className="rounded-md border border-slate-800 bg-[#0a0d12] px-2.5 py-1 text-slate-400 hover:text-rose-300"
                  >
                    Ninguno
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => applyCatalogAndSync(enabledLeaderIds, DEFAULT_CIV_IDS)}
                    className="rounded-md border border-[#c8a45d]/40 bg-[#0a0d12] px-2.5 py-1 text-[#e5cc95] hover:border-[#c8a45d]"
                  >
                    Default (10 Antigüedad)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyCatalogAndSync(
                        enabledLeaderIds,
                        CIVS_CATALOG.filter((c) => c.era === "Antigüedad").map((c) => c.id)
                      )
                    }
                    className="rounded-md border border-slate-700 bg-[#0a0d12] px-2.5 py-1 text-slate-300 hover:border-slate-500"
                  >
                    Toda Antigüedad
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyCatalogAndSync(
                        enabledLeaderIds,
                        CIVS_CATALOG.filter((c) => c.era === "Exploración").map((c) => c.id)
                      )
                    }
                    className="rounded-md border border-slate-700 bg-[#0a0d12] px-2.5 py-1 text-slate-300 hover:border-slate-500"
                  >
                    Exploración
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyCatalogAndSync(
                        enabledLeaderIds,
                        CIVS_CATALOG.filter((c) => c.era === "Edad Moderna").map((c) => c.id)
                      )
                    }
                    className="rounded-md border border-slate-700 bg-[#0a0d12] px-2.5 py-1 text-slate-300 hover:border-slate-500"
                  >
                    Edad Moderna
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyCatalogAndSync(
                        enabledLeaderIds,
                        CIVS_CATALOG.map((c) => c.id)
                      )
                    }
                    className="rounded-md border border-slate-700 bg-[#0a0d12] px-2.5 py-1 text-slate-300 hover:border-slate-500"
                  >
                    Todas
                  </button>
                  <button
                    type="button"
                    onClick={() => applyCatalogAndSync(enabledLeaderIds, [])}
                    className="rounded-md border border-slate-800 bg-[#0a0d12] px-2.5 py-1 text-slate-400 hover:text-rose-300"
                  >
                    Ninguna
                  </button>
                </div>
              )}
            </div>

            {/* Lista scrolleable */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {catalogTab === "leader" ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {filteredCatalogLeaders.map((leader) => {
                    const checked = enabledLeaderIds.includes(leader.id);
                    return (
                      <label
                        key={leader.id}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition ${
                          checked
                            ? "border-[#c8a45d]/45 bg-[#192130]/75"
                            : "border-slate-800 bg-[#0a0d12]/60 opacity-70 hover:opacity-100"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? enabledLeaderIds.filter((id) => id !== leader.id)
                              : [...enabledLeaderIds, leader.id];
                            applyCatalogAndSync(next, enabledCivIds);
                          }}
                          className="mt-0.5 h-4 w-4 accent-[#c8a45d]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-semibold text-slate-100">
                              {formatLeaderLabel(leader)}
                            </span>
                            <span className="shrink-0 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
                              {leader.source}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {leader.attributes.map((attr) => (
                              <span
                                key={attr}
                                className={`rounded border px-1.5 py-0.5 text-[10px] ${ATTRIBUTE_STYLES[attr]}`}
                              >
                                {attr}
                              </span>
                            ))}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {filteredCatalogCivs.map((civ) => {
                    const checked = enabledCivIds.includes(civ.id);
                    return (
                      <label
                        key={civ.id}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition ${
                          checked
                            ? "border-[#c8a45d]/45 bg-[#192130]/75"
                            : "border-slate-800 bg-[#0a0d12]/60 opacity-70 hover:opacity-100"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? enabledCivIds.filter((id) => id !== civ.id)
                              : [...enabledCivIds, civ.id];
                            applyCatalogAndSync(enabledLeaderIds, next);
                          }}
                          className="mt-0.5 h-4 w-4 accent-[#c8a45d]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-semibold text-slate-100">
                              {civ.name}
                            </span>
                            <span className="shrink-0 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
                              {civ.era}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {civ.attributes.map((attr) => (
                              <span
                                key={attr}
                                className={`rounded border px-1.5 py-0.5 text-[10px] ${ATTRIBUTE_STYLES[attr]}`}
                              >
                                {attr}
                              </span>
                            ))}
                            {civ.source !== "Base" && (
                              <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
                                {civ.source}
                              </span>
                            )}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Pie del modal */}
            <div className="flex items-center justify-end border-t border-slate-800 px-5 py-3">
              <button
                type="button"
                onClick={() => setCatalogOpen(false)}
                className="rounded-lg bg-[#c8a45d] px-4 py-2 text-xs font-semibold text-[#0a0d12] transition hover:bg-[#d8b770]"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}