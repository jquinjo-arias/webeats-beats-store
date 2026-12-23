"use client";

import Link from "next/link";
import { precioDesde, rutaDe, type Beat } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";
import BotonFavorito from "./BotonFavorito";
import { IconoPausa, IconoPlay } from "./Iconos";
import Portada from "./Portada";
import { useTienda } from "./Tienda";

type Props = {
  beat: Beat;
  lista: Beat[]; // lo que sigue sonando con el botón "siguiente"
};

export default function FilaBeat({ beat, lista }: Props) {
  const { reproductor, verPrecios } = useTienda();
  const sonando = reproductor.sonando && reproductor.beatActual?.nombre === beat.nombre;

  return (
    <li className="flex items-center gap-3 py-2.5 sm:gap-4">
      <button
        onClick={() => reproductor.alternar(beat, lista)}
        aria-label={`${sonando ? "Pausar" : "Reproducir"} ${beat.nombre}`}
        className="group relative shrink-0"
      >
        <Portada tipo={beat.portada} className="w-16 sm:w-[4.5rem]" />
        <span
          className={`absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center text-noche group-hover:bg-acento ${
            sonando ? "bg-acento" : "bg-hueso"
          }`}
        >
          {sonando ? <IconoPausa className="h-4 w-4" /> : <IconoPlay className="h-4 w-4" />}
        </span>
      </button>

      <div className="min-w-0 flex-1 lg:flex lg:items-center lg:gap-4">
        <h2 className={`text-lg font-bold leading-tight lg:flex-1 lg:text-xl ${sonando ? "text-acento" : ""}`}>
          <Link href={rutaDe(beat)} className="underline-offset-4 hover:underline">
            {beat.nombre}
          </Link>
        </h2>
        <p className="text-[0.9375rem] leading-snug text-hueso-suave lg:flex lg:text-base">
          <span className="lg:w-24">{beat.genero}</span>
          <span className="lg:hidden">, </span>
          <span className="whitespace-nowrap lg:w-20">{beat.bpm} BPM</span>
          <span className="hidden sm:inline lg:hidden">, </span>
          <span className="hidden sm:inline lg:w-24">{beat.tonalidad}</span>
        </p>
      </div>

      {/* En celular no cabe; ahí está en la página del beat. */}
      <div className="hidden sm:block">
        <BotonFavorito nombre={beat.nombre} />
      </div>
      <button
        onClick={() => verPrecios(beat)}
        aria-label={`Ver precios de ${beat.nombre}. Desde ${formatoPrecio(precioDesde(beat))}`}
        className="shrink-0 rounded-md bg-hueso px-3 py-2 text-center font-bold tabular-nums text-noche hover:bg-acento sm:min-w-[10.25rem]"
      >
        <span className="hidden sm:inline">Desde </span>
        {formatoPrecio(precioDesde(beat))}
      </button>
    </li>
  );
}
