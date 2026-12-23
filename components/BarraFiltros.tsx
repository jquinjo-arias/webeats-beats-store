"use client";

import { useState } from "react";
import { sinFiltros, type Filtros } from "@/lib/filtros";
import FiltroBpm from "./FiltroBpm";
import { IconoBuscar, IconoCorazon } from "./Iconos";
import Lista from "./Lista";
import { useTienda } from "./Tienda";

const unicos = (valores: string[]) => [...new Set(valores)].sort((a, b) => a.localeCompare(b, "es"));

export default function BarraFiltros({ cantidad }: { cantidad: number }) {
  const { beats, filtros, cambiarFiltros, favoritos } = useTienda();
  const [abiertos, setAbiertos] = useState(false); // solo cuenta en celular
  const puestos = [filtros.genero, filtros.tonalidad, filtros.bpm].filter(Boolean).length;
  // Las opciones salen del catálogo: si entra un género nuevo, aparece solo.
  const opciones = (dato: "genero" | "tonalidad") => unicos(beats.map((beat) => beat[dato]));

  return (
    <search className="mb-3 flex flex-wrap gap-2">
      <div className="relative min-w-0 flex-1 basis-24">
        <IconoBuscar className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-hueso-suave" />
        <input
          type="search"
          value={filtros.texto}
          onChange={(e) => cambiarFiltros({ texto: e.target.value })}
          aria-label="Buscar beats"
          placeholder="Buscar"
          className="campo w-full pl-10"
        />
      </div>
      <button onClick={() => setAbiertos(!abiertos)} aria-expanded={abiertos} className="campo font-bold md:hidden">
        Filtros{puestos > 0 && ` (${puestos})`}
      </button>
      <button
        onClick={() => cambiarFiltros({ soloFavoritos: !filtros.soloFavoritos })}
        aria-pressed={filtros.soloFavoritos}
        aria-label={`Ver solo favoritos, ${favoritos.ids.length} guardados`}
        className={`campo flex items-center gap-2 font-bold lg:order-last ${filtros.soloFavoritos ? "campo-puesto" : ""}`}
      >
        <IconoCorazon lleno={filtros.soloFavoritos} />
        {favoritos.ids.length}
      </button>

      <div className={`${abiertos ? "grid" : "hidden"} w-full grid-cols-2 gap-2 md:flex md:w-auto`}>
        <Lista
          etiqueta="Género"
          vacio="Todos los géneros"
          valor={filtros.genero}
          opciones={opciones("genero")}
          alCambiar={(genero) => cambiarFiltros({ genero })}
        />
        <Lista
          etiqueta="Tonalidad"
          vacio="Todas las tonalidades"
          valor={filtros.tonalidad}
          opciones={opciones("tonalidad")}
          alCambiar={(tonalidad) => cambiarFiltros({ tonalidad })}
        />
        <FiltroBpm />
        <Lista
          etiqueta="Ordenar"
          vacio="Más recientes"
          valor={filtros.orden === "tienda" ? "" : filtros.orden}
          opciones={[
            ["precio", "Menor precio"],
            ["bpm", "BPM"],
            ["nombre", "Nombre"],
          ]}
          alCambiar={(orden) => cambiarFiltros({ orden: (orden || "tienda") as Filtros["orden"] })}
        />
        {puestos > 0 && (
          <button
            onClick={() => cambiarFiltros({ ...sinFiltros, texto: filtros.texto, orden: filtros.orden })}
            className="col-span-2 h-11 px-2 text-hueso-suave underline underline-offset-4 hover:text-hueso"
          >
            Quitar filtros
          </button>
        )}
      </div>
      <p role="status" className="sr-only">
        {cantidad === 1 ? "1 beat" : `${cantidad} beats`}
      </p>
    </search>
  );
}
