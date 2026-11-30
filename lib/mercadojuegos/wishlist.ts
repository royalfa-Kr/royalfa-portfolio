import type {
  BgListingSellerSummary,
  BgListingWithSeller,
  BgWishlistItem,
  BgWishlistItemWithSeeker,
  WishlistItemMatchGroup,
} from "../../types/mercadojuegos";
import { createMercadoJuegosServerClient } from "./supabase/server";

const WISHLIST_SELECT_FIELDS =
  "id, user_id, title, edition_notes, desired_operation, max_price_mxn, notes, is_active, created_at, updated_at";

const WISHLIST_WITH_SEEKER_SELECT = `
  id,
  user_id,
  title,
  edition_notes,
  desired_operation,
  max_price_mxn,
  notes,
  is_active,
  created_at,
  updated_at,
  seeker:bg_profiles!bg_wishlist_items_user_id_fkey (
    id,
    display_name,
    borough,
    whatsapp_phone
  )
`;

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function normalizeWishlistWithSeeker(
  row: Record<string, unknown>
): BgWishlistItemWithSeeker {
  const rawSeeker = row.seeker;
  const seekerObj = Array.isArray(rawSeeker)
    ? (rawSeeker[0] as BgListingSellerSummary | undefined) ?? null
    : (rawSeeker as BgListingSellerSummary | null) ?? null;

  return {
    id: row.id as string,
    user_id: row.user_id as string,
    title: row.title as string,
    edition_notes: (row.edition_notes as string | null) ?? null,
    desired_operation:
      row.desired_operation as BgWishlistItem["desired_operation"],
    max_price_mxn: (row.max_price_mxn as number | null) ?? null,
    notes: (row.notes as string | null) ?? null,
    is_active: Boolean(row.is_active),
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    seeker: seekerObj,
  };
}

/**
 * Obtiene todos los elementos de la Wishlist del usuario autenticado.
 */
export async function getUserWishlistItems(
  userId: string
): Promise<BgWishlistItem[]> {
  const supabase = await createMercadoJuegosServerClient();

  const { data, error } = await supabase
    .from("bg_wishlist_items")
    .select(WISHLIST_SELECT_FIELDS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`No se pudo cargar tu wishlist: ${error.message}`);
  }

  return (data ?? []) as BgWishlistItem[];
}

/**
 * Obtiene deseos activos de otros miembros de la comunidad (radar de demanda).
 */
export async function getCommunityWishlistItems(
  excludeUserId: string,
  limit = 24
): Promise<BgWishlistItemWithSeeker[]> {
  const supabase = await createMercadoJuegosServerClient();

  const { data, error } = await supabase
    .from("bg_wishlist_items")
    .select(WISHLIST_WITH_SEEKER_SELECT)
    .eq("is_active", true)
    .neq("user_id", excludeUserId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(
      `No se pudo cargar la wishlist comunitaria: ${error.message}`
    );
  }

  return (data ?? []).map((row) =>
    normalizeWishlistWithSeeker(row as unknown as Record<string, unknown>)
  );
}

/**
 * Cruza los juegos activos de la wishlist contra las publicaciones disponibles del catálogo.
 */
export function buildWishlistMatchGroups(
  wishlistItems: BgWishlistItem[],
  activeListings: BgListingWithSeller[],
  currentUserId: string
): WishlistItemMatchGroup[] {
  const otherUsersListings = activeListings.filter(
    (listing) => listing.seller_id !== currentUserId
  );

  return wishlistItems
    .filter((item) => item.is_active)
    .map((item) => {
      const normalizedWishTitle = normalizeText(item.title);
      if (normalizedWishTitle.length < 2) {
        return { wishlistItem: item, matches: [] };
      }

      const matches = otherUsersListings.filter((listing) => {
        const normalizedListingTitle = normalizeText(listing.title);
        const normalizedEdition = listing.edition_notes
          ? normalizeText(listing.edition_notes)
          : "";

        const titleMatches =
          normalizedListingTitle.includes(normalizedWishTitle) ||
          normalizedWishTitle.includes(normalizedListingTitle) ||
          normalizedEdition.includes(normalizedWishTitle);

        if (!titleMatches) {
          return false;
        }

        // Validar compatibilidad de operación
        if (item.desired_operation === "buy") {
          const canBuy =
            listing.operation_type === "sale" ||
            listing.operation_type === "sale_or_trade";
          if (!canBuy) {
            return false;
          }
          if (
            item.max_price_mxn != null &&
            listing.price_mxn != null &&
            listing.price_mxn > item.max_price_mxn
          ) {
            return false;
          }
        } else if (item.desired_operation === "trade") {
          const canTrade =
            listing.operation_type === "trade" ||
            listing.operation_type === "sale_or_trade";
          if (!canTrade) {
            return false;
          }
        } else if (
          item.max_price_mxn != null &&
          listing.operation_type === "sale" &&
          listing.price_mxn != null &&
          listing.price_mxn > item.max_price_mxn
        ) {
          return false;
        }

        return true;
      });

      return {
        wishlistItem: item,
        matches,
      };
    });
}