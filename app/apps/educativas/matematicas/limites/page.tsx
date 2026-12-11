import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import LimitesVisualizer from "@/components/limites/LimitesVisualizer";

export const metadata: Metadata = {
  title: "Límites Laterales | Clases 1a1 & Royalfa",
  description:
    "Simulador visual interactivo para comprender límites laterales por izquierda y derecha sobre gráficas a trozos.",
};

export default function LimitesPage() {
  return (
    <main className="min-h-screen bg-base-dark text-text-main py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Encabezado limpio */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-border pb-4">
          <div>
            <Link
              href="/apps"
              className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-accent-gold transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver al Hub de Apps</span>
            </Link>
            <h1 className="font-serif text-2xl sm:text-3xl text-accent-gold">
              Explorador Visual de Límites Laterales
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Sigue los 3 movimientos simultáneos: avance en <strong className="text-text-main">X</strong>, recorrido sobre <strong className="text-text-main">f(x)</strong> y proyección en <strong className="text-text-main">Y</strong>.
            </p>
          </div>
        </div>

        {/* Aplicación Interactiva */}
        <LimitesVisualizer />
      </div>
    </main>
  );
}
