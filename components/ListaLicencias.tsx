"use client";

import type { Beat } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";
import { useTienda } from "./Tienda";

// Las licencias de un beat con su botón de agregar. La usan la ventana de
// precios y la página de cada beat.
export default function ListaLicencias({ beat }: { beat: Beat }) {
  const { carrito } = useTienda();
  return (
    <ul>
      {beat.licencias.map(({ tipo, detalle, precio }) => {
        const agregada = carrito.contiene(beat.nombre, tipo);
        return (
          <li key={tipo} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0 flex-1 min-[420px]:flex min-[420px]:items-center min-[420px]:justify-between min-[420px]:gap-3">
              <div>
                <p className="font-bold">{tipo}</p>
                <p className="text-sm text-hueso-suave">{detalle}</p>
              </div>
              <p className="font-bold tabular-nums">{formatoPrecio(precio)}</p>
            </div>
            <button
              onClick={() => carrito.agregar(beat.nombre, tipo)}
              disabled={agregada}
              aria-label={agregada ? undefined : `Agregar ${tipo} por ${formatoPrecio(precio)}`}
              className="w-24 shrink-0 rounded-md bg-hueso py-2 font-bold text-noche enabled:hover:bg-acento disabled:bg-selva disabled:text-hueso"
            >
              {agregada ? "Agregada" : "Agregar"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
