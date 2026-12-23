import type { Beat } from "@/lib/beats";
import Dialogo from "./Dialogo";
import { IconoCerrar } from "./Iconos";
import ListaLicencias from "./ListaLicencias";
import Portada from "./Portada";
import { useTienda } from "./Tienda";

type Props = {
  beat: Beat;
  alVerCarrito: () => void;
  alCerrar: () => void;
};

export default function ModalLicencias({ beat, alVerCarrito, alCerrar }: Props) {
  const { carrito } = useTienda();
  const hayAgregadas = beat.licencias.some(({ tipo }) => carrito.contiene(beat.nombre, tipo));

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
            <h2 id="titulo-licencias" className="text-2xl font-bold leading-tight">
              {beat.nombre}
            </h2>
            <p className="text-hueso-suave">Elige tu licencia</p>
          </div>
          <button onClick={alCerrar} aria-label="Cerrar" className="self-start p-1 text-hueso-suave hover:text-hueso">
            <IconoCerrar />
          </button>
        </div>

        <ListaLicencias beat={beat} />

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
