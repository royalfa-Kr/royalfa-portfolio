export type ListingOperationType = "sale" | "trade" | "sale_or_trade";

export type ListingCondition =
  | "new"
  | "like_new"
  | "good"
  | "used_with_details"
  | "incomplete";

export type ListingAvailabilityStatus =
  | "available"
  | "negotiating"
  | "reserved"
  | "sold"
  | "traded"
  | "paused";

export interface SectionLink {
  href: string;
  label: string;
  description?: string;
}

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
  whatsapp_phone: string | null;
}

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

export interface UpdateBgListingInput extends CreateBgListingInput {
  availability_status: ListingAvailabilityStatus;
}

export interface PublicListingsFilters {
  query?: string;
  operationType?: ListingOperationType;
  maxPriceMxn?: number;
  borough?: string;
  condition?: ListingCondition;
}