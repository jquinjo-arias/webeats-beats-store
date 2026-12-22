import type { ItemCarrito } from "@/lib/useCarrito";
import { formatoPrecio } from "@/lib/tienda";

type Props = {
  items: ItemCarrito[];
  total: number;
  alQuitar: (nombre: string, tipo: string) => void;
};

export default function Carrito({ items, total, alQuitar }: Props) {
  return (
    <section
      aria-label="Tu carrito"
      className="fixed inset-x-4 top-28 z-50 max-h-[70vh] overflow-y-auto rounded-2xl border border-white/10 bg-noche p-5 sm:left-auto sm:right-10 sm:top-20 sm:w-80"
    >
      <h3 className="mb-4 font-display text-xl uppercase">Tu carrito</h3>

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
                    className="p-2 text-xs text-hibisco"
                  >
                    ✕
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
