export const CATALOG_VERSION = "0.1.0" as const;

export const CATALOG_METADATA = {
  version: CATALOG_VERSION,
  name: "Catálogo Inicial Revisado — Arkham LCG",
  reviewedAt: "2026-11-28",
  sources: [
    "ArkhamDB / Fantasy Flight Games — Core Set (01xxx)",
    "ArkhamDB / Fantasy Flight Games — The Dunwich Legacy Deluxe (02xxx)",
    "ArkhamDB / Fantasy Flight Games — Murder at the Excelsior Hotel (84xxx)",
    "ArkhamDB / Fantasy Flight Games — Investigator Starter Decks (601xx–605xx)",
  ],
  notes:
    "Catálogo acotado y verificado para el MVP v0.1. Solo incluye códigos oficiales confirmados; las cartas de mazo del jugador no requieren registro físico individual.",
} as const;