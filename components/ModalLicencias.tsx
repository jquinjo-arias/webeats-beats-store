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
  const hayAgregadas = beat.licencias.some(({ tipo }) => carrito.contiene(beat.id, tipo));

  return (
    <Dialogo
      alCerrar={alCerrar}
      titulo="titulo-licencias"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl"
    >
      <div className="p-6">
        <div className="mb-5 flex items-center gap-4">
          <Portada tipo={beat.portada} className="w-16 rounded-lg" />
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
            className="boton boton-acento mt-5 w-full py-2.5"
          >
            Ver carrito
          </button>
        )}
      </div>
    </Dialogo>
  );
}
