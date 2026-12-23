import type { RefObject } from "react";
import { beats, precioDesde, type Beat } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";
import { useGolpe } from "@/lib/useGolpe";
import { IconoPausa, IconoPlay } from "./Iconos";
import Portada, { tintasCartel } from "./Portada";

type Props = {
  beat: Beat;
  sonando: boolean;
  audioRef: RefObject<HTMLAudioElement | null>;
  alReproducir: () => void;
  alVerPrecios: () => void;
};

const generos = [...new Set(beats.map((beat) => beat.genero))];

// El cartel de la entrada. Cambia de papel y de tinta según el beat.
export default function Destacado({ beat, sonando, audioRef, alReproducir, alVerPrecios }: Props) {
  const ref = useGolpe(audioRef, beat.audio, sonando);
  const [papel, tinta] = tintasCartel[beat.portada];

  return (
    <section
      ref={ref}
      className="cartel overflow-hidden text-noche"
      style={{ "--papel": papel, "--tinta": tinta } as React.CSSProperties}
    >
      <div className="cartel-hoja px-4 pb-8 pt-5 sm:px-8 md:pb-10">
        <h1 className="cartel-titulo font-display uppercase">
          <span className="linea-1" data-texto="El ritmo que">El ritmo que</span>{" "}
          <span className="linea-2" data-texto="te mueve">te mueve</span>{" "}
          <span className="linea-3" data-texto="primero.">primero.</span>
        </h1>

        <ul className="cartel-generos text-xl font-bold uppercase leading-tight">
          {generos.map((genero) => (
            <li key={genero}>{genero}</li>
          ))}
        </ul>

        <button
          onClick={alReproducir}
          className="cartel-boton flex items-center gap-4 bg-noche px-5 py-4 text-left text-hueso hover:bg-selva"
        >
          {sonando ? <IconoPausa className="h-9 w-9 shrink-0" /> : <IconoPlay className="h-9 w-9 shrink-0" />}
          <span>
            <span className="block font-display text-2xl uppercase leading-tight lg:text-3xl">
              {sonando ? "Pausar" : "Escuchar"} {beat.nombre}
            </span>
            <span className="block text-lg">
              {beat.genero}, {beat.bpm} BPM
            </span>
          </span>
        </button>

        <div className="cartel-portada relative">
          <Portada tipo={beat.portada} className="w-full border-[6px] border-noche" />
          <button onClick={alVerPrecios} className="sello absolute flex flex-col items-center justify-center text-hueso">
            <span className="text-base font-bold leading-none">Desde</span>
            <span className="font-display text-3xl leading-tight">{formatoPrecio(precioDesde(beat))}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
