"use client";

import { useEffect, useRef, useState } from "react";
import { IconoFlecha } from "./Iconos";
import { useTienda } from "./Tienda";

// Panel desplegable con dos controles: desde qué BPM y hasta cuál.
export default function FiltroBpm() {
  const { beats, filtros, cambiarFiltros } = useTienda();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  const bpms = beats.map((beat) => beat.bpm);
  const menor = Math.min(...bpms);
  const mayor = Math.max(...bpms);
  const [desde, hasta] = filtros.bpm ?? [menor, mayor];

  // Se cierra al tocar afuera.
  useEffect(() => {
    if (!abierto) return;
    const cerrar = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("pointerdown", cerrar);
    return () => document.removeEventListener("pointerdown", cerrar);
  }, [abierto]);

  function cambiar(nuevoDesde: number, nuevoHasta: number) {
    const todos = nuevoDesde === menor && nuevoHasta === mayor;
    cambiarFiltros({ bpm: todos ? null : [nuevoDesde, nuevoHasta] });
  }

  return (
    <div
      ref={caja}
      className="relative"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !abierto) return;
        setAbierto(false);
        boton.current?.focus();
      }}
    >
      <button
        ref={boton}
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        className={`campo flex w-full items-center justify-between gap-2 whitespace-nowrap ${filtros.bpm ? "campo-puesto" : ""}`}
      >
        {filtros.bpm ? `${desde} a ${hasta} BPM` : "BPM"}
        <IconoFlecha className={`h-4 w-4 transition-transform ${abierto ? "rotate-180" : ""}`} />
      </button>
      {abierto && (
        <div className="panel absolute left-0 top-full z-30 mt-1.5 w-64 p-4">
          <Control etiqueta="Desde" nombre="BPM mínimo" valor={desde} min={menor} max={mayor} alCambiar={(n) => cambiar(Math.min(n, hasta), hasta)} />
          <Control etiqueta="Hasta" nombre="BPM máximo" valor={hasta} min={menor} max={mayor} alCambiar={(n) => cambiar(desde, Math.max(n, desde))} />
        </div>
      )}
    </div>
  );
}

type PropsControl = {
  etiqueta: string;
  nombre: string;
  valor: number;
  min: number;
  max: number;
  alCambiar: (valor: number) => void;
};

function Control({ etiqueta, nombre, valor, min, max, alCambiar }: PropsControl) {
  return (
    <label className="block py-1.5">
      <span className="flex justify-between">
        <span className="text-hueso-suave">{etiqueta}</span>
        <span className="font-bold tabular-nums">{valor}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={valor}
        onChange={(e) => alCambiar(Number(e.target.value))}
        aria-label={nombre}
        className="mt-2 w-full accent-acento"
      />
    </label>
  );
}
