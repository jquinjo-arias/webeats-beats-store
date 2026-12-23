import type { Beat } from "@/lib/beats";
import { formatoTiempo, nombreTienda, tienda } from "@/lib/tienda";
import { IconoAnterior, IconoPausa, IconoPlay, IconoSiguiente, IconoVolumen } from "./Iconos";

type Props = {
  beat: Beat;
  sonando: boolean;
  tiempo: number;
  volumen: number;
  error: string | null;
  cantidad: number;
  carritoAbierto: boolean;
  alAlternar: () => void;
  alSaltar: (paso: 1 | -1) => void;
  alCambiarVolumen: (volumen: number) => void;
  alTocarCarrito: () => void;
};

const boton = "flex h-11 w-11 items-center justify-center hover:bg-tinta hover:text-white";

// La barra de arriba: nombre de la tienda, controles y carrito.
export default function Transporte(props: Props) {
  const { beat, sonando, tiempo, volumen, error, cantidad } = props;
  return (
    <header className="transporte bg-panel">
      <div className="transporte-nombre">
        <h1 className="text-2xl font-bold leading-tight">{nombreTienda}</h1>
        <p className="hidden leading-tight lg:block">{tienda.descripcion}</p>
      </div>

      <section aria-label="Reproductor" className="transporte-controles flex min-w-0 items-center gap-1">
        <button onClick={() => props.alSaltar(-1)} aria-label="Beat anterior" className={`${boton} bg-panel-claro`}>
          <IconoAnterior />
        </button>
        <button
          onClick={props.alAlternar}
          aria-label={sonando ? "Pausar" : "Reproducir"}
          className={`${boton} ${sonando ? "bg-naranja" : "bg-panel-claro"}`}
        >
          {sonando ? <IconoPausa /> : <IconoPlay />}
        </button>
        <button onClick={() => props.alSaltar(1)} aria-label="Beat siguiente" className={`${boton} bg-panel-claro`}>
          <IconoSiguiente />
        </button>
        <div className="ml-2 flex min-h-11 min-w-0 flex-1 items-center gap-4 bg-panel-claro px-4 py-1 md:flex-none">
          <span className="text-xl tabular-nums">{formatoTiempo(tiempo)}</span>
          <span role="status" className="min-w-0 leading-tight">
            {error ?? beat.nombre}
            {!error && <span className="hidden sm:inline">, {beat.bpm} BPM</span>}
          </span>
        </div>
        {/* En celular el volumen se controla con los botones del teléfono */}
        <label className="ml-4 hidden items-center gap-2 lg:flex">
          <IconoVolumen />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volumen}
            onChange={(e) => props.alCambiarVolumen(Number(e.target.value))}
            aria-label="Volumen"
            className="w-24 accent-tinta"
          />
        </label>
      </section>

      <button
        onClick={props.alTocarCarrito}
        aria-expanded={props.carritoAbierto}
        aria-label={`Carrito, ${cantidad} en total`}
        className={`transporte-carrito px-4 py-2.5 font-semibold hover:bg-tinta hover:text-white ${
          cantidad > 0 ? "bg-naranja" : "bg-panel-claro"
        }`}
      >
        Carrito ({cantidad})
      </button>
    </header>
  );
}
