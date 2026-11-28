import Link from "next/link";
import { LogoutButton } from "@/components/mercadojuegos/auth/LogoutButton";
import { getCurrentUser } from "@/lib/mercadojuegos/auth";
import {
  MERCADOJUEGOS_BASE_PATH,
  mercadoJuegosSections,
} from "@/lib/mercadojuegos/constants";

export async function AppHeader() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-white/10 bg-black/20 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <Link
              href={MERCADOJUEGOS_BASE_PATH}
              className="text-2xl font-bold tracking-tight text-white"
            >
              MercadoJuegos
            </Link>
            <p className="max-w-2xl text-sm text-white/70">
              Compra, venta e intercambio de juegos de mesa en CDMX.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user ? (
              <>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/80">
                  {user.email}
                </span>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link
                  href={`${MERCADOJUEGOS_BASE_PATH}/auth/login`}
                  className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                >
                  Iniciar sesión
                </Link>
                <Link
                  href={`${MERCADOJUEGOS_BASE_PATH}/auth/register`}
                  className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>

        <nav className="flex flex-wrap gap-2">
          {mercadoJuegosSections.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              {section.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}