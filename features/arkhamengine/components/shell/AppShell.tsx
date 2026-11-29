"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, PlusCircle, Compass } from "lucide-react";

interface AppShellProps {
  children: React.ReactNode;
}

const BASE_PATH = "/apps/tools/arkhamengine";

const NAV_ITEMS = [
  {
    label: "Inicio",
    href: BASE_PATH,
    icon: Compass,
    exact: true,
  },
  {
    label: "Nueva campaña",
    href: `${BASE_PATH}/new`,
    icon: PlusCircle,
    exact: false,
  },
];

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Cabecera de la herramienta */}
      <header className="mb-6 rounded-xl border border-base-border bg-base-surface/90 p-4 sm:p-6 shadow-lg">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-6 w-6 text-accent-gold" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-widest text-accent-gold">
                arkhamengine · MVP v0.1
              </span>
            </div>
            <h1 className="mt-1 font-serif text-2xl font-normal tracking-wide text-text-main sm:text-3xl">
              Mythos Weaver
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              Director de campaña overlay para Arkham Horror LCG. Tú controlas la mesa; el motor conserva las consecuencias.
            </p>
          </div>

          {/* Navegación principal de la herramienta */}
          <nav aria-label="Navegación de Mythos Weaver" className="flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-gold ${
                    active
                      ? "border-accent-gold bg-accent-gold/15 text-accent-gold"
                      : "border-base-border bg-base-dark/70 text-text-main hover:border-accent-gold/60 hover:text-accent-goldHover"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Aviso de alcance del MVP */}
        <div
          role="note"
          className="mt-4 border-t border-base-border/80 pt-3 text-xs text-text-muted"
        >
          Alcance MVP: minicampañas de 2 escenarios para 1–4 investigadores con componentes físicos declarados. No sustituye el seguimiento de vida, cordura ni combate en mesa.
        </div>
      </header>

      {/* Área principal de trabajo */}
      <section aria-label="Área de juego y gestión" className="min-h-[50vh]">
        {children}
      </section>
    </div>
  );
}