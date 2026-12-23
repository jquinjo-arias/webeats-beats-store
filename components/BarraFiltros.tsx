"use client";

import { useState } from "react";
import { beats } from "@/lib/beats";
import type { Filtros } from "@/lib/filtros";
import { IconoCorazon } from "./Iconos";
import { useTienda } from "./Tienda";

// Las opciones salen del catálogo: si agregas un género nuevo, aparece solo.
const generos = [...new Set(beats.map((beat) => beat.genero))].sort();
const tonalidades = [...new Set(beats.map((beat) => beat.tonalidad))].sort();
const bpms = beats.map((beat) => beat.bpm);

const campo = "h-11 min-w-0 rounded-md bg-tarjeta-clara px-3 text-hueso placeholder:text-hueso-suave";

export default function BarraFiltros({ cantidad }: { cantidad: number }) {
  const { filtros, cambiarFiltros, favoritos } = useTienda();
  const [abiertos, setAbiertos] = useState(false); // solo cuenta en celular
  const puestos = [filtros.genero, filtros.tonalidad, filtros.bpmMin || filtros.bpmMax].filter(Boolean).length;

  return (
    <search className="mb-3 flex flex-wrap gap-2">
      <input
        type="search"
        value={filtros.texto}
        onChange={(e) => cambiarFiltros({ texto: e.target.value })}
        aria-label="Buscar beats"
        placeholder="Buscar"
        className={`${campo} flex-1 basis-24`}
      />
      <button
        onClick={() => setAbiertos(!abiertos)}
        aria-expanded={abiertos}
        className={`${campo} font-bold md:hidden`}
      >
        Filtros{puestos > 0 && ` (${puestos})`}
      </button>
      <button
        onClick={() => cambiarFiltros({ soloFavoritos: !filtros.soloFavoritos })}
        aria-pressed={filtros.soloFavoritos}
        aria-label={`Ver solo favoritos, ${favoritos.nombres.length} guardados`}
        className={`flex h-11 items-center gap-2 rounded-md px-3 font-bold lg:order-last ${
          filtros.soloFavoritos ? "bg-acento text-noche" : "bg-tarjeta-clara hover:text-acento"
        }`}
      >
        <IconoCorazon lleno={filtros.soloFavoritos} />
        {favoritos.nombres.length}
      </button>

      <div className={`${abiertos ? "grid" : "hidden"} w-full grid-cols-2 gap-2 md:flex md:w-auto`}>
        <select
          value={filtros.genero}
          onChange={(e) => cambiarFiltros({ genero: e.target.value })}
          aria-label="Género"
          className={campo}
        >
          <option value="">Género</option>
          {generos.map((genero) => (
            <option key={genero}>{genero}</option>
          ))}
        </select>
        <select
          value={filtros.tonalidad}
          onChange={(e) => cambiarFiltros({ tonalidad: e.target.value })}
          aria-label="Tonalidad"
          className={campo}
        >
          <option value="">Tonalidad</option>
          {tonalidades.map((tonalidad) => (
            <option key={tonalidad}>{tonalidad}</option>
          ))}
        </select>
        <fieldset className="flex h-11 min-w-0 items-center gap-1 rounded-md bg-tarjeta-clara px-3 text-hueso-suave">
          <legend className="sr-only">BPM</legend>
          <span aria-hidden="true">BPM</span>
          <CampoBpm nombre="mínimo" ejemplo={Math.min(...bpms)} valor={filtros.bpmMin} alCambiar={(bpmMin) => cambiarFiltros({ bpmMin })} />
          <span aria-hidden="true">a</span>
          <CampoBpm nombre="máximo" ejemplo={Math.max(...bpms)} valor={filtros.bpmMax} alCambiar={(bpmMax) => cambiarFiltros({ bpmMax })} />
        </fieldset>
        <select
          value={filtros.orden}
          onChange={(e) => cambiarFiltros({ orden: e.target.value as Filtros["orden"] })}
          aria-label="Ordenar"
          className={campo}
        >
          <option value="tienda">Ordenar</option>
          <option value="precio">Menor precio</option>
          <option value="bpm">BPM</option>
          <option value="nombre">Nombre</option>
        </select>
      </div>
      <p role="status" className="sr-only">
        {cantidad === 1 ? "1 beat" : `${cantidad} beats`}
      </p>
    </search>
  );
}

type PropsBpm = { nombre: string; ejemplo: number; valor: string; alCambiar: (valor: string) => void };

function CampoBpm({ nombre, ejemplo, valor, alCambiar }: PropsBpm) {
  return (
    <input
      inputMode="numeric"
      value={valor}
      onChange={(e) => alCambiar(e.target.value.replace(/\D/g, "").slice(0, 3))}
      aria-label={`BPM ${nombre}`}
      placeholder={String(ejemplo)}
      className="h-8 w-9 min-w-0 rounded bg-transparent text-center text-hueso placeholder:text-hueso-suave focus-visible:outline-offset-0"
    />
  );
}
