import Link from "next/link";
import { ListingCard } from "@/components/mercadojuegos/listings/ListingCard";
import { ListingsFilterBar } from "@/components/mercadojuegos/listings/ListingsFilterBar";
import {
  listingConditions,
  listingOperationTypes,
  MERCADOJUEGOS_BASE_PATH,
} from "@/lib/mercadojuegos/constants";
import { getPublicListings } from "@/lib/mercadojuegos/listings";
import type {
  ListingCondition,
  ListingOperationType,
  PublicListingsFilters,
} from "@/types/mercadojuegos";

interface ListingsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSingleParam(
  value: string | string[] | undefined
): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

function parseFiltersFromSearchParams(
  rawParams: Record<string, string | string[] | undefined>
): PublicListingsFilters {
  const query = getSingleParam(rawParams.q)?.trim();
  const rawOp = getSingleParam(rawParams.op);
  const rawMaxPrice = getSingleParam(rawParams.maxPrice);
  const borough = getSingleParam(rawParams.borough)?.trim();
  const rawCondition = getSingleParam(rawParams.condition);

  const operationType =
    rawOp && listingOperationTypes.includes(rawOp as ListingOperationType)
      ? (rawOp as ListingOperationType)
      : undefined;

  const parsedPrice = rawMaxPrice ? Number(rawMaxPrice) : NaN;
  const maxPriceMxn =
    Number.isFinite(parsedPrice) && parsedPrice > 0
      ? Math.floor(parsedPrice)
      : undefined;

  const condition =
    rawCondition &&
    listingConditions.includes(rawCondition as ListingCondition)
      ? (rawCondition as ListingCondition)
      : undefined;

  return {
    query: query || undefined,
    operationType,
    maxPriceMxn,
    borough: borough || undefined,
    condition,
  };
}

export default async function MercadoJuegosListingsPage({
  searchParams,
}: ListingsPageProps) {
  const resolvedParams = await searchParams;
  const filters = parseFiltersFromSearchParams(resolvedParams);
  const listings = await getPublicListings(filters);

  const hasActiveFilters = Boolean(
    filters.query ||
      filters.operationType ||
      filters.maxPriceMxn != null ||
      filters.borough ||
      filters.condition
  );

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

      <ListingsFilterBar initialFilters={filters} />

      <div className="flex items-center justify-between text-xs text-white/60">
        <span>
          {listings.length === 1
            ? "1 publicación encontrada"
            : `${listings.length} publicaciones encontradas`}
        </span>
        {hasActiveFilters && (
          <span>Mostrando resultados filtrados</span>
        )}
      </div>

      {listings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-10 text-center backdrop-blur">
          <p className="text-base font-medium text-white">
            {hasActiveFilters
              ? "No encontramos publicaciones con esos filtros."
              : "Aún no hay juegos publicados en el catálogo."}
          </p>
          <p className="max-w-md text-sm text-white/60">
            {hasActiveFilters
              ? "Prueba ampliando el presupuesto, cambiando de alcaldía o limpiando los filtros activos."
              : "Sé el primero en compartir un juego de mesa disponible para venta o intercambio en CDMX."}
          </p>
          {hasActiveFilters ? (
            <Link
              href={`${MERCADOJUEGOS_BASE_PATH}/listings`}
              className="mt-2 rounded-xl border border-white/15 bg-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/25"
            >
              Limpiar filtros
            </Link>
          ) : (
            <Link
              href={`${MERCADOJUEGOS_BASE_PATH}/listings/new`}
              className="mt-2 rounded-xl border border-white/15 bg-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/25"
            >
              Publicar el primer juego
            </Link>
          )}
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