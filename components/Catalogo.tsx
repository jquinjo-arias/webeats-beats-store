"use client";

import { beats } from "@/lib/beats";
import { filtrar, sinFiltros } from "@/lib/filtros";
import BarraFiltros from "./BarraFiltros";
import FilaBeat from "./FilaBeat";
import { useTienda } from "./Tienda";

export default function Catalogo() {
  const { filtros, cambiarFiltros, favoritos } = useTienda();
  const encontrados = filtrar(beats, filtros, favoritos.nombres);

  return (
    <section id="catalogo" aria-label="Catálogo" className="min-w-0 pb-16 xl:pb-6">
      <BarraFiltros cantidad={encontrados.length} />
      {encontrados.length > 0 ? (
        <ul>
          {encontrados.map((beat) => (
            <FilaBeat key={beat.nombre} beat={beat} lista={encontrados} />
          ))}
        </ul>
      ) : (
        <div className="py-8">
          <p className="text-lg">
            {filtros.soloFavoritos && favoritos.nombres.length === 0
              ? "Todavía no tienes favoritos. Abre un beat y toca su corazón para guardarlo aquí."
              : "Ningún beat coincide con esa búsqueda."}
          </p>
          <button
            onClick={() => cambiarFiltros(sinFiltros)}
            className="mt-4 rounded-md bg-hueso px-4 py-2 font-bold text-noche hover:bg-acento"
          >
            Ver todos los beats
          </button>
        </div>
      )}
    </section>
  );
}
