import type { Beat } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";
import Dialogo from "./Dialogo";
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

  return (
    <Dialogo
      alCerrar={alCerrar}
      titulo="titulo-licencias"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg"
    >
      <div className="p-6">
        <div className="mb-5 flex items-center gap-4">
          <Portada tipo={beat.portada} className="w-16" />
          <div className="min-w-0 flex-1">
            <h3 id="titulo-licencias" className="text-2xl font-bold leading-tight">
              {beat.nombre}
            </h3>
            <p className="text-hueso-suave">Elige tu licencia</p>
          </div>
          <button onClick={alCerrar} aria-label="Cerrar" className="self-start p-1 text-hueso-suave hover:text-hueso">
            <IconoCerrar />
          </button>
        </div>

        <div className="border-t border-white/15">
          {beat.licencias.map((licencia) => {
            const agregada = estaEnCarrito(licencia.tipo);
            return (
              <div
                key={licencia.tipo}
                className="flex items-center justify-between gap-3 border-b border-white/15 py-3"
              >
                <div>
                  <p className="font-bold">{licencia.tipo}</p>
                  <p className="text-sm text-hueso-suave">{licencia.detalle}</p>
                </div>
                <span className="ml-auto font-bold tabular-nums">{formatoPrecio(licencia.precio)}</span>
                <button
                  onClick={() => alAgregar(licencia.tipo)}
                  disabled={agregada}
                  aria-label={agregada ? undefined : `Agregar ${licencia.tipo} por ${formatoPrecio(licencia.precio)}`}
                  className="w-24 shrink-0 rounded-md bg-hueso py-2 font-bold text-noche enabled:hover:brightness-110 disabled:bg-selva disabled:text-hueso"
                >
                  {agregada ? "Agregada" : "Agregar"}
                </button>
              </div>
            );
          })}
        </div>

        {hayAgregadas && (
          <button
            onClick={alVerCarrito}
            className="mt-5 w-full rounded-md border border-white/25 py-2.5 font-bold hover:border-hueso"
          >
            Ver carrito
          </button>
        )}
      </div>
    </Dialogo>
  );
}
