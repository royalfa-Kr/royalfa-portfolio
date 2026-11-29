import Link from "next/link";
import { PlusCircle, FolderOpen, ShieldAlert } from "lucide-react";

export default function ArkhamEngineHomePage() {
  return (
    <div className="space-y-6">
      {/* Estado vacío inicial (la persistencia IndexedDB se conecta en E3/E4) */}
      <div className="rounded-xl border border-base-border bg-base-surface p-6 sm:p-8">
        <div className="max-w-2xl">
          <h2 className="font-serif text-xl text-text-main sm:text-2xl">
            Mesa de campaña
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-text-muted">
            Aún no hay campañas activas registradas en este navegador. Inicia una nueva minicampaña configurando tu colección disponible, el tono narrativo y entre 1 y 4 investigadores.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/apps/tools/arkhamengine/new"
              className="inline-flex items-center gap-2 rounded-lg bg-accent-gold px-4 py-2.5 text-sm font-semibold text-base-dark transition-colors hover:bg-accent-goldHover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Crear nueva campaña</span>
            </Link>

            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Disponible al implementar respaldo en T-009"
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-base-border bg-base-dark/50 px-4 py-2.5 text-sm font-medium text-text-muted opacity-60"
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              <span>Importar respaldo (próximamente)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Estado de construcción de etapa */}
      <div className="flex items-start gap-3 rounded-xl border border-base-border/80 bg-base-surface/50 p-4 text-xs text-text-muted">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-accent-gold"
          aria-hidden="true"
        />
        <p>
          <strong className="font-medium text-text-main">Estado técnico (T-002):</strong>{" "}
          Shell estructural activo. Los contratos de datos, el motor determinista y la persistencia local se habilitarán en las siguientes etapas.
        </p>
      </div>
    </div>
  );
}