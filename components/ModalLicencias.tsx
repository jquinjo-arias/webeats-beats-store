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
      className="m-auto w-[calc(100%-2rem)] max-w-md border-[6px] border-noche"
    >
      <div className="p-6">
        <div className="mb-5 flex items-center gap-4">
          <Portada tipo={beat.portada} className="w-16" />
          <div className="min-w-0 flex-1">
            <h3 id="titulo-licencias" className="font-display text-4xl leading-tight uppercase">
              {beat.nombre}
            </h3>
            <p className="text-lg">Elige tu licencia</p>
          </div>
          <button onClick={alCerrar} aria-label="Cerrar" className="self-start p-1 hover:bg-noche hover:text-hueso">
            <IconoCerrar />
          </button>
        </div>

        <div className="border-t-4 border-noche">
          {beat.licencias.map((licencia) => {
            const agregada = estaEnCarrito(licencia.tipo);
            return (
              <div
                key={licencia.tipo}
                className="flex items-center justify-between gap-3 border-b-2 border-noche py-3"
              >
                <div>
                  <p className="font-display text-2xl uppercase leading-tight">{licencia.tipo}</p>
                  <p className="text-base leading-tight">{licencia.detalle}</p>
                </div>
                <span className="ml-auto text-lg font-bold tabular-nums">{formatoPrecio(licencia.precio)}</span>
                <button
                  onClick={() => alAgregar(licencia.tipo)}
                  disabled={agregada}
                  aria-label={agregada ? undefined : `Agregar ${licencia.tipo} por ${formatoPrecio(licencia.precio)}`}
                  className="w-24 shrink-0 bg-noche py-2 text-lg font-bold text-hueso enabled:hover:bg-hibisco enabled:hover:text-noche disabled:bg-selva disabled:text-hueso"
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
            className="mt-5 w-full bg-mango py-3 text-lg font-bold hover:bg-hibisco"
          >
            Ver carrito
          </button>
        )}
      </div>
    </Dialogo>
  );
}
