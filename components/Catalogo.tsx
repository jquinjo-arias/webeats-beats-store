"use client";

import { filtrar, sinFiltros } from "@/lib/filtros";
import BarraFiltros from "./BarraFiltros";
import FilaBeat from "./FilaBeat";
import { useTienda } from "./Tienda";

export default function Catalogo() {
  const { beats, filtros, cambiarFiltros, favoritos } = useTienda();
  const encontrados = filtrar(beats, filtros, favoritos.ids);

  if (beats.length === 0) {
    return (
      <section id="catalogo" aria-label="Catálogo" className="contenedor py-10">
        <p className="text-lg">Pronto habrá beats aquí.</p>
      </section>
    );
  }

  return (
    <section id="catalogo" aria-label="Catálogo" className="contenedor pt-6">
      <h2 className="mb-5 font-display text-3xl sm:text-[2.6rem]">Catálogo</h2>
      <BarraFiltros cantidad={encontrados.length} />
      {encontrados.length > 0 ? (
        <ul>
          {/* Los nombres de las columnas. Quien usa lector de pantalla oye los datos completos en cada fila. */}
          <li aria-hidden="true" className="columnas mt-6 pb-1 text-sm text-hueso-suave max-lg:hidden">
            <span className="col-start-4">BPM</span>
            <span>Tono</span>
            <span>Duración</span>
          </li>
          {encontrados.map((beat) => (
            <FilaBeat key={beat.id} beat={beat} lista={encontrados} />
          ))}
        </ul>
      ) : (
        <div className="py-8">
          <p className="text-lg">
            {filtros.soloFavoritos && favoritos.ids.length === 0
              ? "Todavía no tienes favoritos. Abre un beat y toca su corazón para guardarlo aquí."
              : "Ningún beat coincide con esa búsqueda."}
          </p>
          <button
            onClick={() => cambiarFiltros(sinFiltros)}
            className="mt-4 boton"
          >
            Ver todos los beats
          </button>
        </div>
      )}
    </section>
  );
}
