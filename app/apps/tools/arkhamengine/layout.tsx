import type { Metadata } from "next";
import { AppShell } from "@/features/arkhamengine/components/shell/AppShell";

export const metadata: Metadata = {
  title: "Mythos Weaver | Director de campaña Arkham LCG",
  description:
    "Generador y director de minicampañas overlay asistido por IA para Arkham Horror LCG.",
};

export default function ArkhamEngineLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}