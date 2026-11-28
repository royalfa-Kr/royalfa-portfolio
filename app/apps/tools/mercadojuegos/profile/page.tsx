import { MyListingsSection } from "@/components/mercadojuegos/profile/MyListingsSection";
import { ProfileForm } from "@/components/mercadojuegos/profile/ProfileForm";
import { requireAuthUser } from "@/lib/mercadojuegos/auth";
import { MERCADOJUEGOS_BASE_PATH } from "@/lib/mercadojuegos/constants";
import { getListingsBySeller } from "@/lib/mercadojuegos/listings";
import { ensureUserProfile } from "@/lib/mercadojuegos/profiles";

export default async function MercadoJuegosProfilePage() {
  const user = await requireAuthUser(`${MERCADOJUEGOS_BASE_PATH}/profile`);
  const [profile, myListings] = await Promise.all([
    ensureUserProfile(user),
    getListingsBySeller(user.id),
  ]);

  return (
    <section className="flex flex-col gap-6 py-4">
      <ProfileForm
        profile={profile}
        userEmail={user.email ?? "Sin correo asociado"}
      />
      <MyListingsSection listings={myListings} />
    </section>
  );
}