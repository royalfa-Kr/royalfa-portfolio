"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { cdmxBoroughs } from "@/lib/mercadojuegos/constants";
import { createMercadoJuegosBrowserClient } from "@/lib/mercadojuegos/supabase/client";
import type { BgProfile } from "@/types/mercadojuegos";

interface ProfileFormProps {
  profile: BgProfile;
  userEmail: string;
}

export function ProfileForm({ profile, userEmail }: ProfileFormProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [borough, setBorough] = useState(profile.borough ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = displayName.trim();
    if (trimmedName.length < 2) {
      setErrorMessage("El nombre público debe tener al menos 2 caracteres.");
      return;
    }

    if (bio.trim().length > 300) {
      setErrorMessage("La biografía no puede superar los 300 caracteres.");
      return;
    }

    setIsSaving(true);

    try {
      const supabase = createMercadoJuegosBrowserClient();
      const { error } = await supabase
        .from("bg_profiles")
        .update({
          display_name: trimmedName,
          borough: borough.trim() ? borough.trim() : null,
          bio: bio.trim() ? bio.trim() : null,
        })
        .eq("id", profile.id);

      if (error) {
        setErrorMessage(`No se pudo guardar el perfil: ${error.message}`);
        setIsSaving(false);
        return;
      }

      setSuccessMessage("Perfil actualizado correctamente.");
      setIsSaving(false);
      router.refresh();
    } catch {
      setErrorMessage("Ocurrió un error inesperado al actualizar el perfil.");
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-2xl flex-col gap-5 rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur"
    >
      <div className="flex flex-col gap-1 border-b border-white/10 pb-4">
        <h1 className="text-xl font-semibold text-white">Mi perfil</h1>
        <p className="text-sm text-white/70">
          Información visible para coordinar compras, ventas e intercambios en CDMX.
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
        <label className="text-sm font-medium text-white/70">
          Correo electrónico (cuenta)
        </label>
        <input
          type="text"
          disabled
          value={userEmail}
          className="cursor-not-allowed rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white/50"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="profile-display-name" className="text-sm font-medium text-white/90">
          Nombre o alias público
        </label>
        <input
          id="profile-display-name"
          type="text"
          required
          disabled={isSaving}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none disabled:opacity-50"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="profile-borough" className="text-sm font-medium text-white/90">
          Alcaldía o zona habitual en CDMX
        </label>
        <select
          id="profile-borough"
          disabled={isSaving}
          value={borough}
          onChange={(e) => setBorough(e.target.value)}
          className="rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none disabled:opacity-50"
        >
          <option value="">Sin especificar</option>
          {cdmxBoroughs.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="profile-bio" className="text-sm font-medium text-white/90">
          Sobre ti / juegos favoritos (opcional)
        </label>
        <textarea
          id="profile-bio"
          rows={3}
          maxLength={300}
          disabled={isSaving}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Ej. Me gustan los eurogames y juegos de cartas LCG. Puedo entregar en puntos medios de Benito Juárez o Coyoacán."
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none disabled:opacity-50"
        />
        <span className="text-right text-xs text-white/40">{bio.length}/300</span>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl border border-white/15 bg-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}