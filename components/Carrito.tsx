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
      className="my-0 ml-auto mr-0 h-dvh max-h-none w-full max-w-md "
    >
      <div className="flex h-full flex-col gap-[3px] bg-linea">
        <div className="flex items-center justify-between bg-panel px-5 py-4">
          <h2 id="titulo-carrito" className="text-2xl font-semibold">
            Tu carrito
          </h2>
          <button onClick={alCerrar} aria-label="Cerrar carrito" className="p-2 hover:bg-tinta hover:text-white">
            <IconoCerrar />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="flex-1 bg-panel px-5 py-6">
            Aún no has agregado nada. Escucha un beat y elige su licencia.
          </p>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto bg-panel">
              {items.map((item) => {
                const beat = beats.find((b) => b.nombre === item.nombre);
                return (
                  <li
                    key={`${item.nombre}-${item.tipo}`}
                    className="flex items-center gap-4 border-b-[3px] border-linea bg-panel-claro px-5 py-4"
                  >
                    {beat && <Portada tipo={beat.portada} className="w-14" />}
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-semibold leading-tight">{item.nombre}</p>
                      <p className="leading-tight">Licencia {item.tipo}</p>
                    </div>
                    <span className="tabular-nums">{formatoPrecio(item.precio)}</span>
                    <button
                      onClick={() => alQuitar(item.nombre, item.tipo)}
                      aria-label={`Quitar ${item.nombre} ${item.tipo}`}
                      className="-mr-2 p-2.5 hover:bg-tinta hover:text-white"
                    >
                      <IconoCerrar className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="bg-panel px-5 py-4">
              <div className="flex items-baseline justify-between">
                <span>Total</span>
                <span className="text-2xl font-semibold tabular-nums">{formatoPrecio(total)}</span>
              </div>
              {/* Aquí irá el botón de pagar cuando conectemos los pagos. */}
              <p className="mt-2">El pago en línea estará disponible pronto.</p>
            </div>
          </>
        )}
      </div>
    </Dialogo>
  );
}
