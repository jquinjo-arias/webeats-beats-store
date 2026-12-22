import type { RefObject } from "react";
import { precioDesde, type Beat } from "@/lib/beats";
import { formatoPrecio, tienda } from "@/lib/tienda";
import { IconoPausa, IconoPlay } from "./Iconos";
import PortadaViva from "./PortadaViva";

type Props = {
  beat: Beat;
  sonando: boolean;
  audioRef: RefObject<HTMLAudioElement | null>;
  alReproducir: () => void;
  alVerPrecios: () => void;
};

export default function Destacado({ beat, sonando, audioRef, alReproducir, alVerPrecios }: Props) {
  return (
    <section className="isolate overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-10 sm:px-10 md:grid-cols-[1.3fr_1fr] md:py-16">
        <div>
          <h1 className="font-display text-5xl uppercase leading-none sm:text-6xl lg:text-7xl">
            El ritmo que <br />
            <span className="text-acento">te mueve</span> primero.
          </h1>
          <p className="mt-5 text-lg text-hueso-suave">{tienda.descripcion}.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={alReproducir}
              className="flex items-center gap-2 rounded-lg bg-acento px-6 py-3 font-bold text-noche hover:brightness-110"
            >
              {sonando ? <IconoPausa /> : <IconoPlay />}
              {sonando ? "Pausar" : "Escuchar"} {beat.nombre}
            </button>
            <button
              onClick={alVerPrecios}
              className="rounded-lg border border-white/25 px-6 py-3 font-bold hover:border-hueso"
            >
              Desde {formatoPrecio(precioDesde(beat))}
            </button>
          </div>
        </div>

        <figure className="w-full max-w-sm md:justify-self-end">
          <PortadaViva beat={beat} audioRef={audioRef} sonando={sonando} />
          <figcaption className="mt-4 flex items-baseline justify-between gap-4">
            <span className="font-display text-2xl uppercase">{beat.nombre}</span>
            <span className="text-sm text-hueso-suave">
              {beat.genero}, {beat.bpm} BPM
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
