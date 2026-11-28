import { RegisterForm } from "@/components/mercadojuegos/auth/RegisterForm";
import { redirectIfAuthenticated } from "@/lib/mercadojuegos/auth";

export default async function MercadoJuegosRegisterPage() {
  await redirectIfAuthenticated();

  return (
    <section className="py-4">
      <RegisterForm />
    </section>
  );
}