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
import type { ListingAvailabilityStatus } from "@/types/mercadojuegos";

interface ListingDetailPageProps {
  params: Promise<{ id: string }>;
}

const statusBadgeStyles: Record<ListingAvailabilityStatus, string> = {
  available: "border-emerald-500/30 bg-emerald-500/15 text-emerald-200",
  negotiating: "border-amber-500/30 bg-amber-500/15 text-amber-200",
  reserved: "border-sky-500/30 bg-sky-500/15 text-sky-200",
  sold: "border-white/15 bg-white/10 text-white/60",
  traded: "border-white/15 bg-white/10 text-white/60",
  paused: "border-red-500/30 bg-red-500/15 text-red-200",
};

function buildWhatsAppUrl(
  phone10Digits: string,
  sellerName: string,
  gameTitle: string
): string {
  const message = `Hola ${sellerName}, vi tu publicación de "${gameTitle}" en MercadoJuegos CDMX y me interesa.`;
  return `https://wa.me/52${phone10Digits}?text=${encodeURIComponent(message)}`;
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

  const isOwner = Boolean(currentUser && currentUser.id === listing.seller_id);
  const formattedPrice =
    listing.price_mxn != null
      ? `$${listing.price_mxn.toLocaleString("es-MX")} MXN`
      : "Solo intercambio";

  const formattedDate = new Date(listing.created_at).toLocaleDateString(
    "es-MX",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  const sellerWhatsapp = listing.seller?.whatsapp_phone ?? null;
  const whatsappHref =
    currentUser && !isOwner && sellerWhatsapp
      ? buildWhatsAppUrl(
          sellerWhatsapp,
          listing.seller?.display_name ?? "compañero",
          listing.title
        )
      : null;

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-4">
      <div>
        <Link
          href={`${MERCADOJUEGOS_BASE_PATH}/listings`}
          className="text-xs font-medium text-white/70 hover:text-white"
        >
          ← Volver al catálogo
        </Link>
      </div>

      <article className="flex flex-col gap-6 rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
              {listingOperationLabels[listing.operation_type]}
            </span>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-medium ${statusBadgeStyles[listing.availability_status]}`}
            >
              {listingAvailabilityLabels[listing.availability_status]}
            </span>
          </div>
          <span className="text-xs text-white/50">
            Publicado el {formattedDate}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            {listing.title}
          </h1>
          {listing.edition_notes && (
            <p className="text-sm text-white/70">{listing.edition_notes}</p>
          )}
          <p className="mt-2 text-xl font-semibold text-amber-300">
            {formattedPrice}
          </p>
        </div>

        <dl className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-white/55">Condición física</dt>
            <dd className="mt-0.5 font-medium text-white">
              {listingConditionLabels[listing.condition]}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-white/55">Alcaldía / Zona de entrega</dt>
            <dd className="mt-0.5 font-medium text-white">
              {listing.borough ?? listing.seller?.borough ?? "No especificada"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-white/55">Publicado por</dt>
            <dd className="mt-0.5 font-medium text-white">
              {listing.seller?.display_name ?? "Usuario de la comunidad"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-white/55">Estado de disponibilidad</dt>
            <dd className="mt-0.5 font-medium text-white">
              {listingAvailabilityLabels[listing.availability_status]}
            </dd>
          </div>
        </dl>

        {listing.trade_wishlist_notes && (
          <div className="flex flex-col gap-1.5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-amber-200">
              Juegos buscados a cambio
            </h2>
            <p className="whitespace-pre-line text-sm text-white/85">
              {listing.trade_wishlist_notes}
            </p>
          </div>
        )}

        {listing.description && (
          <div className="flex flex-col gap-1.5">
            <h2 className="text-sm font-semibold text-white">
              Descripción y notas adicionales
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-white/80">
              {listing.description}
            </p>
          </div>
        )}

        {isOwner ? (
          <div className="flex flex-col gap-3">
            <ListingOwnerControls
              listingId={listing.id}
              sellerId={listing.seller_id}
              currentStatus={listing.availability_status}
            />
            {!sellerWhatsapp && (
              <p className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-xs text-amber-200/90">
                Aún no has configurado un WhatsApp de contacto.{" "}
                <Link
                  href={`${MERCADOJUEGOS_BASE_PATH}/profile`}
                  className="font-semibold underline hover:text-amber-100"
                >
                  Agrégalo en tu perfil
                </Link>{" "}
                para que otros usuarios registrados puedan escribirte directo.
              </p>
            )}
          </div>
        ) : (
          <div className="border-t border-white/10 pt-4">
            {currentUser ? (
              whatsappHref ? (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/20 px-5 py-2.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30"
                  >
                    Contactar por WhatsApp ({sellerWhatsapp})
                  </a>
                  <span className="text-xs text-white/55">
                    Se abrirá WhatsApp con un mensaje prellenado sobre este juego.
                  </span>
                </div>
              ) : (
                <p className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
                  Este vendedor aún no ha registrado un número de WhatsApp de contacto.
                </p>
              )
            ) : (
              <Link
                href={`${MERCADOJUEGOS_BASE_PATH}/auth/login?next=${encodeURIComponent(
                  `${MERCADOJUEGOS_BASE_PATH}/listings/${listing.id}`
                )}`}
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/25"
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