import { beats } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";
import type { ItemCarrito } from "@/lib/useCarrito";
import Dialogo from "./Dialogo";
import { IconoCerrar } from "./Iconos";
import Portada from "./Portada";

type Props = {
  items: ItemCarrito[];
  total: number;
  alQuitar: (nombre: string, tipo: string) => void;
  alCerrar: () => void;
};

export default function Carrito({ items, total, alQuitar, alCerrar }: Props) {
  return (
    <Dialogo
      alCerrar={alCerrar}
      titulo="titulo-carrito"
      className="my-0 ml-auto mr-0 h-dvh max-h-none w-full max-w-md border-l border-white/15"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <h2 id="titulo-carrito" className="font-display text-2xl uppercase">
            Tu carrito
          </h2>
          <button onClick={alCerrar} aria-label="Cerrar carrito" className="p-1 text-hueso-suave hover:text-hueso">
            <IconoCerrar />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="px-6 py-8 text-hueso-suave">
            Aún no has agregado nada. Escucha un beat y elige su licencia.
          </p>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-6">
              {items.map((item) => {
                const beat = beats.find((b) => b.nombre === item.nombre);
                return (
                  <li
                    key={`${item.nombre}-${item.tipo}`}
                    className="flex items-center gap-4 border-b border-white/10 py-4"
                  >
                    {beat && <Portada tipo={beat.portada} className="w-14 rounded-md" />}
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">{item.nombre}</p>
                      <p className="text-sm text-hueso-suave">Licencia {item.tipo}</p>
                    </div>
                    <span className="tabular-nums">{formatoPrecio(item.precio)}</span>
                    <button
                      onClick={() => alQuitar(item.nombre, item.tipo)}
                      aria-label={`Quitar ${item.nombre} ${item.tipo}`}
                      className="-mr-2 p-2 text-hueso-suave hover:text-hueso"
                    >
                      <IconoCerrar className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-white/10 px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-hueso-suave">Total</span>
                <span className="text-2xl font-bold tabular-nums">{formatoPrecio(total)}</span>
              </div>
              {/* Aquí irá el botón de pagar cuando conectemos los pagos. */}
              <p className="mt-3 text-sm text-hueso-suave">El pago en línea estará disponible pronto.</p>
            </div>
          </>
        )}
      </div>
    </Dialogo>
  );
}
