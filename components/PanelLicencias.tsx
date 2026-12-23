import type { RefObject } from "react";
import type { Beat } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";
import Portada from "./Portada";

type Props = {
  ref: RefObject<HTMLElement | null>;
  beat: Beat;
  estaEnCarrito: (tipo: string) => boolean;
  alAgregar: (tipo: string) => void;
};

// El panel de abajo: las licencias del beat que está elegido.
export default function PanelLicencias({ ref, beat, estaEnCarrito, alAgregar }: Props) {
  return (
    <section ref={ref} aria-labelledby="titulo-licencias" className="licencias">
      <div className="flex items-center gap-4 bg-panel p-4">
        <Portada tipo={beat.portada} className="w-20" />
        <h2 id="titulo-licencias" className="text-xl leading-tight">
          Licencias de <span className="block font-semibold">{beat.nombre}</span>
        </h2>
      </div>
      {beat.licencias.map((licencia) => {
        const agregada = estaEnCarrito(licencia.tipo);
        return (
          <div key={licencia.tipo} className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 bg-panel-claro p-4">
            <div className="w-full">
              <h3 className="text-xl font-semibold leading-tight">{licencia.tipo}</h3>
              <p className="leading-tight">{licencia.detalle}</p>
            </div>
            <span className="text-2xl font-semibold tabular-nums">{formatoPrecio(licencia.precio)}</span>
            <button
              onClick={() => alAgregar(licencia.tipo)}
              disabled={agregada}
              aria-label={agregada ? undefined : `Agregar ${licencia.tipo} por ${formatoPrecio(licencia.precio)}`}
              className="w-28 bg-tinta py-2.5 font-semibold text-white enabled:hover:bg-naranja enabled:hover:text-tinta disabled:bg-verde disabled:text-tinta"
            >
              {agregada ? "Agregada" : "Agregar"}
            </button>
          </div>
        );
      })}
    </section>
  );
}
