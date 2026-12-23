import { enlaceWhatsApp, formatoPrecio } from "@/lib/tienda";
import type { ItemCarrito } from "@/lib/useCarrito";
import Dialogo from "./Dialogo";
import { IconoCarrito, IconoCerrar } from "./Iconos";
import Portada from "./Portada";

type Props = {
  items: ItemCarrito[];
  total: number;
  whatsapp: string; // vacío mientras no se ponga en el panel
  alQuitar: (id: string, tipo: string) => void;
  alCerrar: () => void;
};

function mensajePedido(items: ItemCarrito[], total: number) {
  const lineas = items.map((item) => `- ${item.nombre}, licencia ${item.tipo}: ${formatoPrecio(item.precio)}`);
  return ["Hola, quiero comprar:", ...lineas, `Total: ${formatoPrecio(total)} COP`].join("\n");
}

export default function Carrito({ items, total, whatsapp, alQuitar, alCerrar }: Props) {
  return (
    <Dialogo
      alCerrar={alCerrar}
      titulo="titulo-carrito"
      className="my-0 ml-auto mr-0 desde-la-derecha h-dvh max-h-none w-full max-w-md"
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
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-10 pb-24 text-center">
            <IconoCarrito className="h-14 w-14 text-hueso-suave" />
            <p className="text-balance text-lg">Aún no has agregado nada. Escucha un beat y elige su licencia.</p>
            <button onClick={alCerrar} className="boton">
              Seguir escuchando
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-6">
              {items.map((item) => (
                <li
                  key={`${item.id}-${item.tipo}`}
                  className="flex items-center gap-4 py-4"
                >
                  <Portada tipo={item.portada} className="w-14 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{item.nombre}</p>
                    <p className="text-sm text-hueso-suave">Licencia {item.tipo}</p>
                  </div>
                  <span className="tabular-nums">{formatoPrecio(item.precio)}</span>
                  <button
                    onClick={() => alQuitar(item.id, item.tipo)}
                    aria-label={`Quitar ${item.nombre} ${item.tipo}`}
                    className="-mr-2 p-2 text-hueso-suave hover:text-hueso"
                  >
                    <IconoCerrar className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-hueso-suave">Total en pesos colombianos</span>
                <span className="text-2xl font-bold tabular-nums">{formatoPrecio(total)}</span>
              </div>
              {/* Aquí irá también el botón de pagar cuando conectemos los pagos. */}
              {whatsapp ? (
                <a
                  href={enlaceWhatsApp(whatsapp, mensajePedido(items, total))}
                  target="_blank"
                  rel="noopener"
                  className="boton boton-acento mt-4 block py-3"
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
