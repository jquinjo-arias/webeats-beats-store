import type { Metadata } from "next";
import { nombreTienda } from "@/lib/tienda";

// El panel se arma en cada visita. Si se dejara listo al compilar, quedaría
// igual para todos, con o sin sesión.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Panel | ${nombreTienda}`,
  robots: { index: false }, // que no salga en Google
};

export default function LayoutPanel({ children }: LayoutProps<"/panel">) {
  return children;
}
