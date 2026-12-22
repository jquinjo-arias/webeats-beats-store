import type { ItemCarrito } from "@/lib/useCarrito";
import { formatoPrecio } from "@/lib/tienda";
import { IconoCerrar } from "./Iconos";

type Props = {
  items: ItemCarrito[];
  total: number;
  alQuitar: (nombre: string, tipo: string) => void;
  alCerrar: () => void;
};

export default function Carrito({ items, total, alQuitar, alCerrar }: Props) {
  return (
    <section
      aria-label="Tu carrito"
      className="fixed inset-x-4 top-20 z-50 max-h-[55dvh] overflow-y-auto rounded-2xl border border-white/15 bg-tarjeta p-5 shadow-2xl shadow-black sm:left-auto sm:right-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))] sm:w-88"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-xl uppercase">Tu carrito</h3>
        <button onClick={alCerrar} aria-label="Cerrar carrito" className="p-1 text-hueso-suave hover:text-hueso">
          <IconoCerrar />
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-hueso-suave">Aún no has agregado nada.</p>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={`${item.nombre}-${item.tipo}`} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">{item.nombre}</p>
                  <p className="text-xs text-hueso-suave">{item.tipo}</p>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-sm">{formatoPrecio(item.precio)}</span>
                  <button
                    onClick={() => alQuitar(item.nombre, item.tipo)}
                    aria-label={`Quitar ${item.nombre} ${item.tipo}`}
                    className="p-2 text-hueso-suave hover:text-hibisco"
                  >
                    <IconoCerrar className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-white/10 pt-4 font-display text-lg">
            <span>Total</span>
            <span>{formatoPrecio(total)}</span>
          </div>
        </>
      )}
    </section>
  );
}
