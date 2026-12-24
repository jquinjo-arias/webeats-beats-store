import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { nombreTienda, tienda } from "@/lib/tienda";
import "./globals.css";

// Una sola letra para todo. En los títulos se usa más ancha y más gruesa
// ("font-display", en globals.css), así se descarga un solo archivo.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  metadataBase: new URL(tienda.url),
  title: `${nombreTienda} | ${tienda.descripcion}`,
  description: `${tienda.descripcion}. Escúchalos y elige tu licencia.`,
  // Lo que se ve al compartir el enlace. La imagen es app/opengraph-image.jpg.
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
      <body className={`${archivo.variable} antialiased bg-noche text-hueso`}>
        {children}
      </body>
    </html>
  );
}
