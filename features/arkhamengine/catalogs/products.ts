export interface CatalogProduct {
  id: string;
  code: string;
  name: string;
  category: "core" | "expansion" | "standalone" | "investigator_starter";
  defaultCopies: number;
  maxCopies: number;
}

export const CATALOG_PRODUCTS: readonly CatalogProduct[] = [
  {
    id: "core_set",
    code: "AHC01",
    name: "Caja Básica (Core Set)",
    category: "core",
    defaultCopies: 2,
    maxCopies: 2,
  },
  {
    id: "dunwich_legacy",
    code: "AHC02",
    name: "El Legado de Dunwich (Expansión Deluxe)",
    category: "expansion",
    defaultCopies: 1,
    maxCopies: 1,
  },
  {
    id: "excelsior_hotel",
    code: "AHC38",
    name: "Asesinato en el Hotel Excelsior (Standalone)",
    category: "standalone",
    defaultCopies: 1,
    maxCopies: 1,
  },
  {
    id: "starter_nathaniel_cho",
    code: "AHC47",
    name: "Mazo de Investigador: Nathaniel Cho",
    category: "investigator_starter",
    defaultCopies: 1,
    maxCopies: 1,
  },
  {
    id: "starter_harvey_walters",
    code: "AHC48",
    name: "Mazo de Investigador: Harvey Walters",
    category: "investigator_starter",
    defaultCopies: 1,
    maxCopies: 1,
  },
  {
    id: "starter_winifred_habbamock",
    code: "AHC49",
    name: "Mazo de Investigador: Winifred Habbamock",
    category: "investigator_starter",
    defaultCopies: 1,
    maxCopies: 1,
  },
  {
    id: "starter_jacqueline_fine",
    code: "AHC50",
    name: "Mazo de Investigador: Jacqueline Fine",
    category: "investigator_starter",
    defaultCopies: 1,
    maxCopies: 1,
  },
  {
    id: "starter_stella_clark",
    code: "AHC51",
    name: "Mazo de Investigador: Stella Clark",
    category: "investigator_starter",
    defaultCopies: 1,
    maxCopies: 1,
  },
] as const;

export const ALLOWED_PRODUCT_IDS = new Set(CATALOG_PRODUCTS.map((p) => p.id));