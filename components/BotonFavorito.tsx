"use client";

import type { Beat } from "@/lib/beats";
import { IconoCorazon } from "./Iconos";
import { useTienda } from "./Tienda";

export default function BotonFavorito({ beat }: { beat: Beat }) {
  const { favoritos } = useTienda();
  const guardado = favoritos.ids.includes(beat.id);
  return (
    <button
      onClick={() => favoritos.alternar(beat.id)}
      aria-pressed={guardado}
      aria-label={`Guardar ${beat.nombre} en favoritos`}
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-[color,scale] active:scale-90 ${guardado ? "text-acento" : "text-hueso-suave hover:text-hueso"}`}
    >
      <IconoCorazon lleno={guardado} />
    </button>
  );
}
