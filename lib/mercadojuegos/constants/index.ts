import type {
  ListingAvailabilityStatus,
  ListingCondition,
  ListingOperationType,
  WishlistDesiredOperation,
} from "../../../types/mercadojuegos";

export const MERCADOJUEGOS_BASE_PATH = "/apps/tools/mercadojuegos";

export const MERCADOJUEGOS_PROTECTED_ROUTES = [
  `${MERCADOJUEGOS_BASE_PATH}/profile`,
  `${MERCADOJUEGOS_BASE_PATH}/wishlist`,
  `${MERCADOJUEGOS_BASE_PATH}/listings/new`,
] as const;

export interface MercadoJuegosSectionItem {
  href: string;
  label: string;
  description: string;
}

export const mercadoJuegosSections: MercadoJuegosSectionItem[] = [
  {
    href: MERCADOJUEGOS_BASE_PATH,
    label: "Inicio",
    description: "Resumen general de MercadoJuegos CDMX.",
  },
  {
    href: `${MERCADOJUEGOS_BASE_PATH}/listings`,
    label: "Catálogo",
    description: "Explora juegos de mesa disponibles en CDMX.",
  },
  {
    href: `${MERCADOJUEGOS_BASE_PATH}/listings/new`,
    label: "Publicar",
    description: "Ofrece un juego en venta o intercambio.",
  },
  {
    href: `${MERCADOJUEGOS_BASE_PATH}/wishlist`,
    label: "Wishlist",
    description: "Registra los juegos que buscas y encuentra coincidencias.",
  },
  {
    href: `${MERCADOJUEGOS_BASE_PATH}/profile`,
    label: "Perfil",
    description: "Gestiona tus datos de contacto y publicaciones.",
  },
];

export const cdmxBoroughs = [
  "Álvaro Obregón",
  "Azcapotzalco",
  "Benito Juárez",
  "Coyoacán",
  "Cuajimalpa de Morelos",
  "Cuauhtémoc",
  "Gustavo A. Madero",
  "Iztacalco",
  "Iztapalapa",
  "La Magdalena Contreras",
  "Miguel Hidalgo",
  "Milpa Alta",
  "Tláhuac",
  "Tlalpan",
  "Venustiano Carranza",
  "Xochimilco",
] as const;

export const listingOperationTypes: ListingOperationType[] = [
  "sale",
  "trade",
  "sale_or_trade",
];

export const listingOperationLabels: Record<ListingOperationType, string> = {
  sale: "Venta",
  trade: "Intercambio",
  sale_or_trade: "Venta o intercambio",
};

export const listingConditions: ListingCondition[] = [
  "new_sealed",
  "like_new",
  "good",
  "fair",
];

export const listingConditionLabels: Record<ListingCondition, string> = {
  new_sealed: "Nuevo / Sellado",
  like_new: "Como nuevo",
  good: "Buen estado",
  fair: "Usado con detalles",
};

export const listingAvailabilityStatuses: ListingAvailabilityStatus[] = [
  "available",
  "negotiating",
  "reserved",
  "sold",
  "traded",
  "paused",
];

export const listingAvailabilityLabels: Record<
  ListingAvailabilityStatus,
  string
> = {
  available: "Disponible",
  negotiating: "En negociación",
  reserved: "Reservado",
  sold: "Vendido",
  traded: "Intercambiado",
  paused: "Pausado",
};

export const wishlistDesiredOperations: WishlistDesiredOperation[] = [
  "any",
  "buy",
  "trade",
];

export const wishlistDesiredOperationLabels: Record<
  WishlistDesiredOperation,
  string
> = {
  any: "Compra o intercambio",
  buy: "Solo compra",
  trade: "Solo intercambio",
};

// Configuración preparada para futuro esquema freemium (null = sin límite en MVP)
export const WISHLIST_FREE_ITEM_LIMIT: number | null = null;