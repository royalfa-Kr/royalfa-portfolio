import Link from "next/link";
import { ListingCard } from "@/components/mercadojuegos/listings/ListingCard";
import { MERCADOJUEGOS_BASE_PATH } from "@/lib/mercadojuegos/constants";
import { getPublicListings } from "@/lib/mercadojuegos/listings";

export default async function MercadoJuegosListingsPage() {
  const listings = await getPublicListings();

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 py-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Publicaciones</h1>
          <p className="text-sm text-white/70">
            Juegos de mesa disponibles para venta e intercambio en CDMX.
          </p>
        </div>

        <Link
          href={`${MERCADOJUEGOS_BASE_PATH}/listings/new`}
          className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/15 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/25"
        >
          + Nueva publicación
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-10 text-center backdrop-blur">
          <p className="text-base font-medium text-white">
            Aún no hay juegos publicados en el catálogo.
          </p>
          <p className="max-w-md text-sm text-white/60">
            Sé el primero en compartir un juego de mesa disponible para venta o
            intercambio en CDMX.
          </p>
          <Link
            href={`${MERCADOJUEGOS_BASE_PATH}/listings/new`}
            className="mt-2 rounded-xl border border-white/15 bg-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/25"
          >
            Publicar el primer juego
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </section>
  );
}