export default function ArkhamEngineLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-base-border bg-base-surface p-8 text-center"
    >
      <div
        className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-base-border border-t-accent-gold motion-reduce:animate-none"
        aria-hidden="true"
      />
      <p className="mt-4 text-sm font-medium text-text-main">
        Preparando mesa de Mythos Weaver…
      </p>
      <p className="mt-1 text-xs text-text-muted">
        Cargando vista de la herramienta.
      </p>
    </div>
  );
}