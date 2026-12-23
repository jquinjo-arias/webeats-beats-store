import { precioDesde, type Beat } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";
import { IconoPausa, IconoPlay } from "./Iconos";
import Portada from "./Portada";

type Props = {
  beat: Beat;
  puesto: number; // lugar en la lista: 0 es el primero
  sonando: boolean;
  alReproducir: () => void;
  alVerPrecios: () => void;
};

// Como en un cartel: el primer nombre va más grande y los demás van bajando.
const tamanos = ["text-[2.6rem] sm:text-7xl lg:text-9xl", "text-4xl sm:text-6xl lg:text-8xl", "text-4xl sm:text-5xl lg:text-7xl"];
const colores = ["text-mango", "text-hibisco", "text-hueso"];

export default function FilaBeat({ beat, puesto, sonando, alReproducir, alVerPrecios }: Props) {
  const tamano = tamanos[Math.min(puesto, tamanos.length - 1)];
  const color = colores[puesto % colores.length];

  return (
    <li className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b-4 border-hueso py-5">
      <button
        onClick={alReproducir}
        aria-label={`${sonando ? "Pausar" : "Reproducir"} ${beat.nombre}`}
        className="group flex min-w-0 flex-1 basis-full items-center gap-4 text-left md:basis-0 md:gap-6"
      >
        <span className="relative shrink-0">
          <Portada tipo={beat.portada} className="w-16 md:w-24" />
          <span className="absolute bottom-0 right-0 bg-noche p-1.5 text-hueso group-hover:bg-hueso group-hover:text-noche">
            {sonando ? <IconoPausa /> : <IconoPlay />}
          </span>
        </span>
        <span
          className={`min-w-0 font-display uppercase leading-[1.05] decoration-4 underline-offset-8 group-hover:underline ${tamano} ${color} ${
            sonando ? "underline" : ""
          }`}
        >
          {beat.nombre}
        </span>
      </button>

      <p className="flex-1 text-lg leading-snug md:flex-none md:text-right">
        <span className="block font-bold">{beat.genero}</span>
        {beat.bpm} BPM, {beat.duracion}
      </p>
      <button
        onClick={alVerPrecios}
        aria-label={`Ver precios de ${beat.nombre}, desde ${formatoPrecio(precioDesde(beat))}`}
        className="bg-hueso px-4 py-2 font-display text-2xl text-noche hover:bg-mango"
      >
        {formatoPrecio(precioDesde(beat))}
      </button>
    </li>
  );
}
