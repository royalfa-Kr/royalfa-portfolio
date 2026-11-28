import { requireAuthUser } from "@/lib/mercadojuegos/auth";
import { MERCADOJUEGOS_BASE_PATH } from "@/lib/mercadojuegos/constants";

export default async function MercadoJuegosWishlistPage() {
  await requireAuthUser(`${MERCADOJUEGOS_BASE_PATH}/wishlist`);

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-3 rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur">
      <h1 className="text-xl font-semibold text-white">Wishlist</h1>
      <p className="text-sm text-white/70">
        Sección protegida para usuarios autenticados. Aquí podrás registrar los
        juegos de mesa que buscas en próximos sprints.
      </p>
    </section>
  );
}