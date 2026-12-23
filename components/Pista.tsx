import { useEffect, useRef, type RefObject } from "react";
import { precioDesde, type Beat } from "@/lib/beats";
import { nivelEn, ondaDe } from "@/lib/ondas";
import { formatoPrecio, formatoTiempo } from "@/lib/tienda";
import { IconoPausa, IconoPlay } from "./Iconos";

type Props = {
  beat: Beat;
  color: string;
  largoTotal: number; // segundos que mide la regla
  puesta: boolean; // es el beat cargado en el reproductor
  sonando: boolean;
  elegida: boolean; // sus licencias son las que se ven abajo
  tiempo: number;
  audioRef: RefObject<HTMLAudioElement | null>;
  alAlternar: () => void;
  alMover: (segundos: number) => void;
  alVerPrecios: () => void;
};

// Un beat, dibujado como una pista de un programa de producción.
export default function Pista(props: Props) {
  const { beat, color, largoTotal, puesta, sonando, elegida, tiempo, audioRef } = props;
  const cursorRef = useRef<HTMLInputElement>(null);
  const medidorRef = useRef<HTMLSpanElement>(null);
  const onda = ondaDe(beat.audio);

  // Mientras suena, movemos el cursor y el medidor en cada cuadro de la
  // pantalla. React solo se entera unas 4 veces por segundo y se vería a saltos.
  useEffect(() => {
    const audio = audioRef.current;
    if (!sonando || !audio) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const medidor = medidorRef.current;
    let nivel = 0;
    let cuadro = 0;
    function animar() {
      const segundo = audio!.currentTime;
      if (cursorRef.current) cursorRef.current.value = String(segundo);
      // El medidor sube de golpe y baja poco a poco, como los de verdad.
      nivel = Math.max(nivelEn(ondaDe(beat.audio), segundo), nivel * 0.92);
      if (!quieto) medidor?.style.setProperty("--nivel", nivel.toFixed(3));
      cuadro = requestAnimationFrame(animar);
    }
    cuadro = requestAnimationFrame(animar);
    return () => {
      cancelAnimationFrame(cuadro);
      medidor?.style.setProperty("--nivel", "0");
    };
  }, [audioRef, beat.audio, sonando]);

  // En pausa, el cursor se queda donde diga el reproductor.
  useEffect(() => {
    if (!sonando && cursorRef.current) cursorRef.current.value = String(puesta ? tiempo : 0);
  }, [sonando, puesta, tiempo]);

  const ancho = onda.picos.length;
  const arriba = onda.picos.map((pico, i) => `${i},${50 - pico * 0.46}`).join(" ");
  const abajo = onda.picos.map((pico, i) => `${i},${50 + pico * 0.46}`).reverse().join(" ");

  return (
    <li className="pista" style={{ "--color-pista": color } as React.CSSProperties}>
      <div className={`relative flex items-center gap-3 py-3 pl-4 pr-5 ${elegida ? "bg-panel-claro" : "bg-panel"}`}>
        <button
          onClick={props.alAlternar}
          aria-label={`${sonando ? "Pausar" : "Reproducir"} ${beat.nombre}`}
          className={`flex h-12 w-12 shrink-0 items-center justify-center hover:bg-tinta hover:text-white ${
            sonando ? "bg-(--color-pista)" : elegida ? "bg-panel" : "bg-panel-claro"
          }`}
        >
          {sonando ? <IconoPausa /> : <IconoPlay />}
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold leading-tight">{beat.nombre}</h2>
          <p className="leading-tight">
            {beat.genero}, {beat.bpm} BPM
          </p>
        </div>
        <button
          onClick={props.alVerPrecios}
          aria-pressed={elegida}
          aria-label={`Ver precios de ${beat.nombre}, desde ${formatoPrecio(precioDesde(beat))}`}
          className={`px-3 py-2 font-semibold tabular-nums hover:bg-tinta hover:text-white ${
            elegida ? "bg-tinta text-white" : "bg-panel-claro"
          }`}
        >
          {formatoPrecio(precioDesde(beat))}
        </button>
        <span ref={medidorRef} aria-hidden="true" className="medidor" />
      </div>

      <div className="bg-panel-hondo">
        <div className="clip relative h-full" style={{ width: `${(onda.duracion / largoTotal) * 100}%` }}>
          <svg viewBox={`0 0 ${ancho} 100`} preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full fill-tinta">
            <polygon points={`${arriba} ${abajo}`} />
          </svg>
          <input
            ref={cursorRef}
            type="range"
            min={0}
            max={onda.duracion}
            step={0.05}
            defaultValue={0}
            onChange={(e) => props.alMover(Number(e.target.value))}
            aria-label={`Escuchar ${beat.nombre} desde otro punto`}
            aria-valuetext={`${formatoTiempo(puesta ? tiempo : 0)} de ${formatoTiempo(Math.round(onda.duracion))}`}
            className={`cursor ${puesta ? "cursor-visible" : ""}`}
          />
        </div>
      </div>
    </li>
  );
}
