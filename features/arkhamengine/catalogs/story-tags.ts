export interface StoryTagDefinition {
  id: string;
  label: string;
  description: string;
}

export const STORY_TAGS: readonly StoryTagDefinition[] = [
  {
    id: "tag_law_badge",
    label: "Placa o Autoridad Legal",
    description: "Agente, detective o ciudadano con permiso oficial para portar armas y realizar pesquisas.",
  },
  {
    id: "tag_underworld_ties",
    label: "Vínculos con los Bajos Fondos",
    description: "Conoce a los hombres de O'Bannion, contrabandistas y arregladores de Arkham.",
  },
  {
    id: "tag_miskatonic_scholar",
    label: "Académico de Miskatonic",
    description: "Acceso a bibliotecas restringidas, archivos universitarios y círculos científicos.",
  },
  {
    id: "tag_occult_witness",
    label: "Testigo de lo Arcano",
    description: "Ha presenciado rituales o fenómenos inexplicables que dejaron huella en su mente.",
  },
  {
    id: "tag_high_society",
    label: "Alta Sociedad de Arkham",
    description: "Se mueve con naturalidad en hoteles de lujo, clubes privados y galas.",
  },
  {
    id: "tag_investigative_press",
    label: "Prensa e Investigación",
    description: "Periodista, fotógrafo o cronista acostumbrado a seguir pistas incómodas.",
  },
  {
    id: "tag_street_survivor",
    label: "Superviviente Callejero",
    description: "Conoce los callejones, muelles y salidas traseras de la ciudad.",
  },
  {
    id: "tag_haunted_past",
    label: "Pasado Atormentado",
    description: "Arrastra una deuda, maldición o promesa sin resolver.",
  },
  {
    id: "tag_cursed_relic_keeper",
    label: "Custodio de Reliquias",
    description: "Transporta o estudia un objeto antiguo de origen incierto.",
  },
  {
    id: "tag_veteran_brawler",
    label: "Veterano de Combate",
    description: "Acostumbrado a resolver enfrentamientos físicos bajo presión extrema.",
  },
] as const;

export const ALLOWED_STORY_TAG_IDS = new Set(STORY_TAGS.map((t) => t.id));