import type {
  BgListing,
  BgListingSellerSummary,
  BgListingWithSeller,
  PublicListingsFilters,
} from "../../types/mercadojuegos";
import { createMercadoJuegosServerClient } from "./supabase/server";

const LISTING_SELECT_WITH_SELLER = `
  id,
  seller_id,
  title,
  edition_notes,
  operation_type,
  price_mxn,
  trade_wishlist_notes,
  condition,
  availability_status,
  borough,
  description,
  created_at,
  updated_at,
  seller:bg_profiles!bg_listings_seller_id_fkey (
    id,
    display_name,
    borough,
    whatsapp_phone
  )
`;

function normalizeListingWithSeller(row: Record<string, unknown>): BgListingWithSeller {
  const rawSeller = row.seller;
  const sellerObj = Array.isArray(rawSeller)
    ? (rawSeller[0] as BgListingSellerSummary | undefined) ?? null
    : (rawSeller as BgListingSellerSummary | null) ?? null;

  return {
    id: row.id as string,
    seller_id: row.seller_id as string,
    title: row.title as string,
    edition_notes: (row.edition_notes as string | null) ?? null,
    operation_type: row.operation_type as BgListing["operation_type"],
    price_mxn: (row.price_mxn as number | null) ?? null,
    trade_wishlist_notes: (row.trade_wishlist_notes as string | null) ?? null,
    condition: row.condition as BgListing["condition"],
    availability_status: row.availability_status as BgListing["availability_status"],
    borough: (row.borough as string | null) ?? null,
    description: (row.description as string | null) ?? null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    seller: sellerObj,
  };
}

/**
 * Sanitiza texto libre para evitar conflictos con operadores de PostgREST en .or()
 */
function sanitizeSearchTerm(raw: string): string {
  return raw.replace(/[,%()]/g, " ").trim();
}

/**
 * Obtiene el catálogo público de publicaciones activas con soporte opcional de filtros.
 */
export async function getPublicListings(
  filters?: PublicListingsFilters
): Promise<BgListingWithSeller[]> {
  const supabase = await createMercadoJuegosServerClient();

  let queryBuilder = supabase
    .from("bg_listings")
    .select(LISTING_SELECT_WITH_SELLER)
    .in("availability_status", ["available", "negotiating", "reserved"]);

  const cleanQuery = filters?.query ? sanitizeSearchTerm(filters.query) : "";
  if (cleanQuery) {
    queryBuilder = queryBuilder.or(
      `title.ilike.%${cleanQuery}%,edition_notes.ilike.%${cleanQuery}%,trade_wishlist_notes.ilike.%${cleanQuery}%`
    );
  }

  if (filters?.operationType) {
    if (filters.operationType === "sale") {
      queryBuilder = queryBuilder.in("operation_type", ["sale", "sale_or_trade"]);
    } else if (filters.operationType === "trade") {
      queryBuilder = queryBuilder.in("operation_type", ["trade", "sale_or_trade"]);
    } else {
      queryBuilder = queryBuilder.eq("operation_type", filters.operationType);
    }
  }

  if (
    typeof filters?.maxPriceMxn === "number" &&
    Number.isFinite(filters.maxPriceMxn) &&
    filters.maxPriceMxn > 0
  ) {
    queryBuilder = queryBuilder.lte("price_mxn", filters.maxPriceMxn);
  }

  if (filters?.borough) {
    queryBuilder = queryBuilder.eq("borough", filters.borough);
  }

  if (filters?.condition) {
    queryBuilder = queryBuilder.eq("condition", filters.condition);
  }

  const { data, error } = await queryBuilder.order("created_at", {
    ascending: false,
  });

  if (error) {
    throw new Error(`No se pudieron cargar las publicaciones: ${error.message}`);
  }

  return (data ?? []).map((row) =>
    normalizeListingWithSeller(row as unknown as Record<string, unknown>)
  );
}

/**
 * Obtiene el detalle de una publicación por ID junto con el resumen de su vendedor.
 */
export async function getListingById(id: string): Promise<BgListingWithSeller | null> {
  const supabase = await createMercadoJuegosServerClient();

  const { data, error } = await supabase
    .from("bg_listings")
    .select(LISTING_SELECT_WITH_SELLER)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo consultar la publicación: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  return normalizeListingWithSeller(data as unknown as Record<string, unknown>);
}

/**
 * Obtiene todas las publicaciones de un usuario (incluyendo pausadas) para su gestión.
 */
export async function getListingsBySeller(sellerId: string): Promise<BgListing[]> {
  const supabase = await createMercadoJuegosServerClient();

  const { data, error } = await supabase
    .from("bg_listings")
    .select(
      "id, seller_id, title, edition_notes, operation_type, price_mxn, trade_wishlist_notes, condition, availability_status, borough, description, created_at, updated_at"
    )
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`No se pudieron cargar tus publicaciones: ${error.message}`);
  }

  return (data ?? []) as BgListing[];
}