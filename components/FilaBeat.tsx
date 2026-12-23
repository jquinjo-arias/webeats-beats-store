import { precioDesde, type Beat } from "@/lib/beats";
import { ondaDe } from "@/lib/ondas";
import { formatoPrecio, formatoTiempo } from "@/lib/tienda";
import { IconoPausa, IconoPlay } from "./Iconos";
import Portada from "./Portada";

type Props = {
  beat: Beat;
  sonando: boolean;
  alReproducir: () => void;
  alVerPrecios: () => void;
};

export default function FilaBeat({ beat, sonando, alReproducir, alVerPrecios }: Props) {
  return (
    <li className="flex items-center gap-3 border-b border-white/10 py-2.5 sm:gap-5">
      <button
        onClick={alReproducir}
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

      <div className="min-w-0 flex-1 md:flex md:items-center">
        <h2 className={`text-lg font-bold leading-tight md:flex-1 md:text-xl ${sonando ? "text-acento" : ""}`}>
          {beat.nombre}
        </h2>
        <p className="text-[0.9375rem] text-hueso-suave md:flex md:text-base md:w-80">
          <span className="md:w-32">{beat.genero}</span>
          <span className="md:hidden">, </span>
          <span className="md:w-28">{beat.bpm} BPM</span>
          <span className="hidden tabular-nums md:block">{formatoTiempo(Math.round(ondaDe(beat.audio).duracion))}</span>
        </p>
      </div>

      <button
        onClick={alVerPrecios}
        aria-label={`Ver precios de ${beat.nombre}. Desde ${formatoPrecio(precioDesde(beat))}`}
        className="shrink-0 rounded-md bg-hueso px-3 py-2 font-bold tabular-nums text-noche hover:bg-acento sm:px-4"
      >
        <span className="hidden sm:inline">Desde </span>
        {formatoPrecio(precioDesde(beat))}
      </button>
    </li>
  );
}
