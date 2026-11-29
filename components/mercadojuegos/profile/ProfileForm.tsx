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

function normalizeMexicanPhone(raw: string): string {
  const digitsOnly = raw.replace(/\D/g, "");
  if (digitsOnly.length === 12 && digitsOnly.startsWith("52")) {
    return digitsOnly.slice(2);
  }
  if (digitsOnly.length === 13 && digitsOnly.startsWith("521")) {
    return digitsOnly.slice(3);
  }
  return digitsOnly;
}

export function ProfileForm({ profile, userEmail }: ProfileFormProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [borough, setBorough] = useState(profile.borough ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [whatsappPhone, setWhatsappPhone] = useState(
    profile.whatsapp_phone ?? ""
  );
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const cleanedName = displayName.trim();
    if (!cleanedName) {
      setFeedback({
        type: "error",
        message: "El nombre público no puede quedar vacío.",
      });
      return;
    }

    const cleanedPhone = normalizeMexicanPhone(whatsappPhone);
    if (cleanedPhone.length > 0 && cleanedPhone.length !== 10) {
      setFeedback({
        type: "error",
        message:
          "El número de WhatsApp debe tener exactamente 10 dígitos (ej. 5512345678) o dejarse vacío.",
      });
      return;
    }

    setIsSaving(true);
    try {
      const supabase = createMercadoJuegosBrowserClient();
      const { error } = await supabase
        .from("bg_profiles")
        .update({
          display_name: cleanedName,
          borough: borough.trim() || null,
          bio: bio.trim() || null,
          whatsapp_phone: cleanedPhone || null,
        })
        .eq("id", profile.id);

      if (error) {
        setFeedback({
          type: "error",
          message: `No se pudo guardar el perfil: ${error.message}`,
        });
        return;
      }

      setWhatsappPhone(cleanedPhone);
      setFeedback({
        type: "success",
        message: "Perfil actualizado correctamente.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Ocurrió un error inesperado al actualizar tu perfil.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-2xl flex-col gap-5 rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur"
    >
      <div className="border-b border-white/10 pb-4">
        <h1 className="text-xl font-semibold text-white">Perfil de jugador</h1>
        <p className="mt-1 text-sm text-white/70">
          Cuenta asociada: <span className="text-white/90">{userEmail}</span>
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="display_name"
          className="text-sm font-medium text-white/90"
        >
          Nombre o alias público <span className="text-amber-300">*</span>
        </label>
        <input
          id="display_name"
          type="text"
          required
          maxLength={60}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Ej. Roy / Estratega CDMX"
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="borough"
            className="text-sm font-medium text-white/90"
          >
            Alcaldía habitual en CDMX
          </label>
          <select
            id="borough"
            value={borough}
            onChange={(e) => setBorough(e.target.value)}
            className="rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
          >
            <option value="">Selecciona una alcaldía (opcional)</option>
            {cdmxBoroughs.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="whatsapp_phone"
            className="text-sm font-medium text-white/90"
          >
            WhatsApp de contacto (10 dígitos)
          </label>
          <input
            id="whatsapp_phone"
            type="tel"
            inputMode="numeric"
            maxLength={15}
            value={whatsappPhone}
            onChange={(e) => setWhatsappPhone(e.target.value)}
            placeholder="Ej. 5512345678 (opcional)"
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none"
          />
          <p className="text-[11px] text-white/55">
            Solo se muestra a usuarios con sesión iniciada dentro de tus publicaciones activas.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="bio" className="text-sm font-medium text-white/90">
          Notas de entrega o gustos lúdicos (opcional)
        </label>
        <textarea
          id="bio"
          rows={4}
          maxLength={400}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Ej. Entrego en Metro Zapata o Parque Delta fines de semana. Busco euros medios y juegos cooperativos."
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none"
        />
      </div>

      {feedback && (
        <p
          className={`rounded-xl border px-3.5 py-2.5 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
              : "border-red-500/30 bg-red-500/10 text-red-200"
          }`}
        >
          {feedback.message}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl border border-white/15 bg-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Guardando..." : "Guardar perfil"}
        </button>
      </div>
    </form>
  );
}