"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  cdmxBoroughs,
  listingAvailabilityLabels,
  listingAvailabilityStatuses,
  listingConditionLabels,
  listingConditions,
  listingOperationLabels,
  listingOperationTypes,
  MERCADOJUEGOS_BASE_PATH,
} from "@/lib/mercadojuegos/constants";
import { createMercadoJuegosBrowserClient } from "@/lib/mercadojuegos/supabase/client";
import type {
  BgListing,
  ListingAvailabilityStatus,
  ListingCondition,
  ListingOperationType,
} from "@/types/mercadojuegos";

interface ListingFormProps {
  mode: "create" | "edit";
  userId: string;
  defaultBorough?: string | null;
  initialListing?: BgListing;
}

export function ListingForm({
  mode,
  userId,
  defaultBorough,
  initialListing,
}: ListingFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialListing?.title ?? "");
  const [editionNotes, setEditionNotes] = useState(
    initialListing?.edition_notes ?? ""
  );
  const [operationType, setOperationType] = useState<ListingOperationType>(
    initialListing?.operation_type ?? "sale"
  );
  const [priceMxn, setPriceMxn] = useState(
    initialListing?.price_mxn != null ? String(initialListing.price_mxn) : ""
  );
  const [tradeWishlistNotes, setTradeWishlistNotes] = useState(
    initialListing?.trade_wishlist_notes ?? ""
  );
  const [condition, setCondition] = useState<ListingCondition>(
    initialListing?.condition ?? "good"
  );
  const [availabilityStatus, setAvailabilityStatus] =
    useState<ListingAvailabilityStatus>(
      initialListing?.availability_status ?? "available"
    );
  const [borough, setBorough] = useState(
    initialListing?.borough ?? defaultBorough ?? ""
  );
  const [description, setDescription] = useState(
    initialListing?.description ?? ""
  );

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const acceptsSale =
    operationType === "sale" || operationType === "sale_or_trade";
  const acceptsTrade =
    operationType === "trade" || operationType === "sale_or_trade";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 2) {
      setErrorMessage("El nombre del juego debe tener al menos 2 caracteres.");
      return;
    }

    let parsedPrice: number | null = null;
    if (acceptsSale) {
      const numeric = Number(priceMxn);
      if (!priceMxn.trim() || !Number.isInteger(numeric) || numeric <= 0) {
        setErrorMessage(
          "Ingresa un precio válido en pesos mexicanos (entero mayor a 0)."
        );
        return;
      }
      parsedPrice = numeric;
    }

    if (description.trim().length > 800) {
      setErrorMessage("La descripción no puede superar los 800 caracteres.");
      return;
    }

    setIsSaving(true);

    try {
      const supabase = createMercadoJuegosBrowserClient();
      const payload = {
        title: trimmedTitle,
        edition_notes: editionNotes.trim() ? editionNotes.trim() : null,
        operation_type: operationType,
        price_mxn: parsedPrice,
        trade_wishlist_notes:
          acceptsTrade && tradeWishlistNotes.trim()
            ? tradeWishlistNotes.trim()
            : null,
        condition,
        borough: borough.trim() ? borough.trim() : null,
        description: description.trim() ? description.trim() : null,
      };

      if (mode === "create") {
        const { data, error } = await supabase
          .from("bg_listings")
          .insert({
            ...payload,
            seller_id: userId,
          })
          .select("id")
          .single();

        if (error || !data) {
          setErrorMessage(
            `No se pudo crear la publicación: ${error?.message ?? "Error desconocido"}`
          );
          setIsSaving(false);
          return;
        }

        router.push(`${MERCADOJUEGOS_BASE_PATH}/listings/${data.id}`);
        router.refresh();
        return;
      }

      if (!initialListing) {
        setErrorMessage("No se encontró la publicación a editar.");
        setIsSaving(false);
        return;
      }

      const { error } = await supabase
        .from("bg_listings")
        .update({
          ...payload,
          availability_status: availabilityStatus,
        })
        .eq("id", initialListing.id)
        .eq("seller_id", userId);

      if (error) {
        setErrorMessage(`No se pudo actualizar la publicación: ${error.message}`);
        setIsSaving(false);
        return;
      }

      router.push(`${MERCADOJUEGOS_BASE_PATH}/listings/${initialListing.id}`);
      router.refresh();
    } catch {
      setErrorMessage("Ocurrió un error inesperado al guardar la publicación.");
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-2xl flex-col gap-5 rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur"
    >
      <div className="flex flex-col gap-1 border-b border-white/10 pb-4">
        <h1 className="text-xl font-semibold text-white">
          {mode === "create" ? "Nueva publicación" : "Editar publicación"}
        </h1>
        <p className="text-sm text-white/70">
          {mode === "create"
            ? "Publica un juego de mesa para venta o intercambio en CDMX."
            : "Actualiza los datos, precio o estado de disponibilidad de tu juego."}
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
        <label htmlFor="listing-title" className="text-sm font-medium text-white/90">
          Título del juego *
        </label>
        <input
          id="listing-title"
          type="text"
          required
          disabled={isSaving}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej. Catan, Terraforming Mars, Arkham Horror LCG"
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none disabled:opacity-50"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="listing-edition"
          className="text-sm font-medium text-white/90"
        >
          Edición, idioma o expansiones incluidas (opcional)
        </label>
        <input
          id="listing-edition"
          type="text"
          disabled={isSaving}
          value={editionNotes}
          onChange={(e) => setEditionNotes(e.target.value)}
          placeholder="Ej. Edición Devir en español + expansión Navegantes"
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none disabled:opacity-50"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="listing-operation"
            className="text-sm font-medium text-white/90"
          >
            Tipo de operación *
          </label>
          <select
            id="listing-operation"
            disabled={isSaving}
            value={operationType}
            onChange={(e) =>
              setOperationType(e.target.value as ListingOperationType)
            }
            className="rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none disabled:opacity-50"
          >
            {listingOperationTypes.map((op) => (
              <option key={op} value={op}>
                {listingOperationLabels[op]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="listing-condition"
            className="text-sm font-medium text-white/90"
          >
            Condición física *
          </label>
          <select
            id="listing-condition"
            disabled={isSaving}
            value={condition}
            onChange={(e) => setCondition(e.target.value as ListingCondition)}
            className="rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none disabled:opacity-50"
          >
            {listingConditions.map((cond) => (
              <option key={cond} value={cond}>
                {listingConditionLabels[cond]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {acceptsSale && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="listing-price"
            className="text-sm font-medium text-white/90"
          >
            Precio en MXN *
          </label>
          <input
            id="listing-price"
            type="number"
            min={1}
            step={1}
            required={acceptsSale}
            disabled={isSaving}
            value={priceMxn}
            onChange={(e) => setPriceMxn(e.target.value)}
            placeholder="Ej. 650"
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none disabled:opacity-50"
          />
        </div>
      )}

      {acceptsTrade && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="listing-trade-notes"
            className="text-sm font-medium text-white/90"
          >
            ¿Qué buscas a cambio? (opcional)
          </label>
          <input
            id="listing-trade-notes"
            type="text"
            disabled={isSaving}
            value={tradeWishlistNotes}
            onChange={(e) => setTradeWishlistNotes(e.target.value)}
            placeholder="Ej. Busco Azul, Carcassonne o eurogames peso medio"
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none disabled:opacity-50"
          />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="listing-borough"
            className="text-sm font-medium text-white/90"
          >
            Alcaldía de entrega preferente
          </label>
          <select
            id="listing-borough"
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

        {mode === "edit" && (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="listing-status"
              className="text-sm font-medium text-white/90"
            >
              Estado de disponibilidad
            </label>
            <select
              id="listing-status"
              disabled={isSaving}
              value={availabilityStatus}
              onChange={(e) =>
                setAvailabilityStatus(e.target.value as ListingAvailabilityStatus)
              }
              className="rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none disabled:opacity-50"
            >
              {listingAvailabilityStatuses.map((status) => (
                <option key={status} value={status}>
                  {listingAvailabilityLabels[status]}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="listing-description"
          className="text-sm font-medium text-white/90"
        >
          Detalles adicionales y puntos de entrega (opcional)
        </label>
        <textarea
          id="listing-description"
          rows={4}
          maxLength={800}
          disabled={isSaving}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ej. Cartas enfundadas desde la primera partida, caja sin esquinas rotas. Entrego en Metro Zapata o Parque Delta."
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none disabled:opacity-50"
        />
        <span className="text-right text-xs text-white/40">
          {description.length}/800
        </span>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          disabled={isSaving}
          onClick={() => router.back()}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl border border-white/15 bg-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving
            ? "Guardando..."
            : mode === "create"
              ? "Publicar juego"
              : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}