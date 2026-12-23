"use client";

import { IconoCorazon } from "./Iconos";
import { useTienda } from "./Tienda";

export default function BotonFavorito({ nombre }: { nombre: string }) {
  const { favoritos } = useTienda();
  const guardado = favoritos.nombres.includes(nombre);
  return (
    <button
      onClick={() => favoritos.alternar(nombre)}
      aria-pressed={guardado}
      aria-label={`Guardar ${nombre} en favoritos`}
      className={`flex h-10 w-10 shrink-0 items-center justify-center ${guardado ? "text-acento" : "text-hueso-suave hover:text-hueso"}`}
    >
      <IconoCorazon lleno={guardado} />
    </button>
  );
}
