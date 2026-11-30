"use client";

import { useState } from "react";
import { wishlistDesiredOperationLabels } from "@/lib/mercadojuegos/constants";
import type {
  BgListingWithSeller,
  BgWishlistItemWithSeeker,
} from "@/types/mercadojuegos";

interface CommunityWishlistSectionProps {
  items: BgWishlistItemWithSeeker[];
  myActiveListings: BgListingWithSeller[];
}

const INITIAL_VISIBLE_COUNT = 6;

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function buildOfferWhatsAppUrl(
  phone10Digits: string,
  seekerName: string,
  gameTitle: string
): string {
  const message = `Hola ${seekerName}, vi en tu Wishlist de MercadoJuegos CDMX que buscas "${gameTitle}" y tengo una publicación que te puede interesar.`;
  return `https://wa.me/52${phone10Digits}?text=${encodeURIComponent(message)}`;
}

export function CommunityWishlistSection({
  items,
  myActiveListings,
}: CommunityWishlistSectionProps) {
  const [onlyMyPublished, setOnlyMyPublished] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const enrichedItems = items
    .map((item) => {
      const wishTitle = normalizeText(item.title);
      const matchingListing =
        wishTitle.length >= 2
          ? myActiveListings.find((listing) => {
              const listingTitle = normalizeText(listing.title);
              return (
                listingTitle.includes(wishTitle) ||
                wishTitle.includes(listingTitle)
              );
            }) ?? null
          : null;

      return {
        item,
        matchingListing,
      };
    })
    .sort(
      (a, b) =>
        Number(Boolean(b.matchingListing)) - Number(Boolean(a.matchingListing))
    );

  const matchingCount = enrichedItems.filter(
    (entry) => entry.matchingListing !== null
  ).length;

  const filteredItems = onlyMyPublished
    ? enrichedItems.filter((entry) => entry.matchingListing !== null)
    : enrichedItems;

  const visibleItems = showAll
    ? filteredItems
    : filteredItems.slice(0, INITIAL_VISIBLE_COUNT);

  const hiddenCount = filteredItems.length - visibleItems.length;

  return (
    <section className="flex flex-col gap-4 border-t border-white/10 pt-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Radar de la comunidad (lo que otros buscan)
          </h2>
          <p className="text-xs text-white/65">
            Destacamos primero los juegos que ya tienes publicados para que puedas ofrecerlos por WhatsApp.
          </p>
        </div>

        {items.length > 0 && (
          <label className="inline-flex cursor-pointer items-center gap-2 self-start rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/85 transition hover:bg-white/10 sm:self-auto">
            <input
              type="checkbox"
              checked={onlyMyPublished}
              onChange={(e) => {
                setOnlyMyPublished(e.target.checked);
                setShowAll(false);
              }}
              className="h-3.5 w-3.5 rounded border-white/20 bg-zinc-900 accent-emerald-400"
            />
            <span>
              Solo lo que tengo publicado ({matchingCount})
            </span>
          </label>
        )}
      </div>

      {filteredItems.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-black/20 p-6 text-xs text-white/60 backdrop-blur">
          {onlyMyPublished
            ? "Por ahora ningún miembro de la comunidad tiene en su wishlist alguno de los juegos que tienes publicados."
            : "Aún no hay deseos publicados por otros jugadores de la comunidad."}
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map(({ item, matchingListing }) => {
              const seekerName =
                item.seeker?.display_name ?? "Jugador de la comunidad";
              const seekerPhone = item.seeker?.whatsapp_phone ?? null;
              const whatsappHref = seekerPhone
                ? buildOfferWhatsAppUrl(seekerPhone, seekerName, item.title)
                : null;

              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 backdrop-blur ${
                    matchingListing
                      ? "border-emerald-400/35 bg-emerald-500/10"
                      : "border-white/10 bg-black/20"
                  }`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {matchingListing && (
                        <span className="rounded-full border border-emerald-400/40 bg-emerald-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100">
                          ¡Tú lo tienes publicado!
                        </span>
                      )}
                      <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] text-white/85">
                        {wishlistDesiredOperationLabels[item.desired_operation]}
                      </span>
                      {item.max_price_mxn != null && (
                        <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[11px] text-amber-200">
                          Hasta ${item.max_price_mxn.toLocaleString("es-MX")} MXN
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-semibold text-white">
                      {item.title}
                    </h3>

                    {item.edition_notes && (
                      <p className="text-xs text-white/70">
                        {item.edition_notes}
                      </p>
                    )}

                    {item.notes && (
                      <p className="line-clamp-2 text-xs text-white/60">
                        {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 border-t border-white/10 pt-2.5 text-xs">
                    <div className="flex items-center justify-between text-white/65">
                      <span>{seekerName}</span>
                      <span>{item.seeker?.borough ?? "CDMX"}</span>
                    </div>

                    {whatsappHref ? (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-100 transition hover:bg-emerald-500/30"
                      >
                        Ofrecer por WhatsApp
                      </a>
                    ) : (
                      <span className="text-[11px] text-white/45">
                        Sin WhatsApp registrado en su perfil
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {filteredItems.length > INITIAL_VISIBLE_COUNT && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                {showAll
                  ? "Mostrar menos"
                  : `Ver más deseos de la comunidad (${hiddenCount} restantes)`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}