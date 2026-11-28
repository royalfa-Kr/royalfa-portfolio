"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MERCADOJUEGOS_BASE_PATH,
} from "@/lib/mercadojuegos/constants";
import { createMercadoJuegosBrowserClient } from "@/lib/mercadojuegos/supabase/client";

function getSafeNextPath(nextParam: string | null): string {
  const defaultPath = `${MERCADOJUEGOS_BASE_PATH}/profile`;
  if (!nextParam) return defaultPath;
  if (
    nextParam !== MERCADOJUEGOS_BASE_PATH &&
    !nextParam.startsWith(`${MERCADOJUEGOS_BASE_PATH}/`)
  ) {
    return defaultPath;
  }
  return nextParam;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Por favor ingresa tu correo electrónico y contraseña.");
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createMercadoJuegosBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMessage("Credenciales inválidas o correo no verificado. Verifica tus datos.");
        setIsLoading(false);
        return;
      }

      const targetPath = getSafeNextPath(searchParams.get("next"));
      router.push(targetPath);
      router.refresh();
    } catch {
      setErrorMessage("Ocurrió un error inesperado al iniciar sesión. Intenta de nuevo.");
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-md flex-col gap-5 rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur"
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-white">Iniciar sesión</h1>
        <p className="text-sm text-white/70">
          Accede a tu cuenta de MercadoJuegos para gestionar tu perfil y tus juegos.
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

      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-email" className="text-sm font-medium text-white/90">
          Correo electrónico
        </label>
        <input
          id="login-email"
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
        <label htmlFor="login-password" className="text-sm font-medium text-white/90">
          Contraseña
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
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
        {isLoading ? "Iniciando sesión..." : "Entrar"}
      </button>

      <p className="text-center text-sm text-white/70">
        ¿Aún no tienes cuenta?{" "}
        <Link
          href={`${MERCADOJUEGOS_BASE_PATH}/auth/register`}
          className="font-medium text-white underline underline-offset-4 hover:text-white/80"
        >
          Regístrate aquí
        </Link>
      </p>
    </form>
  );
}