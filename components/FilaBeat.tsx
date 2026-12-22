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

export default function FilaBeat({ beat, sonando, alReproducir, alVerPrecios }: Props) {
  return (
    <li
      className={`flex items-center gap-3 border-b border-white/10 py-3 md:grid md:px-3 md:grid-cols-[2.5fr_1fr_1fr_1fr_1.3fr] md:gap-4 ${
        sonando ? "bg-tarjeta" : "hover:bg-tarjeta"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
        <button
          onClick={alReproducir}
          aria-label={`${sonando ? "Pausar" : "Reproducir"} ${beat.nombre}`}
          className="group relative shrink-0 overflow-hidden rounded-md"
        >
          <Portada tipo={beat.portada} className="w-16" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-noche/85 text-hueso group-hover:bg-acento group-hover:text-noche">
              {sonando ? <IconoPausa className="h-4 w-4" /> : <IconoPlay className="h-4 w-4" />}
            </span>
          </span>
        </button>
        <div className="min-w-0">
          <p className={`flex items-center gap-2 font-bold ${sonando ? "text-acento" : ""}`}>
            {beat.nombre}
            {sonando && (
              <span aria-hidden="true" className="ecualizador flex h-3.5 shrink-0 gap-0.5">
                <span />
                <span />
                <span />
              </span>
            )}
          </p>
          {/* En celular los datos van debajo del nombre */}
          <p className="text-xs text-hueso-suave md:hidden">
            {beat.genero}, {beat.bpm} BPM
          </p>
        </div>
      </div>
      <span className="hidden text-sm text-hueso-suave md:block">{beat.genero}</span>
      <span className="hidden text-sm text-hueso-suave md:block">{beat.bpm}</span>
      <span className="hidden text-sm text-hueso-suave md:block">{beat.duracion}</span>
      <button
        onClick={alVerPrecios}
        aria-label={`Ver precios de ${beat.nombre}, desde ${formatoPrecio(precioDesde(beat))}`}
        className="shrink-0 rounded-lg border border-white/25 px-3 py-2 text-sm font-bold hover:border-hueso hover:bg-hueso hover:text-noche sm:px-4 md:justify-self-end"
      >
        <span className="hidden sm:inline">Desde </span>
        {formatoPrecio(precioDesde(beat))}
      </button>
    </li>
  );
}
