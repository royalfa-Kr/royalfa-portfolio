"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  cdmxBoroughs,
  listingConditionLabels,
  listingConditions,
  listingOperationLabels,
  listingOperationTypes,
  MERCADOJUEGOS_BASE_PATH,
} from "@/lib/mercadojuegos/constants";
import type {
  ListingCondition,
  ListingOperationType,
  PublicListingsFilters,
} from "@/types/mercadojuegos";

interface ListingsFilterBarProps {
  initialFilters: PublicListingsFilters;
}

export function ListingsFilterBar({ initialFilters }: ListingsFilterBarProps) {
  const router = useRouter();

  const [query, setQuery] = useState(initialFilters.query ?? "");
  const [operationType, setOperationType] = useState<string>(
    initialFilters.operationType ?? ""
  );
  const [maxPrice, setMaxPrice] = useState<string>(
    initialFilters.maxPriceMxn != null ? String(initialFilters.maxPriceMxn) : ""
  );
  const [borough, setBorough] = useState<string>(initialFilters.borough ?? "");
  const [condition, setCondition] = useState<string>(
    initialFilters.condition ?? ""
  );

  // Sincroniza el estado local si la URL cambia (por ejemplo, al usar Atrás/Adelante o Limpiar)
  useEffect(() => {
    setQuery(initialFilters.query ?? "");
    setOperationType(initialFilters.operationType ?? "");
    setMaxPrice(
      initialFilters.maxPriceMxn != null
        ? String(initialFilters.maxPriceMxn)
        : ""
    );
    setBorough(initialFilters.borough ?? "");
    setCondition(initialFilters.condition ?? "");
  }, [initialFilters]);

  const hasActiveFilters = Boolean(
    initialFilters.query ||
      initialFilters.operationType ||
      initialFilters.maxPriceMxn != null ||
      initialFilters.borough ||
      initialFilters.condition
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();
    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      params.set("q", trimmedQuery);
    }

    if (operationType) {
      params.set("op", operationType as ListingOperationType);
    }

    const numericPrice = Number(maxPrice);
    if (maxPrice.trim() && Number.isFinite(numericPrice) && numericPrice > 0) {
      params.set("maxPrice", String(Math.floor(numericPrice)));
    }

    if (borough) {
      params.set("borough", borough);
    }

    if (condition) {
      params.set("condition", condition as ListingCondition);
    }

    const queryString = params.toString();
    router.push(
      queryString
        ? `${MERCADOJUEGOS_BASE_PATH}/listings?${queryString}`
        : `${MERCADOJUEGOS_BASE_PATH}/listings`
    );
  }

  function handleClear() {
    setQuery("");
    setOperationType("");
    setMaxPrice("");
    setBorough("");
    setCondition("");
    router.push(`${MERCADOJUEGOS_BASE_PATH}/listings`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/20 p-4 backdrop-blur sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex flex-col gap-1 lg:col-span-2">
          <label
            htmlFor="filter-query"
            className="text-xs font-medium text-white/75"
          >
            Buscar juego o edición
          </label>
          <input
            id="filter-query"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ej. Tapestry, Catan, Azul..."
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-operation"
            className="text-xs font-medium text-white/75"
          >
            Operación
          </label>
          <select
            id="filter-operation"
            value={operationType}
            onChange={(e) => setOperationType(e.target.value)}
            className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
          >
            <option value="">Todas</option>
            {listingOperationTypes.map((op) => (
              <option key={op} value={op}>
                {listingOperationLabels[op]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-max-price"
            className="text-xs font-medium text-white/75"
          >
            Precio máximo (MXN)
          </label>
          <input
            id="filter-max-price"
            type="number"
            min={1}
            step={1}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Ej. 3500"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-borough"
            className="text-xs font-medium text-white/75"
          >
            Alcaldía CDMX
          </label>
          <select
            id="filter-borough"
            value={borough}
            onChange={(e) => setBorough(e.target.value)}
            className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
          >
            <option value="">Todas las zonas</option>
            {cdmxBoroughs.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-3 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1 sm:w-72">
          <label
            htmlFor="filter-condition"
            className="text-xs font-medium text-white/75"
          >
            Condición física
          </label>
          <select
            id="filter-condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
          >
            <option value="">Cualquier condición</option>
            {listingConditions.map((cond) => (
              <option key={cond} value={cond}>
                {listingConditionLabels[cond]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-end gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              Limpiar filtros
            </button>
          )}
          <button
            type="submit"
            className="rounded-xl border border-white/15 bg-white/15 px-5 py-2 text-xs font-medium text-white transition hover:bg-white/25"
          >
            Aplicar filtros
          </button>
        </div>
      </div>
    </form>
  );
}