import {
  AvailableCard,
  CardQuantityOverride,
  CollectionSnapshot,
  ProductSelection,
} from "../schemas/collection.schema";
import { CATALOG_VERSION } from "./catalog-version";

export type OverlayCardRole =
  | "location"
  | "enemy"
  | "treachery"
  | "asset"
  | "agenda_proxy"
  | "act_proxy"
  | "other";

export interface CatalogCardEntry {
  cardCode: string;
  name: string;
  productId: string;
  encounterSet?: string;
  copiesPerProduct: number;
  allowedOverlayRoles: readonly OverlayCardRole[];
  tags?: readonly string[];
}

/**
 * Cartas físicas verificadas (códigos oficiales ArkhamDB):
 * - Core Set (01xxx)
 * - The Dunwich Legacy Deluxe (02xxx)
 * - Murder at the Excelsior Hotel (84xxx)
 * - Investigator Starter Decks (60101–60501)
 */
export const CATALOG_CARDS: readonly CatalogCardEntry[] = [
  // =========================================================================
  // CORE SET (01xxx) — Investigadores y Lugares / Encuentros verificados
  // =========================================================================
  {
    cardCode: "01001",
    name: "Roland Banks",
    productId: "core_set",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "guardian", "agency"],
  },
  {
    cardCode: "01002",
    name: "Daisy Walker",
    productId: "core_set",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "seeker", "miskatonic"],
  },
  {
    cardCode: "01003",
    name: "\"Skids\" O'Toole",
    productId: "core_set",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "rogue", "criminal"],
  },
  {
    cardCode: "01004",
    name: "Agnes Baker",
    productId: "core_set",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "mystic", "sorcerer"],
  },
  {
    cardCode: "01005",
    name: "Wendy Adams",
    productId: "core_set",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "survivor", "drifter"],
  },
  // Lugares de The Gathering (01111 - 01115)
  {
    cardCode: "01111",
    name: "Study",
    productId: "core_set",
    encounterSet: "The Gathering",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "01112",
    name: "Hallway",
    productId: "core_set",
    encounterSet: "The Gathering",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "01113",
    name: "Attic",
    productId: "core_set",
    encounterSet: "The Gathering",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "01114",
    name: "Cellar",
    productId: "core_set",
    encounterSet: "The Gathering",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "01115",
    name: "Parlor",
    productId: "core_set",
    encounterSet: "The Gathering",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  // Lugares de The Midnight Masks (01124 - 01131)
  {
    cardCode: "01124",
    name: "Rivertown",
    productId: "core_set",
    encounterSet: "The Midnight Masks",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "01125",
    name: "Southside (Historical Society)",
    productId: "core_set",
    encounterSet: "The Midnight Masks",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "01127",
    name: "Downtown (First Bank of Arkham)",
    productId: "core_set",
    encounterSet: "The Midnight Masks",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "01129",
    name: "Easttown",
    productId: "core_set",
    encounterSet: "The Midnight Masks",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "01130",
    name: "Miskatonic University",
    productId: "core_set",
    encounterSet: "The Midnight Masks",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "01131",
    name: "Northside",
    productId: "core_set",
    encounterSet: "The Midnight Masks",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  // Conjuntos de encuentro Core Set verificados (01159 - 01182)
  {
    cardCode: "01159",
    name: "Swarm of Rats",
    productId: "core_set",
    encounterSet: "Rats",
    copiesPerProduct: 3,
    allowedOverlayRoles: ["enemy"],
  },
  {
    cardCode: "01160",
    name: "Ghoul Minion",
    productId: "core_set",
    encounterSet: "Ghouls",
    copiesPerProduct: 3,
    allowedOverlayRoles: ["enemy"],
  },
  {
    cardCode: "01161",
    name: "Ravenous Ghoul",
    productId: "core_set",
    encounterSet: "Ghouls",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["enemy"],
  },
  {
    cardCode: "01162",
    name: "Grasping Hands",
    productId: "core_set",
    encounterSet: "Ghouls",
    copiesPerProduct: 3,
    allowedOverlayRoles: ["treachery"],
  },
  {
    cardCode: "01163",
    name: "Rotting Remains",
    productId: "core_set",
    encounterSet: "Striking Fear",
    copiesPerProduct: 3,
    allowedOverlayRoles: ["treachery"],
  },
  {
    cardCode: "01164",
    name: "Frozen in Fear",
    productId: "core_set",
    encounterSet: "Striking Fear",
    copiesPerProduct: 2,
    allowedOverlayRoles: ["treachery"],
  },
  {
    cardCode: "01165",
    name: "Dissonant Voices",
    productId: "core_set",
    encounterSet: "Striking Fear",
    copiesPerProduct: 2,
    allowedOverlayRoles: ["treachery"],
  },
  {
    cardCode: "01166",
    name: "Ancient Evils",
    productId: "core_set",
    encounterSet: "Ancient Evils",
    copiesPerProduct: 3,
    allowedOverlayRoles: ["treachery"],
  },
  {
    cardCode: "01167",
    name: "Crypt Chill",
    productId: "core_set",
    encounterSet: "Chilling Cold",
    copiesPerProduct: 2,
    allowedOverlayRoles: ["treachery"],
  },
  {
    cardCode: "01168",
    name: "Obscuring Fog",
    productId: "core_set",
    encounterSet: "Chilling Cold",
    copiesPerProduct: 2,
    allowedOverlayRoles: ["treachery"],
  },
  {
    cardCode: "01169",
    name: "Locked Door",
    productId: "core_set",
    encounterSet: "Locked Doors",
    copiesPerProduct: 2,
    allowedOverlayRoles: ["treachery"],
  },
  {
    cardCode: "01172",
    name: "Acolyte",
    productId: "core_set",
    encounterSet: "Cult of Umôrdhoth",
    copiesPerProduct: 3,
    allowedOverlayRoles: ["enemy"],
  },
  {
    cardCode: "01173",
    name: "Wizard of the Order",
    productId: "core_set",
    encounterSet: "Cult of Umôrdhoth",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["enemy"],
  },
  {
    cardCode: "01175",
    name: "Mysterious Chanting",
    productId: "core_set",
    encounterSet: "Dark Cult",
    copiesPerProduct: 2,
    allowedOverlayRoles: ["treachery"],
  },

  // =========================================================================
  // THE DUNWICH LEGACY DELUXE (02xxx) — Investigadores, Lugares y Mafia
  // =========================================================================
  {
    cardCode: "02001",
    name: "Zoey Samaras",
    productId: "dunwich_legacy",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "guardian"],
  },
  {
    cardCode: "02002",
    name: "Rex Murphy",
    productId: "dunwich_legacy",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "seeker", "reporter"],
  },
  {
    cardCode: "02003",
    name: "Jenny Barnes",
    productId: "dunwich_legacy",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "rogue", "drifter"],
  },
  {
    cardCode: "02004",
    name: "Jim Culver",
    productId: "dunwich_legacy",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "mystic", "performer"],
  },
  {
    cardCode: "02005",
    name: "\"Ashcan\" Pete",
    productId: "dunwich_legacy",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "survivor", "drifter"],
  },
  // Lugares de Extracurricular Activity y The House Always Wins
  {
    cardCode: "02048",
    name: "Miskatonic Quad",
    productId: "dunwich_legacy",
    encounterSet: "Extracurricular Activity",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "02049",
    name: "Orne Library",
    productId: "dunwich_legacy",
    encounterSet: "Extracurricular Activity",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "02050",
    name: "Humanities Building",
    productId: "dunwich_legacy",
    encounterSet: "Extracurricular Activity",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "02051",
    name: "Student Union",
    productId: "dunwich_legacy",
    encounterSet: "Extracurricular Activity",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "02052",
    name: "Science Building",
    productId: "dunwich_legacy",
    encounterSet: "Extracurricular Activity",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "02053",
    name: "Administration Building",
    productId: "dunwich_legacy",
    encounterSet: "Extracurricular Activity",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "02068",
    name: "La Bella Luna",
    productId: "dunwich_legacy",
    encounterSet: "The House Always Wins",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "02069",
    name: "Clover Club Lounge",
    productId: "dunwich_legacy",
    encounterSet: "The House Always Wins",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "02070",
    name: "Clover Club Bar",
    productId: "dunwich_legacy",
    encounterSet: "The House Always Wins",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "02071",
    name: "Clover Club Cardroom",
    productId: "dunwich_legacy",
    encounterSet: "The House Always Wins",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  {
    cardCode: "02072",
    name: "Darkened Hall",
    productId: "dunwich_legacy",
    encounterSet: "The House Always Wins",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
  },
  // Conjunto Naomi's Crew (Mafia de O'Bannion — 02096 - 02098)
  {
    cardCode: "02096",
    name: "O'Bannion's Thug",
    productId: "dunwich_legacy",
    encounterSet: "Naomi's Crew",
    copiesPerProduct: 2,
    allowedOverlayRoles: ["enemy"],
    tags: ["criminal", "syndicate"],
  },
  {
    cardCode: "02097",
    name: "Mob Enforcer",
    productId: "dunwich_legacy",
    encounterSet: "Naomi's Crew",
    copiesPerProduct: 2,
    allowedOverlayRoles: ["enemy"],
    tags: ["criminal", "syndicate"],
  },
  {
    cardCode: "02098",
    name: "Hired Gun",
    productId: "dunwich_legacy",
    encounterSet: "Naomi's Crew",
    copiesPerProduct: 2,
    allowedOverlayRoles: ["enemy"],
    tags: ["criminal", "syndicate"],
  },

  // =========================================================================
  // MURDER AT THE EXCELSIOR HOTEL (84xxx) — Hotel y Policía de Arkham
  // =========================================================================
  {
    cardCode: "84008",
    name: "Foyer",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
    tags: ["hotel"],
  },
  {
    cardCode: "84009",
    name: "Courtyard",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
    tags: ["hotel"],
  },
  {
    cardCode: "84010",
    name: "Restaurant",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
    tags: ["hotel"],
  },
  {
    cardCode: "84011",
    name: "Hotel Roof",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
    tags: ["hotel"],
  },
  {
    cardCode: "84012",
    name: "Room 212",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
    tags: ["hotel"],
  },
  {
    cardCode: "84013",
    name: "Room 225",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
    tags: ["hotel"],
  },
  {
    cardCode: "84014",
    name: "Room 245",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
    tags: ["hotel"],
  },
  {
    cardCode: "84015",
    name: "Suite Balcony",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
    tags: ["hotel"],
  },
  {
    cardCode: "84016",
    name: "Basement",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["location"],
    tags: ["hotel"],
  },
  // Oficiales de Policía de Arkham (84019 - 84020)
  {
    cardCode: "84019",
    name: "Arkham Officer",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 3,
    allowedOverlayRoles: ["enemy"],
    tags: ["police", "humanoid"],
  },
  {
    cardCode: "84020",
    name: "Detective",
    productId: "excelsior_hotel",
    encounterSet: "Murder at the Excelsior Hotel",
    copiesPerProduct: 2,
    allowedOverlayRoles: ["enemy"],
    tags: ["police", "humanoid", "detective"],
  },

  // =========================================================================
  // INVESTIGATOR STARTER DECKS (60101 - 60501) — 5 Investigadores Chapter 1
  // =========================================================================
  {
    cardCode: "60101",
    name: "Nathaniel Cho",
    productId: "starter_nathaniel_cho",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "guardian", "criminal"],
  },
  {
    cardCode: "60201",
    name: "Harvey Walters",
    productId: "starter_harvey_walters",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "seeker", "miskatonic"],
  },
  {
    cardCode: "60301",
    name: "Winifred Habbamock",
    productId: "starter_winifred_habbamock",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "rogue", "criminal"],
  },
  {
    cardCode: "60401",
    name: "Jacqueline Fine",
    productId: "starter_jacqueline_fine",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "mystic", "clairvoyant"],
  },
  {
    cardCode: "60501",
    name: "Stella Clark",
    productId: "starter_stella_clark",
    copiesPerProduct: 1,
    allowedOverlayRoles: ["other"],
    tags: ["investigator", "survivor", "civic"],
  },
] as const;

export const CATALOG_CARDS_BY_CODE = new Map<string, CatalogCardEntry>(
  CATALOG_CARDS.map((entry) => [entry.cardCode, entry])
);

/**
 * Calcula la instantánea congelada de cartas disponibles a partir de los
 * productos seleccionados y los overrides absolutos del perfil.
 */
export function resolveCollectionSnapshot(
  products: readonly ProductSelection[],
  overrides: readonly CardQuantityOverride[] = []
): CollectionSnapshot {
  const quantities = new Map<string, number>();

  for (const selection of products) {
    for (const card of CATALOG_CARDS) {
      if (card.productId === selection.productId) {
        const current = quantities.get(card.cardCode) ?? 0;
        quantities.set(
          card.cardCode,
          current + card.copiesPerProduct * selection.quantity
        );
      }
    }
  }

  // Los overrides son cantidades absolutas que sustituyen el total calculado
  for (const override of overrides) {
    if (CATALOG_CARDS_BY_CODE.has(override.cardCode)) {
      quantities.set(override.cardCode, override.quantity);
    }
  }

  const availableCards: AvailableCard[] = Array.from(quantities.entries())
    .filter(([, qty]) => qty > 0)
    .map(([cardCode, quantity]) => ({ cardCode, quantity }))
    .sort((a, b) => a.cardCode.localeCompare(b.cardCode));

  return {
    catalogVersion: CATALOG_VERSION,
    availableCards,
  };
}