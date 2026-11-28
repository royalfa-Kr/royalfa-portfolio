"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  cdmxBoroughs,
  MERCADOJUEGOS_BASE_PATH,
} from "@/lib/mercadojuegos/constants";
import { createMercadoJuegosBrowserClient } from "@/lib/mercadojuegos/supabase/client";

export function RegisterForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [borough, setBorough] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = displayName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setErrorMessage("El nombre público debe tener al menos 2 caracteres.");
      return;
    }

    if (!trimmedEmail) {
      setErrorMessage("Ingresa un correo electrónico válido.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createMercadoJuegosBrowserClient();
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            display_name: trimmedName,
            borough: borough || null,
          },
        },
      });

      if (error) {
        setErrorMessage(error.message || "No se pudo completar el registro.");
        setIsLoading(false);
        return;
      }

      if (data.session) {
        router.push(`${MERCADOJUEGOS_BASE_PATH}/profile`);
        router.refresh();
        return;
      }

      setSuccessMessage(
        "Registro exitoso. Revisa tu bandeja de entrada para confirmar tu correo antes de iniciar sesión."
      );
      setIsLoading(false);
    } catch {
      setErrorMessage("Ocurrió un error inesperado al crear la cuenta. Intenta de nuevo.");
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-md flex-col gap-5 rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur"
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-white">Crear cuenta</h1>
        <p className="text-sm text-white/70">
          Únete a la comunidad de juegos de mesa en CDMX.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          {successMessage}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="register-name" className="text-sm font-medium text-white/90">
          Nombre o alias público
        </label>
        <input
          id="register-name"
          type="text"
          required
          disabled={isLoading}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Ej. Royalfa"
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none disabled:opacity-50"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="register-borough" className="text-sm font-medium text-white/90">
          Alcaldía o zona (opcional)
        </label>
        <select
          id="register-borough"
          disabled={isLoading}
          value={borough}
          onChange={(e) => setBorough(e.target.value)}
          className="rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none disabled:opacity-50"
        >
          <option value="">Selecciona una alcaldía...</option>
          {cdmxBoroughs.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="register-email" className="text-sm font-medium text-white/90">
          Correo electrónico
        </label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          required
          disabled={isLoading}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@correo.com"
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none disabled:opacity-50"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="register-password" className="text-sm font-medium text-white/90">
          Contraseña (mínimo 6 caracteres)
        </label>
        <input
          id="register-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          disabled={isLoading}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none disabled:opacity-50"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="mt-1 rounded-xl border border-white/15 bg-white/15 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Creando cuenta..." : "Registrarme"}
      </button>

      <p className="text-center text-sm text-white/70">
        ¿Ya tienes cuenta?{" "}
        <Link
          href={`${MERCADOJUEGOS_BASE_PATH}/auth/login`}
          className="font-medium text-white underline underline-offset-4 hover:text-white/80"
        >
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}