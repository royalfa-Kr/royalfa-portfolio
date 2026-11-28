import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { MERCADOJUEGOS_BASE_PATH } from "./constants";
import { createMercadoJuegosServerClient } from "./supabase/server";

/**
 * Valida que la ruta de retorno pertenezca exclusivamente a MercadoJuegos
 * para evitar redirecciones abiertas (Open Redirect).
 */
export function sanitizeMercadoJuegosRedirect(nextPath?: string | null): string {
  const defaultRedirect = `${MERCADOJUEGOS_BASE_PATH}/profile`;

  if (!nextPath || typeof nextPath !== "string") {
    return defaultRedirect;
  }

  if (!nextPath.startsWith(`${MERCADOJUEGOS_BASE_PATH}/`) && nextPath !== MERCADOJUEGOS_BASE_PATH) {
    return defaultRedirect;
  }

  return nextPath;
}

/**
 * Obtiene el usuario autenticado actual desde el servidor verificando el JWT
 * directamente contra Supabase Auth.
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createMercadoJuegosServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

/**
 * Protege Server Components / páginas privadas de MercadoJuegos.
 * Si no hay sesión válida, redirige al login preservando la ruta destino.
 */
export async function requireAuthUser(returnTo?: string): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    const safeReturnTo = sanitizeMercadoJuegosRedirect(returnTo);
    const loginUrl = `${MERCADOJUEGOS_BASE_PATH}/auth/login?next=${encodeURIComponent(safeReturnTo)}`;
    redirect(loginUrl);
  }

  return user;
}

/**
 * Redirige a /profile si el usuario ya tiene sesión activa
 * (útil en las páginas de /auth/login y /auth/register).
 */
export async function redirectIfAuthenticated(): Promise<void> {
  const user = await getCurrentUser();

  if (user) {
    redirect(`${MERCADOJUEGOS_BASE_PATH}/profile`);
  }
}