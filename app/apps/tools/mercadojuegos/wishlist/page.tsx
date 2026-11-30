import { CommunityWishlistSection } from "@/components/mercadojuegos/wishlist/CommunityWishlistSection";
import { WishlistForm } from "@/components/mercadojuegos/wishlist/WishlistForm";
import { WishlistManager } from "@/components/mercadojuegos/wishlist/WishlistManager";
import { requireAuthUser } from "@/lib/mercadojuegos/auth";
import { getPublicListings } from "@/lib/mercadojuegos/listings";
import { ensureUserProfile } from "@/lib/mercadojuegos/profiles";
import {
  buildWishlistMatchGroups,
  getCommunityWishlistItems,
  getUserWishlistItems,
} from "@/lib/mercadojuegos/wishlist";

export default async function MercadoJuegosWishlistPage() {
  const user = await requireAuthUser("/apps/tools/mercadojuegos/wishlist");
  await ensureUserProfile(user);

  const [myWishlist, activeListings, communityWishlist] = await Promise.all([
    getUserWishlistItems(user.id),
    getPublicListings(),
    getCommunityWishlistItems(user.id),
  ]);

  const matchGroups = buildWishlistMatchGroups(
    myWishlist,
    activeListings,
    user.id
  );

  const activeItemsCount = myWishlist.filter((item) => item.is_active).length;
  const totalMatchesCount = matchGroups.reduce(
    (sum, group) => sum + group.matches.length,
    0
  );

  const myActiveListings = activeListings.filter(
    (listing) => listing.seller_id === user.id
  );

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-white">Mi Wishlist</h1>
          <p className="text-sm text-white/70">
            Registra los juegos que buscas y detecta publicaciones compatibles en CDMX.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-white/75">
          <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
            Activos: <strong className="text-white">{activeItemsCount}</strong>
          </span>
          <span className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-emerald-200">
            Coincidencias: <strong>{totalMatchesCount}</strong>
          </span>
        </div>
      </div>

      <WishlistForm userId={user.id} activeItemsCount={activeItemsCount} />

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-white">
          Mis juegos buscados ({myWishlist.length})
        </h2>
        <WishlistManager items={myWishlist} matchGroups={matchGroups} />
      </div>

      <CommunityWishlistSection
        items={communityWishlist}
        myActiveListings={myActiveListings} />
    </section>
  );
}