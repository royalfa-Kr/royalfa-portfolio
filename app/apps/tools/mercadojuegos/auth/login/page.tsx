import { Suspense } from "react";
import { LoginForm } from "@/components/mercadojuegos/auth/LoginForm";
import { redirectIfAuthenticated } from "@/lib/mercadojuegos/auth";

export default async function MercadoJuegosLoginPage() {
  await redirectIfAuthenticated();

  return (
    <section className="py-4">
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-black/20 p-6 text-sm text-white/70">
            Cargando formulario de acceso...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </section>
  );
}