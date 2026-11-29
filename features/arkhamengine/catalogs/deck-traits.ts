export interface DeckTraitDefinition {
  id: string;
  label: string;
  description: string;
}

export const DECK_TRAITS: readonly DeckTraitDefinition[] = [
  {
    id: "trait_firearms_licensed",
    label: "Armas Reglamentarias",
    description: "Usa armas de fuego de servicio o defensa con respaldo legal.",
  },
  {
    id: "trait_firearms_illicit",
    label: "Armamento Ilícito / Contrabando",
    description: "Porta armas ocultas, modificadas o ilegales que atraen atención policial.",
  },
  {
    id: "trait_melee_combat",
    label: "Combate Cuerpo a Cuerpo",
    description: "Especializado en pelea sin armas, armas blancas o contusión.",
  },
  {
    id: "trait_clue_seeker",
    label: "Deducción e Investigación",
    description: "Enfocado en descubrir pistas rápidamente y analizar lugares.",
  },
  {
    id: "trait_arcane_spells",
    label: "Hechizos y Ritualismo",
    description: "Canaliza magia arcana, protecciones y manipulación del caos.",
  },
  {
    id: "trait_tomes_relics",
    label: "Tomos y Reliquias",
    description: "Depende de libros prohibidos, amuletos o artefactos únicos.",
  },
  {
    id: "trait_stealth_evasion",
    label: "Sigilo y Evasión",
    description: "Prioriza esquivar enemigos, escapar y moverse sin ser detectado.",
  },
  {
    id: "trait_wealth_bribery",
    label: "Recursos e Influencia",
    description: "Genera abundantes recursos económicos para comprar favores o equipo.",
  },
  {
    id: "trait_allies_network",
    label: "Red de Aliados",
    description: "Coordina contactos, asistentes y compañeros en mesa.",
  },
  {
    id: "trait_grit_survivor",
    label: "Improvisación y Aguante",
    description: "Convierte fallos en oportunidades y resiste castigos físicos o mentales.",
  },
] as const;

export const ALLOWED_DECK_TRAIT_IDS = new Set(DECK_TRAITS.map((t) => t.id));