import type { Metadata } from "next";
import { Bowlby_One, Karla } from "next/font/google";
import Tienda from "@/components/Tienda";
import { nombreTienda, tienda } from "@/lib/tienda";
import "./globals.css";

const bowlby = Bowlby_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

const karla = Karla({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  metadataBase: new URL(tienda.url),
  title: `${nombreTienda} | ${tienda.descripcion}`,
  description: `${tienda.descripcion}. Escúchalos y elige tu licencia.`,
  // Lo que se ve al compartir el enlace. La imagen es app/opengraph-image.png.
  openGraph: {
    title: nombreTienda,
    description: tienda.descripcion,
    siteName: nombreTienda,
    url: "/",
    locale: "es",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body className={`${bowlby.variable} ${karla.variable} antialiased bg-noche text-hueso`}>
        <Tienda>{children}</Tienda>
      </body>
    </html>
  );
}
