import type { Metadata } from "next";
import { nombreTienda } from "@/lib/tienda";

export const metadata: Metadata = {
  title: `Panel | ${nombreTienda}`,
  robots: { index: false }, // que no salga en Google
};

export default function LayoutPanel({ children }: LayoutProps<"/panel">) {
  return children;
}
