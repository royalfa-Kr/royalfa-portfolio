import { ListingForm } from "@/components/mercadojuegos/listings/ListingForm";
import { requireAuthUser } from "@/lib/mercadojuegos/auth";
import { MERCADOJUEGOS_BASE_PATH } from "@/lib/mercadojuegos/constants";
import { ensureUserProfile } from "@/lib/mercadojuegos/profiles";

export default async function MercadoJuegosNewListingPage() {
  const user = await requireAuthUser(`${MERCADOJUEGOS_BASE_PATH}/listings/new`);
  const profile = await ensureUserProfile(user);

  return (
    <section className="py-4">
      <ListingForm
        mode="create"
        userId={user.id}
        defaultBorough={profile.borough}
      />
    </section>
  );
}