import { useState } from "react";
import { calcular, textoCombo } from "@/lib/descuentos";
import { formatoPrecio } from "@/lib/tienda";
import type { ItemCarrito } from "@/lib/useCarrito";
import CuentasPedido from "./CuentasPedido";
import DatosPedido from "./DatosPedido";
import Dialogo from "./Dialogo";
import { IconoCarrito, IconoCerrar } from "./Iconos";
import Portada from "./Portada";

type Props = {
  items: ItemCarrito[];
  combo: number;
  sePuedePedir: boolean; // falso mientras no haya un WhatsApp en el panel
  alQuitar: (id: string, tipo: string) => void;
  alVaciar: () => void;
  alCerrar: () => void;
};

export default function Carrito({ items, combo, sePuedePedir, alQuitar, alVaciar, alCerrar }: Props) {
  const [pidiendo, setPidiendo] = useState(false);
  const conCombo = items.filter(({ tipo }) => tipo !== "Exclusiva").length;
  const faltan = combo >= 2 ? combo - (conCombo % combo) : 0;

  return (
    <Dialogo
      alCerrar={alCerrar}
      titulo="titulo-carrito"
      className="my-0 ml-auto mr-0 desde-la-derecha h-dvh max-h-none w-full max-w-md"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-6 py-5">
          <h2 id="titulo-carrito" className="text-2xl font-bold">
            {pidiendo ? "Tus datos" : "Tu carrito"}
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
        ) : pidiendo ? (
          <DatosPedido
            items={items}
            combo={combo}
            alVolver={() => setPidiendo(false)}
            alTerminar={() => {
              alCerrar();
              alVaciar();
            }}
          />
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
              {combo >= 2 && faltan === 1 && conCombo > 0 && (
                <p className="mb-3 text-acento">{textoCombo(combo)}: agrega una licencia más y la más barata sale gratis.</p>
              )}
              <CuentasPedido {...calcular(items, combo, null)} />
              {sePuedePedir ? (
                <button onClick={() => setPidiendo(true)} className="boton boton-acento mt-4 w-full py-3">
                  Continuar
                </button>
              ) : (
                <p className="mt-3 text-sm text-hueso-suave">Los pedidos estarán disponibles pronto.</p>
              )}
            </div>
          </>
        )}
      </div>
    </Dialogo>
  );
}
