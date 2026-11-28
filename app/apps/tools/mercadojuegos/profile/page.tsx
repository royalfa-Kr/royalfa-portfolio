import { ProfileForm } from "@/components/mercadojuegos/profile/ProfileForm";
import { requireAuthUser } from "@/lib/mercadojuegos/auth";
import { MERCADOJUEGOS_BASE_PATH } from "@/lib/mercadojuegos/constants";
import { ensureUserProfile } from "@/lib/mercadojuegos/profiles";

export default async function MercadoJuegosProfilePage() {
  const user = await requireAuthUser(`${MERCADOJUEGOS_BASE_PATH}/profile`);
  const profile = await ensureUserProfile(user);

  return (
    <section className="py-4">
      <ProfileForm
        profile={profile}
        userEmail={user.email ?? "Sin correo asociado"}
      />
    </section>
  );
}