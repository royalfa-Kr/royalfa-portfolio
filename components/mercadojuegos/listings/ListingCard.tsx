import Link from "next/link";
import {
  listingAvailabilityLabels,
  listingConditionLabels,
  listingOperationLabels,
  MERCADOJUEGOS_BASE_PATH,
} from "@/lib/mercadojuegos/constants";
import type {
  BgListingWithSeller,
  ListingAvailabilityStatus,
} from "@/types/mercadojuegos";

interface ListingCardProps {
  listing: BgListingWithSeller;
}

const statusBadgeStyles: Record<ListingAvailabilityStatus, string> = {
  available: "border-emerald-500/30 bg-emerald-500/15 text-emerald-200",
  negotiating: "border-amber-500/30 bg-amber-500/15 text-amber-200",
  reserved: "border-sky-500/30 bg-sky-500/15 text-sky-200",
  sold: "border-white/15 bg-white/10 text-white/60",
  traded: "border-white/15 bg-white/10 text-white/60",
  paused: "border-red-500/30 bg-red-500/15 text-red-200",
};

export function ListingCard({ listing }: ListingCardProps) {
  const formattedPrice =
    listing.price_mxn != null
      ? `$${listing.price_mxn.toLocaleString("es-MX")} MXN`
      : "Solo intercambio";

  const acceptsTrade =
    listing.operation_type === "trade" ||
    listing.operation_type === "sale_or_trade";

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-black/20 p-5 backdrop-blur transition hover:border-white/20">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs font-medium text-white/90">
            {listingOperationLabels[listing.operation_type]}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadgeStyles[listing.availability_status]}`}
          >
            {listingAvailabilityLabels[listing.availability_status]}
          </span>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">
            <Link
              href={`${MERCADOJUEGOS_BASE_PATH}/listings/${listing.id}`}
              className="hover:underline"
            >
              {listing.title}
            </Link>
          </h2>
          {listing.edition_notes && (
            <p className="mt-0.5 text-xs text-white/60">{listing.edition_notes}</p>
          )}
        </div>

        <p className="text-base font-semibold text-amber-300">{formattedPrice}</p>

        <dl className="flex flex-col gap-1 text-xs text-white/70">
          <div>
            <dt className="inline font-medium text-white/85">Condición: </dt>
            <dd className="inline">{listingConditionLabels[listing.condition]}</dd>
          </div>
          {acceptsTrade && listing.trade_wishlist_notes && (
            <div className="line-clamp-2">
              <dt className="inline font-medium text-amber-200/90">
                Busca a cambio:{" "}
              </dt>
              <dd className="inline text-white/80">
                {listing.trade_wishlist_notes}
              </dd>
            </div>
          )}
          {listing.borough && (
            <div>
              <dt className="inline font-medium text-white/85">Zona: </dt>
              <dd className="inline">{listing.borough}</dd>
            </div>
          )}
          {listing.seller && (
            <div>
              <dt className="inline font-medium text-white/85">Publicó: </dt>
              <dd className="inline">{listing.seller.display_name}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="pt-1">
        <Link
          href={`${MERCADOJUEGOS_BASE_PATH}/listings/${listing.id}`}
          className="inline-flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-white/20"
        >
          Ver detalle
        </Link>
      </div>
    </article>
  );
}