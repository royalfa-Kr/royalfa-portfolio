"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  listingAvailabilityLabels,
  listingAvailabilityStatuses,
  MERCADOJUEGOS_BASE_PATH,
} from "@/lib/mercadojuegos/constants";
import { createMercadoJuegosBrowserClient } from "@/lib/mercadojuegos/supabase/client";
import type { ListingAvailabilityStatus } from "@/types/mercadojuegos";

interface ListingOwnerControlsProps {
  listingId: string;
  sellerId: string;
  currentStatus: ListingAvailabilityStatus;
}

export function ListingOwnerControls({
  listingId,
  sellerId,
  currentStatus,
}: ListingOwnerControlsProps) {
  const router = useRouter();
  const [status, setStatus] = useState<ListingAvailabilityStatus>(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleStatusChange(nextStatus: ListingAvailabilityStatus) {
    setStatus(nextStatus);
    setFeedback(null);
    setIsUpdating(true);

    try {
      const supabase = createMercadoJuegosBrowserClient();
      const { error } = await supabase
        .from("bg_listings")
        .update({ availability_status: nextStatus })
        .eq("id", listingId)
        .eq("seller_id", sellerId);

      if (error) {
        setFeedback(`Error al cambiar estado: ${error.message}`);
        setIsUpdating(false);
        return;
      }

      setFeedback("Estado actualizado.");
      setIsUpdating(false);
      router.refresh();
    } catch {
      setFeedback("No se pudo actualizar el estado.");
      setIsUpdating(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "¿Seguro que deseas eliminar esta publicación? Esta acción no se puede deshacer."
    );
    if (!confirmed) return;

    setIsUpdating(true);
    try {
      const supabase = createMercadoJuegosBrowserClient();
      const { error } = await supabase
        .from("bg_listings")
        .delete()
        .eq("id", listingId)
        .eq("seller_id", sellerId);

      if (error) {
        setFeedback(`No se pudo eliminar: ${error.message}`);
        setIsUpdating(false);
        return;
      }

      router.push(`${MERCADOJUEGOS_BASE_PATH}/listings`);
      router.refresh();
    } catch {
      setFeedback("Error inesperado al eliminar la publicación.");
      setIsUpdating(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-amber-200">
            Controles de tu publicación
          </p>
          <p className="text-xs text-white/60">
            Cambia rápidamente su disponibilidad o edita los detalles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Cambiar estado de disponibilidad"
            disabled={isUpdating}
            value={status}
            onChange={(e) =>
              handleStatusChange(e.target.value as ListingAvailabilityStatus)
            }
            className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white focus:border-white/30 focus:outline-none disabled:opacity-50"
          >
            {listingAvailabilityStatuses.map((item) => (
              <option key={item} value={item}>
                {listingAvailabilityLabels[item]}
              </option>
            ))}
          </select>

          <Link
            href={`${MERCADOJUEGOS_BASE_PATH}/listings/${listingId}/edit`}
            className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
          >
            Editar
          </Link>

          <button
            type="button"
            disabled={isUpdating}
            onClick={handleDelete}
            className="rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-1.5 text-xs font-medium text-red-200 transition hover:bg-red-500/20 disabled:opacity-50"
          >
            Eliminar
          </button>
        </div>
      </div>

      {feedback && <p className="text-xs text-amber-200/90">{feedback}</p>}
    </div>
  );
}