export interface BgProfile {
  id: string;
  display_name: string;
  borough: string | null;
  bio: string | null;
  whatsapp_phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface UpdateBgProfileInput {
  display_name: string;
  borough?: string | null;
  bio?: string | null;
  whatsapp_phone?: string | null;
}

export type ListingOperationType = "sale" | "trade" | "sale_or_trade";

export type ListingCondition = "new_sealed" | "like_new" | "good" | "fair";

export type ListingAvailabilityStatus =
  | "available"
  | "negotiating"
  | "reserved"
  | "sold"
  | "traded"
  | "paused";

export interface BgListing {
  id: string;
  seller_id: string;
  title: string;
  edition_notes: string | null;
  operation_type: ListingOperationType;
  price_mxn: number | null;
  trade_wishlist_notes: string | null;
  condition: ListingCondition;
  availability_status: ListingAvailabilityStatus;
  borough: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface BgListingSellerSummary {
  id: string;
  display_name: string;
  borough: string | null;
  whatsapp_phone: string | null;
}

export interface BgListingWithSeller extends BgListing {
  seller: BgListingSellerSummary | null;
}

export interface CreateBgListingInput {
  title: string;
  edition_notes?: string | null;
  operation_type: ListingOperationType;
  price_mxn?: number | null;
  trade_wishlist_notes?: string | null;
  condition: ListingCondition;
  borough?: string | null;
  description?: string | null;
}

export interface UpdateBgListingInput {
  title?: string;
  edition_notes?: string | null;
  operation_type?: ListingOperationType;
  price_mxn?: number | null;
  trade_wishlist_notes?: string | null;
  condition?: ListingCondition;
  availability_status?: ListingAvailabilityStatus;
  borough?: string | null;
  description?: string | null;
}

export interface PublicListingsFilters {
  query?: string;
  operationType?: ListingOperationType;
  maxPriceMxn?: number;
  borough?: string;
  condition?: ListingCondition;
}

export type WishlistDesiredOperation = "buy" | "trade" | "any";

export interface BgWishlistItem {
  id: string;
  user_id: string;
  title: string;
  edition_notes: string | null;
  desired_operation: WishlistDesiredOperation;
  max_price_mxn: number | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateBgWishlistItemInput {
  title: string;
  edition_notes?: string | null;
  desired_operation?: WishlistDesiredOperation;
  max_price_mxn?: number | null;
  notes?: string | null;
}

export interface BgWishlistItemWithSeeker extends BgWishlistItem {
  seeker: BgListingSellerSummary | null;
}

export interface WishlistItemMatchGroup {
  wishlistItem: BgWishlistItem;
  matches: BgListingWithSeller[];
}