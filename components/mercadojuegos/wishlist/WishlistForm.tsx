"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  WISHLIST_FREE_ITEM_LIMIT,
  wishlistDesiredOperationLabels,
  wishlistDesiredOperations,
} from "@/lib/mercadojuegos/constants";
import { createMercadoJuegosBrowserClient } from "@/lib/mercadojuegos/supabase/client";
import type { WishlistDesiredOperation } from "@/types/mercadojuegos";

interface WishlistFormProps {
  userId: string;
  activeItemsCount: number;
}

export function WishlistForm({ userId, activeItemsCount }: WishlistFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [editionNotes, setEditionNotes] = useState("");
  const [desiredOperation, setDesiredOperation] =
    useState<WishlistDesiredOperation>("any");
  const [maxPrice, setMaxPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isLimitReached =
    WISHLIST_FREE_ITEM_LIMIT !== null &&
    activeItemsCount >= WISHLIST_FREE_ITEM_LIMIT;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (isLimitReached) {
      setErrorMessage(
        `Has alcanzado el límite de ${WISHLIST_FREE_ITEM_LIMIT} juegos activos en tu wishlist.`
      );
      return;
    }

    const cleanedTitle = title.trim();
    if (cleanedTitle.length < 2) {
      setErrorMessage("Escribe al menos 2 caracteres para el título del juego.");
      return;
    }

    let parsedMaxPrice: number | null = null;
    if (maxPrice.trim().length > 0) {
      const numeric = Number(maxPrice);
      if (!Number.isFinite(numeric) || numeric <= 0) {
        setErrorMessage(
          "El presupuesto máximo debe ser un número entero mayor a 0 MXN."
        );
        return;
      }
      parsedMaxPrice = Math.floor(numeric);
    }

    setIsSubmitting(true);
    try {
      const supabase = createMercadoJuegosBrowserClient();
      const { error } = await supabase.from("bg_wishlist_items").insert({
        user_id: userId,
        title: cleanedTitle,
        edition_notes: editionNotes.trim() || null,
        desired_operation: desiredOperation,
        max_price_mxn: parsedMaxPrice,
        notes: notes.trim() || null,
        is_active: true,
      });

      if (error) {
        setErrorMessage(`No se pudo agregar a tu wishlist: ${error.message}`);
        return;
      }

      setTitle("");
      setEditionNotes("");
      setDesiredOperation("any");
      setMaxPrice("");
      setNotes("");
      router.refresh();
    } catch {
      setErrorMessage("Ocurrió un error inesperado al guardar el juego.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/20 p-5 backdrop-blur sm:p-6"
    >
      <div className="border-b border-white/10 pb-3">
        <h2 className="text-base font-semibold text-white">
          Agregar juego que buscas
        </h2>
        <p className="mt-0.5 text-xs text-white/65">
          Cruzaremos automáticamente tu lista contra las publicaciones activas del catálogo.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1 lg:col-span-2">
          <label
            htmlFor="wish-title"
            className="text-xs font-medium text-white/85"
          >
            Título del juego <span className="text-amber-300">*</span>
          </label>
          <input
            id="wish-title"
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Brass: Birmingham, Dune: Imperium..."
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="wish-operation"
            className="text-xs font-medium text-white/85"
          >
            Modalidad buscada
          </label>
          <select
            id="wish-operation"
            value={desiredOperation}
            onChange={(e) =>
              setDesiredOperation(e.target.value as WishlistDesiredOperation)
            }
            className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
          >
            {wishlistDesiredOperations.map((op) => (
              <option key={op} value={op}>
                {wishlistDesiredOperationLabels[op]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="wish-max-price"
            className="text-xs font-medium text-white/85"
          >
            Presupuesto máx. (MXN)
          </label>
          <input
            id="wish-max-price"
            type="number"
            min={1}
            step={1}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Ej. 1500 (opcional)"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="wish-edition"
            className="text-xs font-medium text-white/85"
          >
            Edición o idioma preferido (opcional)
          </label>
          <input
            id="wish-edition"
            type="text"
            maxLength={200}
            value={editionNotes}
            onChange={(e) => setEditionNotes(e.target.value)}
            placeholder="Ej. Español (Maldito Games) o inglés"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="wish-notes"
            className="text-xs font-medium text-white/85"
          >
            Notas o juegos que ofreces a cambio (opcional)
          </label>
          <input
            id="wish-notes"
            type="text"
            maxLength={400}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej. Puedo dar Azul + diferencia en efectivo"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none"
          />
        </div>
      </div>

      {errorMessage && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-200">
          {errorMessage}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || isLimitReached}
          className="rounded-xl border border-white/15 bg-white/15 px-5 py-2 text-xs font-semibold text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Agregando..." : "+ Agregar a mi Wishlist"}
        </button>
      </div>
    </form>
  );
}