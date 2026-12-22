import type { Metadata } from "next";
import { Anton, Inter } from "next/font/google";
import { nombreTienda, tienda } from "@/lib/tienda";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: nombreTienda,
  description: tienda.descripcion,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${anton.variable} ${inter.variable} antialiased bg-[#160B10] text-[#F5EDE4]`}>
        {children}
      </body>
    </html>
  );
}
