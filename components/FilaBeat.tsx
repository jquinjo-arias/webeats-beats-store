import type { Beat } from "@/lib/beats";

type Props = {
  beat: Beat;
  sonando: boolean;
  alReproducir: () => void;
  alVerPrecios: () => void;
};

export default function FilaBeat({ beat, sonando, alReproducir, alVerPrecios }: Props) {
  return (
    <li className="flex items-center gap-4 rounded-xl bg-tarjeta px-4 py-3 md:grid md:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          onClick={alReproducir}
          aria-label={`${sonando ? "Pausar" : "Reproducir"} ${beat.nombre}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-hibisco/20 text-sm hover:bg-hibisco/40"
        >
          {sonando ? "⏸" : "▶"}
        </button>
        <div className="min-w-0">
          <p>{beat.nombre}</p>
          {/* En celular los datos van debajo del nombre */}
          <p className="text-xs text-hueso-suave md:hidden">
            {beat.genero} · {beat.bpm} BPM · {beat.duracion}
          </p>
        </div>
      </div>
      <span className="hidden text-sm text-hueso-suave md:block">{beat.duracion}</span>
      <span className="hidden text-sm text-hueso-suave md:block">{beat.bpm}</span>
      <span className="hidden text-xs font-bold uppercase text-hibisco md:block">
        {beat.genero}
      </span>
      <button
        onClick={alVerPrecios}
        aria-label={`Ver precios de ${beat.nombre}`}
        className="shrink-0 rounded-full border border-hibisco px-4 py-1.5 text-sm font-bold text-hibisco hover:bg-hibisco hover:text-noche md:justify-self-end"
      >
        Ver precios
      </button>
    </li>
  );
}
