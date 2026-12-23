import { precioDesde, type Beat } from "@/lib/beats";
import { formatoPrecio, formatoTiempo } from "@/lib/tienda";
import { IconoAnterior, IconoPausa, IconoPlay, IconoSiguiente, IconoVolumen } from "./Iconos";
import Portada from "./Portada";

type Props = {
  beat: Beat;
  sonando: boolean;
  tiempo: number;
  duracion: number;
  volumen: number;
  error: string | null;
  alAlternar: () => void;
  alSaltar: (paso: 1 | -1) => void;
  alIrA: (segundos: number) => void;
  alCambiarVolumen: (volumen: number) => void;
  alVerPrecios: () => void;
};

export default function BarraReproduccion(props: Props) {
  const { beat, sonando, tiempo, duracion, volumen, error } = props;
  return (
    <section
      aria-label="Reproductor"
      className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-noche bg-mango text-noche pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3"
    >
      <div className="grid px-4 sm:px-8 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 md:grid-cols-[1fr_1.6fr_1fr]">
        <div className="flex min-w-0 items-center gap-3">
          <Portada tipo={beat.portada} className="w-12" />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold leading-tight">{beat.nombre}</p>
            <p role="status" className={`text-base leading-tight ${error ? "font-bold" : "truncate"}`}>
              {error ?? `${beat.genero}, ${beat.bpm} BPM`}
            </p>
          </div>
        </div>

        <div className="contents md:flex md:flex-col md:gap-1">
          <div className="flex items-center justify-center gap-2">
            <button onClick={() => props.alSaltar(-1)} aria-label="Beat anterior" className="p-2 hover:bg-noche hover:text-mango">
              <IconoAnterior />
            </button>
            <button
              onClick={props.alAlternar}
              aria-label={sonando ? "Pausar" : "Reproducir"}
              className="flex h-11 w-11 items-center justify-center bg-noche text-mango hover:bg-hueso hover:text-noche"
            >
              {sonando ? <IconoPausa /> : <IconoPlay />}
            </button>
            <button onClick={() => props.alSaltar(1)} aria-label="Beat siguiente" className="p-2 hover:bg-noche hover:text-mango">
              <IconoSiguiente />
            </button>
          </div>
          <div className="col-span-2 flex items-center gap-3 text-base tabular-nums">
            <span>{formatoTiempo(tiempo)}</span>
            <input
              type="range"
              min={0}
              max={duracion || 1}
              step={0.1}
              value={Math.min(tiempo, duracion || 1)}
              disabled={!duracion}
              onChange={(e) => props.alIrA(Number(e.target.value))}
              aria-label="Avance"
              aria-valuetext={`${formatoTiempo(tiempo)} de ${formatoTiempo(Math.round(duracion))}`}
              className="min-w-0 flex-1 accent-noche"
            />
            <span>{formatoTiempo(Math.round(duracion))}</span>
          </div>
        </div>

        {/* En celular el volumen se controla con los botones del teléfono */}
        <div className="hidden items-center justify-end gap-3 md:flex">
          <IconoVolumen className="h-5 w-5 shrink-0" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volumen}
            onChange={(e) => props.alCambiarVolumen(Number(e.target.value))}
            aria-label="Volumen"
            className="w-20 accent-noche"
          />
          <button
            onClick={props.alVerPrecios}
            className="shrink-0 bg-noche px-4 py-2 text-lg font-bold text-hueso hover:bg-hueso hover:text-noche"
          >
            Desde {formatoPrecio(precioDesde(beat))}
          </button>
        </div>
      </div>
    </section>
  );
}
