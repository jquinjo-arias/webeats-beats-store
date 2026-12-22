import { useEffect, useRef } from "react";
import type { Beat } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";

type Props = {
  beat: Beat;
  estaEnCarrito: (tipo: string) => boolean;
  alAgregar: (tipo: string) => void;
  alCerrar: () => void;
};

export default function ModalLicencias({ beat, estaEnCarrito, alAgregar, alCerrar }: Props) {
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
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-white/10 bg-noche text-hueso backdrop:bg-black/70"
    >
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 id="titulo-licencias" className="font-display text-2xl uppercase">
            {beat.nombre}
          </h3>
          <button onClick={alCerrar} aria-label="Cerrar" className="px-2 text-xl text-hueso-suave">
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {beat.licencias.map((licencia) => {
            const agregada = estaEnCarrito(licencia.tipo);
            return (
              <div
                key={licencia.tipo}
                className="flex items-center justify-between gap-3 rounded-xl bg-tarjeta px-4 py-3"
              >
                <div>
                  <p className="font-bold">{licencia.tipo}</p>
                  <p className="text-xs text-hueso-suave">{licencia.detalle}</p>
                </div>
                <button
                  onClick={() => alAgregar(licencia.tipo)}
                  disabled={agregada}
                  aria-label={agregada ? undefined : `Agregar ${licencia.tipo} por ${formatoPrecio(licencia.precio)}`}
                  className="shrink-0 rounded-full bg-mango px-4 py-1.5 text-sm font-bold text-noche disabled:bg-white/10 disabled:text-hueso-suave"
                >
                  {agregada ? "En el carrito" : formatoPrecio(licencia.precio)}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
