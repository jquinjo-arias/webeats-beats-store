"use client";

import type { Beat } from "@/lib/beats";
import { formatoTiempo } from "@/lib/tienda";
import { IconoPausa, IconoPlay } from "./Iconos";
import OndaReproductor from "./OndaReproductor";
import Portada from "./Portada";
import { useTienda } from "./Tienda";

// El último beat que se subió. Aquí solo se escucha: el precio y la página del
// beat están en el catálogo y en la barra de reproducción.
export default function LoMasNuevo({ beat }: { beat: Beat }) {
  const { beats, reproductor } = useTienda();
  const puesto = reproductor.beatActual?.id === beat.id;
  const sonando = puesto && reproductor.sonando;

  return (
    <section
      aria-label="Lo más nuevo"
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-noche/95 p-3 sm:gap-x-4 lg:flex lg:gap-5 lg:pr-6"
    >
      <Portada tipo={beat.portada} className="w-16 rounded-lg sm:w-[4.75rem]" />
      <div className="min-w-0 lg:max-w-72 lg:shrink-0">
        <p className="text-sm text-hueso-suave">Lo más nuevo</p>
        <p className="truncate text-xl font-bold leading-tight sm:text-2xl">{beat.nombre}</p>
        <p className="text-sm text-hueso-suave">
          {beat.genero}, {beat.bpm} BPM
        </p>
      </div>
      <button
        onClick={() => reproductor.alternar(beat, beats)}
        aria-label={`${sonando ? "Pausar" : "Escuchar"} lo más nuevo`}
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-acento text-noche transition-[filter,scale] hover:brightness-110 active:scale-95"
      >
        {sonando ? <IconoPausa className="h-6 w-6" /> : <IconoPlay className="h-6 w-6" />}
      </button>
      <div className="col-span-3 flex min-w-0 flex-1 items-center gap-3 text-sm tabular-nums text-hueso-suave sm:gap-4">
        <OndaReproductor
          beat={beat}
          etiqueta="Escuchar lo más nuevo desde otro punto"
          puesto={puesto}
          sonando={sonando}
          tiempo={puesto ? reproductor.tiempo : 0}
          audioRef={reproductor.audioRef}
          alIrA={(segundos) => reproductor.irA(beat, segundos, beats)}
          className="h-12"
        />
        {formatoTiempo(Math.round(beat.duracion))}
      </div>
    </section>
  );
}
