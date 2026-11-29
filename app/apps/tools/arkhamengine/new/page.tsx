import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewCampaignPlaceholderPage() {
  return (
    <div className="rounded-xl border border-base-border bg-base-surface p-6 sm:p-8">
      <h2 className="font-serif text-xl text-text-main sm:text-2xl">
        Nueva campaña
      </h2>
      <p className="mt-2 text-sm text-text-muted">
        El configurador de colección, tono e investigadores (1–4) se implementará en la tarea T-010 una vez validados los esquemas (T-003) y el catálogo (T-004).
      </p>

      <div className="mt-6">
        <Link
          href="/apps/tools/arkhamengine"
          className="inline-flex items-center gap-2 rounded-lg border border-base-border bg-base-dark px-4 py-2 text-sm font-medium text-text-main transition-colors hover:border-accent-gold/60 hover:text-accent-goldHover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Volver a inicio</span>
        </Link>
      </div>
    </div>
  );
}