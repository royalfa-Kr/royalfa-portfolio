"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  listingConditionLabels,
  listingOperationLabels,
  MERCADOJUEGOS_BASE_PATH,
  wishlistDesiredOperationLabels,
  wishlistDesiredOperations,
} from "@/lib/mercadojuegos/constants";
import { createMercadoJuegosBrowserClient } from "@/lib/mercadojuegos/supabase/client";
import type {
  BgWishlistItem,
  WishlistDesiredOperation,
  WishlistItemMatchGroup,
} from "@/types/mercadojuegos";

interface WishlistManagerProps {
  items: BgWishlistItem[];
  matchGroups: WishlistItemMatchGroup[];
}

export function WishlistManager({ items, matchGroups }: WishlistManagerProps) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editOperation, setEditOperation] =
    useState<WishlistDesiredOperation>("any");
  const [editMaxPrice, setEditMaxPrice] = useState("");
  const [editEditionNotes, setEditEditionNotes] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const matchesByItemId = new Map(
    matchGroups.map((group) => [group.wishlistItem.id, group.matches])
  );

  function startEditing(item: BgWishlistItem) {
    setFeedbackError(null);
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditOperation(item.desired_operation);
    setEditMaxPrice(item.max_price_mxn != null ? String(item.max_price_mxn) : "");
    setEditEditionNotes(item.edition_notes ?? "");
    setEditNotes(item.notes ?? "");
  }

  function cancelEditing() {
    setEditingId(null);
    setFeedbackError(null);
  }

  async function handleSaveEdit(itemId: string) {
    setFeedbackError(null);

    const cleanedTitle = editTitle.trim();
    if (cleanedTitle.length < 2) {
      setFeedbackError("El título del juego debe tener al menos 2 caracteres.");
      return;
    }

    let parsedMaxPrice: number | null = null;
    if (editMaxPrice.trim().length > 0) {
      const numeric = Number(editMaxPrice);
      if (!Number.isFinite(numeric) || numeric <= 0) {
        setFeedbackError(
          "El presupuesto máximo debe ser un número entero mayor a 0 MXN."
        );
        return;
      }
      parsedMaxPrice = Math.floor(numeric);
    }

    setBusyId(itemId);
    try {
      const supabase = createMercadoJuegosBrowserClient();
      const { error } = await supabase
        .from("bg_wishlist_items")
        .update({
          title: cleanedTitle,
          desired_operation: editOperation,
          max_price_mxn: parsedMaxPrice,
          edition_notes: editEditionNotes.trim() || null,
          notes: editNotes.trim() || null,
        })
        .eq("id", itemId);

      if (error) {
        setFeedbackError(`No se pudo guardar la edición: ${error.message}`);
        return;
      }

      setEditingId(null);
      router.refresh();
    } catch {
      setFeedbackError("Error inesperado al guardar los cambios.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleActive(item: BgWishlistItem) {
    setFeedbackError(null);
    setBusyId(item.id);
    try {
      const supabase = createMercadoJuegosBrowserClient();
      const { error } = await supabase
        .from("bg_wishlist_items")
        .update({ is_active: !item.is_active })
        .eq("id", item.id);

      if (error) {
        setFeedbackError(`No se pudo actualizar el estado: ${error.message}`);
        return;
      }

      router.refresh();
    } catch {
      setFeedbackError("Error inesperado al actualizar el elemento.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: BgWishlistItem) {
    setFeedbackError(null);
    setBusyId(item.id);
    try {
      const supabase = createMercadoJuegosBrowserClient();
      const { error } = await supabase
        .from("bg_wishlist_items")
        .delete()
        .eq("id", item.id);

      if (error) {
        setFeedbackError(`No se pudo eliminar: ${error.message}`);
        return;
      }

      if (editingId === item.id) {
        setEditingId(null);
      }
      router.refresh();
    } catch {
      setFeedbackError("Error inesperado al eliminar el elemento.");
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-black/20 p-8 text-center backdrop-blur">
        <p className="text-sm font-medium text-white">
          Tu wishlist aún está vacía.
        </p>
        <p className="mt-1 text-xs text-white/60">
          Agrega arriba los juegos de mesa que buscas para detectar coincidencias en el catálogo.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {feedbackError && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
          {feedbackError}
        </p>
      )}

      {items.map((item) => {
        const matches = matchesByItemId.get(item.id) ?? [];
        const isBusy = busyId === item.id;
        const isEditing = editingId === item.id;

        return (
          <article
            key={item.id}
            className={`flex flex-col gap-4 rounded-2xl border p-5 backdrop-blur transition ${
              item.is_active
                ? "border-white/10 bg-black/20"
                : "border-white/5 bg-black/10 opacity-65"
            }`}
          >
            {isEditing ? (
              <div className="flex flex-col gap-3">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="flex flex-col gap-1 lg:col-span-2">
                    <label className="text-[11px] font-medium text-white/75">
                      Título del juego
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-medium text-white/75">
                      Modalidad
                    </label>
                    <select
                      value={editOperation}
                      onChange={(e) =>
                        setEditOperation(
                          e.target.value as WishlistDesiredOperation
                        )
                      }
                      className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-1.5 text-sm text-white focus:border-white/35 focus:outline-none"
                    >
                      {wishlistDesiredOperations.map((op) => (
                        <option key={op} value={op}>
                          {wishlistDesiredOperationLabels[op]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-medium text-white/75">
                      Presupuesto máx. (MXN)
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={editMaxPrice}
                      onChange={(e) => setEditMaxPrice(e.target.value)}
                      placeholder="Sin tope"
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-medium text-white/75">
                      Edición o idioma preferido
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={editEditionNotes}
                      onChange={(e) => setEditEditionNotes(e.target.value)}
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-medium text-white/75">
                      Notas o propuesta de cambio
                    </label>
                    <input
                      type="text"
                      maxLength={400}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={cancelEditing}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/75 hover:bg-white/10 disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSaveEdit(item.id)}
                    className="rounded-xl border border-emerald-400/30 bg-emerald-500/20 px-4 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-50"
                  >
                    {isBusy ? "Guardando..." : "Guardar cambios"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-white">
                      {item.title}
                    </h3>
                    <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/85">
                      {wishlistDesiredOperationLabels[item.desired_operation]}
                    </span>
                    {item.max_price_mxn != null && (
                      <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                        Hasta ${item.max_price_mxn.toLocaleString("es-MX")} MXN
                      </span>
                    )}
                    {!item.is_active && (
                      <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-white/55">
                        Pausado
                      </span>
                    )}
                  </div>

                  {item.edition_notes && (
                    <p className="text-xs text-white/70">
                      Edición preferida: {item.edition_notes}
                    </p>
                  )}

                  {item.notes && (
                    <p className="text-xs text-white/60">Notas: {item.notes}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => startEditing(item)}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleActive(item)}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
                  >
                    {item.is_active ? "Pausar" : "Reactivar"}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(item)}
                    className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-200 transition hover:bg-red-500/20 disabled:opacity-50"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            )}

            {item.is_active && !isEditing && (
              <div className="border-t border-white/10 pt-3">
                {matches.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-xs font-semibold text-emerald-300">
                      {matches.length === 1
                        ? "1 coincidencia disponible en el catálogo:"
                        : `${matches.length} coincidencias disponibles en el catálogo:`}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {matches.map((listing) => (
                        <Link
                          key={listing.id}
                          href={`${MERCADOJUEGOS_BASE_PATH}/listings/${listing.id}`}
                          className="flex flex-col justify-between gap-1 rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3 transition hover:bg-emerald-500/15"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-semibold text-white">
                              {listing.title}
                            </span>
                            <span className="shrink-0 text-xs font-semibold text-amber-300">
                              {listing.price_mxn != null
                                ? `$${listing.price_mxn.toLocaleString("es-MX")} MXN`
                                : "Intercambio"}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/75">
                            <span>
                              {listingOperationLabels[listing.operation_type]}
                            </span>
                            <span>•</span>
                            <span>
                              {listingConditionLabels[listing.condition]}
                            </span>
                            <span>•</span>
                            <span>
                              {listing.borough ??
                                listing.seller?.borough ??
                                "CDMX"}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/55">
                    <span>
                      Sin coincidencias activas por ahora con estos criterios.
                    </span>
                    <Link
                      href={`${MERCADOJUEGOS_BASE_PATH}/listings?q=${encodeURIComponent(
                        item.title
                      )}`}
                      className="text-white/75 underline hover:text-white"
                    >
                      Buscar manualmente en catálogo →
                    </Link>
                  </div>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}