import { precioDesde, type Beat } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";
import { IconoPausa, IconoPlay } from "./Iconos";
import Portada from "./Portada";

type Props = {
  beat: Beat;
  sonando: boolean;
  alReproducir: () => void;
  alVerPrecios: () => void;
};

// En celular es una fila; desde tablet, la portada va grande y los datos debajo.
export default function TarjetaBeat({ beat, sonando, alReproducir, alVerPrecios }: Props) {
  return (
    <li className="flex items-center gap-4 sm:block">
      <button
        onClick={alReproducir}
        aria-label={`${sonando ? "Pausar" : "Reproducir"} ${beat.nombre}`}
        className="group relative block w-28 shrink-0 sm:w-full"
      >
        <Portada tipo={beat.portada} className="w-full" />
        <span
          className={`absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full text-noche group-hover:bg-acento sm:bottom-4 sm:right-4 sm:h-14 sm:w-14 ${
            sonando ? "bg-acento" : "bg-hueso"
          }`}
        >
          {sonando ? <IconoPausa className="h-5 w-5 sm:h-6 sm:w-6" /> : <IconoPlay className="h-5 w-5 sm:h-6 sm:w-6" />}
        </span>
      </button>

      <div className="min-w-0 flex-1 sm:mt-4 sm:flex sm:flex-wrap sm:items-start sm:justify-between sm:gap-3">
        <div>
          <h2 className={`text-xl font-bold leading-tight lg:text-2xl ${sonando ? "text-acento" : ""}`}>{beat.nombre}</h2>
          <p className="mt-1 leading-snug text-hueso-suave">
            {beat.genero}, {beat.bpm} BPM
          </p>
        </div>
        <button
          onClick={alVerPrecios}
          aria-label={`Ver precios de ${beat.nombre}. Desde ${formatoPrecio(precioDesde(beat))}`}
          className="mt-2 rounded-md bg-hueso px-4 py-2 font-bold text-noche hover:bg-acento sm:mt-0"
        >
          Desde {formatoPrecio(precioDesde(beat))}
        </button>
      </div>
    </li>
  );
}
