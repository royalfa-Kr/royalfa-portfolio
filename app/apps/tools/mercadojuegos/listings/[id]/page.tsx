import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingOwnerControls } from "@/components/mercadojuegos/listings/ListingOwnerControls";
import { getCurrentUser } from "@/lib/mercadojuegos/auth";
import {
  listingAvailabilityLabels,
  listingConditionLabels,
  listingOperationLabels,
  MERCADOJUEGOS_BASE_PATH,
} from "@/lib/mercadojuegos/constants";
import { getListingById } from "@/lib/mercadojuegos/listings";

interface ListingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function MercadoJuegosListingDetailPage({
  params,
}: ListingDetailPageProps) {
  const { id } = await params;
  const [listing, currentUser] = await Promise.all([
    getListingById(id),
    getCurrentUser(),
  ]);

  if (!listing) {
    notFound();
  }

  const isOwner = currentUser?.id === listing.seller_id;
  const formattedPrice =
    listing.price_mxn != null
      ? `$${listing.price_mxn.toLocaleString("es-MX")} MXN`
      : "Solo intercambio";

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-4">
      <div>
        <Link
          href={`${MERCADOJUEGOS_BASE_PATH}/listings`}
          className="text-sm text-white/70 transition hover:text-white"
        >
          ← Volver a publicaciones
        </Link>
      </div>

      {isOwner && (
        <ListingOwnerControls
          listingId={listing.id}
          sellerId={listing.seller_id}
          currentStatus={listing.availability_status}
        />
      )}

      <article className="flex flex-col gap-6 rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur">
        <div className="flex flex-col gap-2 border-b border-white/10 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
              {listingOperationLabels[listing.operation_type]}
            </span>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200">
              {listingAvailabilityLabels[listing.availability_status]}
            </span>
          </div>

          <h1 className="mt-1 text-2xl font-bold text-white">{listing.title}</h1>
          {listing.edition_notes && (
            <p className="text-sm text-white/70">{listing.edition_notes}</p>
          )}
          <p className="mt-2 text-2xl font-semibold text-amber-300">
            {formattedPrice}
          </p>
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <dt className="text-xs text-white/50">Condición física</dt>
            <dd className="mt-1 font-medium text-white">
              {listingConditionLabels[listing.condition]}
            </dd>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <dt className="text-xs text-white/50">Zona de entrega en CDMX</dt>
            <dd className="mt-1 font-medium text-white">
              {listing.borough || "Sin especificar"}
            </dd>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <dt className="text-xs text-white/50">Publicado por</dt>
            <dd className="mt-1 font-medium text-white">
              {listing.seller?.display_name ?? "Usuario de MercadoJuegos"}
            </dd>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <dt className="text-xs text-white/50">Fecha de publicación</dt>
            <dd className="mt-1 font-medium text-white">
              {new Date(listing.created_at).toLocaleDateString("es-MX", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </dd>
          </div>
        </dl>

        {listing.trade_wishlist_notes && (
          <div className="flex flex-col gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <h2 className="text-sm font-semibold text-white">
              Busca a cambio
            </h2>
            <p className="whitespace-pre-line text-sm text-white/80">
              {listing.trade_wishlist_notes}
            </p>
          </div>
        )}

        {listing.description && (
          <div className="flex flex-col gap-1.5">
            <h2 className="text-sm font-semibold text-white">
              Descripción y puntos de entrega
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-white/80">
              {listing.description}
            </p>
          </div>
        )}

        {!isOwner && (
          <div className="border-t border-white/10 pt-5">
            {currentUser ? (
              <Link
                href={`${MERCADOJUEGOS_BASE_PATH}/messages?listing=${listing.id}`}
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/25"
              >
                Enviar mensaje al vendedor
              </Link>
            ) : (
              <Link
                href={`${MERCADOJUEGOS_BASE_PATH}/auth/login?next=${encodeURIComponent(
                  `${MERCADOJUEGOS_BASE_PATH}/listings/${listing.id}`
                )}`}
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
              >
                Inicia sesión para contactar al vendedor
              </Link>
            )}
          </div>
        )}
      </article>
    </section>
  );
}