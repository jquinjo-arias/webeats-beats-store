import { beats } from "@/lib/beats";
import { enlaceWhatsApp, formatoPrecio, tienda } from "@/lib/tienda";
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

function mensajePedido(items: ItemCarrito[], total: number) {
  const lineas = items.map((item) => `- ${item.nombre}, licencia ${item.tipo}: ${formatoPrecio(item.precio)}`);
  return ["Hola, quiero comprar:", ...lineas, `Total: ${formatoPrecio(total)} COP`].join("\n");
}

export default function Carrito({ items, total, alQuitar, alCerrar }: Props) {
  return (
    <Dialogo
      alCerrar={alCerrar}
      titulo="titulo-carrito"
      className="my-0 ml-auto mr-0 h-dvh max-h-none w-full max-w-md"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-6 py-5">
          <h2 id="titulo-carrito" className="text-2xl font-bold">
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
                    className="flex items-center gap-4 py-4"
                  >
                    {beat && <Portada tipo={beat.portada} className="w-14" />}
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
            <div className="px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-hueso-suave">Total en pesos colombianos</span>
                <span className="text-2xl font-bold tabular-nums">{formatoPrecio(total)}</span>
              </div>
              {/* Aquí irá también el botón de pagar cuando conectemos los pagos. */}
              {tienda.whatsapp ? (
                <a
                  href={enlaceWhatsApp(mensajePedido(items, total))}
                  target="_blank"
                  rel="noopener"
                  className="mt-4 block rounded-md bg-acento py-3 text-center font-bold text-noche hover:brightness-110"
                >
                  Pedir por WhatsApp
                </a>
              ) : (
                <p className="mt-3 text-sm text-hueso-suave">El pago en línea estará disponible pronto.</p>
              )}
            </div>
          </>
        )}
      </div>
    </Dialogo>
  );
}
