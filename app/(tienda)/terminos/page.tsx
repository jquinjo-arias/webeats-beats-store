import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { leerAjustes } from "@/lib/catalogo";
import { nombreTienda } from "@/lib/tienda";

export const metadata: Metadata = {
  title: `Términos de venta | ${nombreTienda}`,
  alternates: { canonical: "/terminos" },
};

// El texto se escribe en los ajustes del panel. Mientras esté vacío, la página
// no existe y el pie de página no la enlaza.
export default async function PaginaTerminos() {
  const { terminos } = await leerAjustes();
  if (!terminos) notFound();
  return (
    <main className="contenedor pb-6 pt-4 md:pt-12">
      <h1 className="font-display text-3xl sm:text-[2.6rem]">Términos de venta</h1>
      <div className="mt-6 max-w-2xl whitespace-pre-line text-lg leading-relaxed wrap-anywhere">{terminos}</div>
    </main>
  );
}
