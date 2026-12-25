import type { Metadata } from "next";
import { FOTOS, LICENCIA_FOTOS } from "@/lib/creditos";
import { nombreTienda } from "@/lib/tienda";

export const metadata: Metadata = {
  title: `Créditos de las fotos | ${nombreTienda}`,
  alternates: { canonical: "/creditos" },
  robots: { index: false },
};

export default function PaginaCreditos() {
  return (
    <main className="contenedor pb-6 pt-4 md:pt-12">
      <h1 className="font-display text-3xl sm:text-[2.6rem]">Créditos de las fotos</h1>
      <p className="mt-4 max-w-2xl text-lg text-hueso-suave">
        Estas personas tomaron las fotos de la tienda. Las recortamos y les ajustamos el color. Se usan con la licencia{" "}
        <a href={LICENCIA_FOTOS} target="_blank" rel="noopener noreferrer" className="text-hueso underline underline-offset-4 hover:text-acento">
          Creative Commons BY 2.0
        </a>
        .
      </p>
      <ul className="mt-10 grid gap-x-10 gap-y-6 lg:grid-cols-2">
        {FOTOS.map(({ imagen, titulo, autor, enlace }) => (
          <li key={enlace} className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- son pequeñas y ya están listas */}
            <img src={imagen} alt="" width={80} height={80} loading="lazy" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0">
              <p className="text-lg font-bold leading-tight">{autor}</p>
              <a href={enlace} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block py-1 leading-snug text-hueso-suave underline underline-offset-4 hover:text-hueso">
                {titulo}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
