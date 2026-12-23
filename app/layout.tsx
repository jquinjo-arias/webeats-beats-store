import type { Metadata } from "next";
import { Barlow } from "next/font/google";
import { nombreTienda, tienda } from "@/lib/tienda";
import "./globals.css";

const barlow = Barlow({
  weight: ["500", "600", "700"],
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
    <html lang="es">
      <body className={`${barlow.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
