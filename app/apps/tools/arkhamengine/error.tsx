"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

interface ArkhamEngineErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ArkhamEngineError({
  error,
  reset,
}: ArkhamEngineErrorProps) {
  useEffect(() => {
    console.error("[arkhamengine] Error en vista:", error.digest ?? "sin-digest");
  }, [error]);

  return (
    <div
      role="alert"
      className="rounded-xl border border-red-500/40 bg-base-surface p-6 sm:p-8"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 h-6 w-6 shrink-0 text-red-400"
          aria-hidden="true"
        />
        <div className="space-y-3">
          <h2 className="font-serif text-xl text-text-main">
            No se pudo cargar esta vista de Mythos Weaver
          </h2>
          <p className="text-sm text-text-muted">
            Ocurrió un fallo inesperado al renderizar la interfaz. Ningún dato guardado previamente ha sido modificado por este error.
          </p>
          {error.digest && (
            <p className="font-mono text-xs text-text-muted">
              Referencia: {error.digest}
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-lg bg-accent-gold px-4 py-2 text-sm font-semibold text-base-dark transition-colors hover:bg-accent-goldHover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reintentar</span>
            </button>

            <Link
              href="/apps/tools/arkhamengine"
              className="inline-flex items-center gap-2 rounded-lg border border-base-border bg-base-dark px-4 py-2 text-sm font-medium text-text-main transition-colors hover:border-accent-gold/60 hover:text-accent-goldHover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Volver al inicio de la herramienta</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}