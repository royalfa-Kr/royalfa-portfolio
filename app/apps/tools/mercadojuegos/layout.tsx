  import type { ReactNode } from "react";
  import { MercadoJuegosShell } from "@/components/mercadojuegos/layout/MercadoJuegosShell";

  export const dynamic = "force-dynamic";

  type MercadoJuegosLayoutProps = {
    children: ReactNode;
  };

  export default function MercadoJuegosLayout({
    children,
  }: MercadoJuegosLayoutProps) {
    return <MercadoJuegosShell>{children}</MercadoJuegosShell>;
  }