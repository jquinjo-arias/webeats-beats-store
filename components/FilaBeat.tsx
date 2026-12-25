"use client";

import Link from "next/link";
import { precioDesde, rutaDe, type Beat } from "@/lib/beats";
import { formatoPrecio, formatoTiempo } from "@/lib/tienda";
import BotonFavorito from "./BotonFavorito";
import { IconoPausa, IconoPlay } from "./Iconos";
import OndaQuieta from "./OndaQuieta";
import Portada from "./Portada";
import { useTienda } from "./Tienda";

type Props = {
  beat: Beat;
  lista: Beat[]; // lo que sigue sonando con el botón "siguiente"
};

// En pantallas grandes cada dato va en su columna. "columnas" está en
// globals.css, porque la usa también el encabezado del catálogo.
export default function FilaBeat({ beat, lista }: Props) {
  const { beats, reproductor, verPrecios } = useTienda();
  const puesto = reproductor.beatActual?.id === beat.id;
  const sonando = puesto && reproductor.sonando;
  const esNuevo = beats.length > 1 && beats[0].id === beat.id; // el último que se subió

  return (
    <li className={`columnas rounded-xl py-2 transition-colors ${puesto ? "bg-tarjeta" : "hover:bg-tarjeta"}`}>
      <button
        onClick={() => reproductor.alternar(beat, lista)}
        aria-label={`${sonando ? "Pausar" : "Reproducir"} ${beat.nombre}`}
        className="group relative overflow-hidden rounded-lg"
      >
        <Portada tipo={beat.portada} className="w-16 sm:w-[4.75rem]" />
        <span
          className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-acento text-noche transition-[filter] group-hover:brightness-110"
        >
          {sonando ? <IconoPausa className="h-3.5 w-3.5" /> : <IconoPlay className="h-3.5 w-3.5" />}
        </span>
      </button>

      <div className="min-w-0">
        <h3 className={`inline text-lg font-bold leading-tight sm:text-xl ${puesto ? "text-acento" : ""}`}>
          <Link href={rutaDe(beat)} className="underline-offset-4 hover:underline">
            {beat.nombre}
          </Link>
        </h3>
        {esNuevo && <span className="ml-2.5 whitespace-nowrap text-sm font-bold text-acento">Nuevo</span>}
        <p className="mt-0.5 text-[0.9375rem] leading-snug text-hueso-suave">
          {beat.genero}
          <span className="lg:hidden">
            , <span className="whitespace-nowrap">{beat.bpm} BPM</span>
            <span className="hidden sm:inline">, {beat.tonalidad}</span>
          </span>
        </p>
      </div>

      <OndaQuieta picos={beat.picos} className={`hidden h-11 w-full lg:block ${puesto ? "text-acento" : "text-hueso/45"}`} />
      <p className="hidden tabular-nums lg:block">
        {beat.bpm}
        <span className="sr-only"> BPM</span>
      </p>
      <p className="hidden lg:block">{beat.tonalidad}</p>
      <p className="hidden tabular-nums lg:block">{formatoTiempo(Math.round(beat.duracion))}</p>

      {/* En celular no cabe; ahí está en la página del beat. */}
      <div className="hidden sm:block">
        <BotonFavorito beat={beat} />
      </div>
      <button
        onClick={() => verPrecios(beat)}
        aria-label={`Ver precios de ${beat.nombre}. Desde ${formatoPrecio(precioDesde(beat))}`}
        className="boton boton-precio px-3 tabular-nums sm:w-[10rem]"
      >
        <span className="hidden font-normal sm:inline">Desde </span>
        {formatoPrecio(precioDesde(beat))}
      </button>
    </li>
  );
}
