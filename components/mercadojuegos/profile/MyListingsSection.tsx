import Link from "next/link";
import {
  listingAvailabilityLabels,
  listingOperationLabels,
  MERCADOJUEGOS_BASE_PATH,
} from "@/lib/mercadojuegos/constants";
import type { BgListing, ListingAvailabilityStatus } from "@/types/mercadojuegos";

interface MyListingsSectionProps {
  listings: BgListing[];
}

const statusBadgeStyles: Record<ListingAvailabilityStatus, string> = {
  available: "border-emerald-500/30 bg-emerald-500/15 text-emerald-200",
  negotiating: "border-amber-500/30 bg-amber-500/15 text-amber-200",
  reserved: "border-sky-500/30 bg-sky-500/15 text-sky-200",
  sold: "border-white/15 bg-white/10 text-white/60",
  traded: "border-white/15 bg-white/10 text-white/60",
  paused: "border-red-500/30 bg-red-500/15 text-red-200",
};

export function MyListingsSection({ listings }: MyListingsSectionProps) {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-4 rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Mis publicaciones</h2>
          <p className="text-sm text-white/70">
            Historial completo de tus juegos (activos, pausados, vendidos o intercambiados).
          </p>
        </div>

        <Link
          href={`${MERCADOJUEGOS_BASE_PATH}/listings/new`}
          className="rounded-xl border border-white/15 bg-white/15 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-white/25"
        >
          + Publicar juego
        </Link>
      </div>

      {listings.length === 0 ? (
        <p className="py-4 text-center text-sm text-white/60">
          Todavía no has publicado ningún juego de mesa.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {listings.map((item) => (
            <li
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center"
            >
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`${MERCADOJUEGOS_BASE_PATH}/listings/${item.id}`}
                    className="font-medium text-white hover:underline"
                  >
                    {item.title}
                  </Link>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusBadgeStyles[item.availability_status]}`}
                  >
                    {listingAvailabilityLabels[item.availability_status]}
                  </span>
                </div>

                <p className="text-xs text-white/60">
                  {listingOperationLabels[item.operation_type]}
                  {item.price_mxn != null
                    ? ` · $${item.price_mxn.toLocaleString("es-MX")} MXN`
                    : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`${MERCADOJUEGOS_BASE_PATH}/listings/${item.id}`}
                  className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                >
                  Gestionar
                </Link>
                <Link
                  href={`${MERCADOJUEGOS_BASE_PATH}/listings/${item.id}/edit`}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  Editar
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}