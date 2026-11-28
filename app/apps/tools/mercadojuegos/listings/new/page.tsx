import { requireAuthUser } from "@/lib/mercadojuegos/auth";
import { MERCADOJUEGOS_BASE_PATH } from "@/lib/mercadojuegos/constants";

export default async function MercadoJuegosNewListingPage() {
  await requireAuthUser(`${MERCADOJUEGOS_BASE_PATH}/listings/new`);

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-3 rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur">
      <h1 className="text-xl font-semibold text-white">Nueva publicación</h1>
      <p className="text-sm text-white/70">
        Sección protegida para usuarios autenticados. El formulario de alta de
        juegos para venta o intercambio se habilitará en el siguiente sprint.
      </p>
    </section>
  );
}