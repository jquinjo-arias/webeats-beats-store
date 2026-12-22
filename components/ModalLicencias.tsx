import { useEffect, useRef } from "react";
import type { Beat } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";
import { IconoCerrar } from "./Iconos";
import Portada from "./Portada";

type Props = {
  beat: Beat;
  estaEnCarrito: (tipo: string) => boolean;
  alAgregar: (tipo: string) => void;
  alVerCarrito: () => void;
  alCerrar: () => void;
};

export default function ModalLicencias({ beat, estaEnCarrito, alAgregar, alVerCarrito, alCerrar }: Props) {
  const hayAgregadas = beat.licencias.some((l) => estaEnCarrito(l.tipo));
  const ref = useRef<HTMLDialogElement>(null);

  // <dialog> ya trae el fondo oscuro y se cierra con la tecla Escape.
  useEffect(() => {
    const dialogo = ref.current;
    dialogo?.showModal();
    return () => dialogo?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={alCerrar}
      onClick={(e) => {
        // El clic cae en el propio <dialog> solo cuando es en el fondo.
        if (e.target === e.currentTarget) alCerrar();
      }}
      aria-labelledby="titulo-licencias"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-white/15 bg-tarjeta text-hueso backdrop:bg-black/70"
    >
      <div className="p-6">
        <div className="mb-5 flex items-center gap-4">
          <Portada tipo={beat.portada} className="w-16 rounded-lg" />
          <div className="min-w-0 flex-1">
            <h3 id="titulo-licencias" className="font-display text-2xl uppercase">
              {beat.nombre}
            </h3>
            <p className="text-sm text-hueso-suave">Elige tu licencia</p>
          </div>
          <button onClick={alCerrar} aria-label="Cerrar" className="self-start p-1 text-hueso-suave hover:text-hueso">
            <IconoCerrar />
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {beat.licencias.map((licencia) => {
            const agregada = estaEnCarrito(licencia.tipo);
            return (
              <div
                key={licencia.tipo}
                className="flex items-center justify-between gap-3 rounded-xl bg-noche px-4 py-3"
              >
                <div>
                  <p className="font-bold">{licencia.tipo}</p>
                  <p className="text-xs text-hueso-suave">{licencia.detalle}</p>
                </div>
                <button
                  onClick={() => alAgregar(licencia.tipo)}
                  disabled={agregada}
                  aria-label={agregada ? undefined : `Agregar ${licencia.tipo} por ${formatoPrecio(licencia.precio)}`}
                  className="shrink-0 rounded-full bg-mango px-4 py-2 text-sm font-bold text-noche enabled:hover:brightness-110 disabled:bg-selva disabled:text-hueso"
                >
                  {agregada ? "Agregada" : formatoPrecio(licencia.precio)}
                </button>
              </div>
            );
          })}
        </div>

        {hayAgregadas && (
          <button
            onClick={alVerCarrito}
            className="mt-5 w-full rounded-full border border-hueso-suave py-2.5 font-bold hover:border-hueso"
          >
            Ver carrito
          </button>
        )}
      </div>
    </dialog>
  );
}
