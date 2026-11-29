import type { User } from "@supabase/supabase-js";
import type { BgProfile, UpdateBgProfileInput } from "../../types/mercadojuegos";
import { createMercadoJuegosServerClient } from "./supabase/server";

/**
 * Deriva un nombre público inicial seguro a partir de los metadatos de Auth
 * o el prefijo del correo electrónico.
 */
function buildInitialDisplayName(user: User): string {
  const metaName =
    typeof user.user_metadata?.display_name === "string"
      ? user.user_metadata.display_name.trim()
      : "";

  if (metaName.length > 0) {
    return metaName;
  }

  if (user.email) {
    const prefix = user.email.split("@")[0]?.trim();
    if (prefix) {
      return prefix;
    }
  }

  return "Jugador CDMX";
}

/**
 * Asegura de forma idempotente que exista una fila en `bg_profiles` para el usuario.
 * Usa upsert con ignoreDuplicates para evitar condiciones de carrera en múltiples pestañas.
 */
export async function ensureUserProfile(user: User): Promise<BgProfile> {
  const supabase = await createMercadoJuegosServerClient();

  const initialDisplayName = buildInitialDisplayName(user);
  const initialBorough =
    typeof user.user_metadata?.borough === "string" &&
    user.user_metadata.borough.trim().length > 0
      ? user.user_metadata.borough.trim()
      : null;

  const { error: upsertError } = await supabase.from("bg_profiles").upsert(
    {
      id: user.id,
      display_name: initialDisplayName,
      borough: initialBorough,
    },
    {
      onConflict: "id",
      ignoreDuplicates: true,
    }
  );

  if (upsertError) {
    throw new Error(`No se pudo asegurar el perfil del usuario: ${upsertError.message}`);
  }

  const { data: profile, error: selectError } = await supabase
    .from("bg_profiles")
    .select("id, display_name, borough, bio, whatsapp_phone, created_at, updated_at")
    .eq("id", user.id)
    .single();

  if (selectError || !profile) {
    throw new Error(
      `No se pudo recuperar el perfil asegurado: ${selectError?.message ?? "Perfil no encontrado"}`
    );
  }

  return profile as BgProfile;
}

/**
 * Obtiene el perfil de un usuario por su ID en servidor.
 */
export async function getUserProfile(userId: string): Promise<BgProfile | null> {
  const supabase = await createMercadoJuegosServerClient();

  const { data, error } = await supabase
    .from("bg_profiles")
    .select("id, display_name, borough, bio, whatsapp_phone, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Error al consultar el perfil: ${error.message}`);
  }

  return (data as BgProfile | null) ?? null;
}

/**
 * Actualiza los campos editables del perfil propio en servidor.
 */
export async function updateUserProfile(
  userId: string,
  input: UpdateBgProfileInput
): Promise<BgProfile> {
  const supabase = await createMercadoJuegosServerClient();

  const cleanedDisplayName = input.display_name.trim();
  if (!cleanedDisplayName) {
    throw new Error("El nombre público es obligatorio.");
  }

  const cleanedBorough =
    input.borough && input.borough.trim().length > 0 ? input.borough.trim() : null;

  const cleanedBio =
    input.bio && input.bio.trim().length > 0 ? input.bio.trim() : null;

  const cleanedWhatsappPhone =
    input.whatsapp_phone !== undefined
      ? input.whatsapp_phone?.trim() || null
      : undefined;

  const { data, error } = await supabase
    .from("bg_profiles")
    .update({
      display_name: cleanedDisplayName,
      borough: cleanedBorough,
      bio: cleanedBio,
      whatsapp_phone: cleanedWhatsappPhone,
    })
    .eq("id", userId)
    .select("id, display_name, borough, bio, whatsapp_phone, created_at, updated_at")
    .single();

  if (error || !data) {
    throw new Error(`Error al actualizar el perfil: ${error?.message ?? "Sin respuesta"}`);
  }

  return data as BgProfile;
}