import { useEffect, useRef, type RefObject } from "react";
import type { Beat } from "@/lib/beats";
import { ondaDe } from "@/lib/ondas";
import { formatoTiempo } from "@/lib/tienda";

type Props = {
  beat: Beat;
  etiqueta?: string;
  puesto?: boolean; // es el beat cargado en el reproductor
  sonando: boolean;
  className?: string;
  tiempo: number;
  audioRef: RefObject<HTMLAudioElement | null>;
  alIrA: (segundos: number) => void;
};

const BARRAS = 90;

// La onda del beat: lo que ya sonó va en color. Se toca para adelantar.
export default function OndaReproductor(props: Props) {
  const { beat, sonando, tiempo, audioRef, alIrA, puesto = true, etiqueta = "Avance", className = "h-9" } = props;
  const ref = useRef<HTMLDivElement>(null);
  const { duracion, picos } = ondaDe(beat.audio);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const pintar = () => {
      const segundo = puesto ? audio.currentTime : 0;
      ref.current?.style.setProperty("--avance", `${(segundo / duracion) * 100}%`);
    };
    pintar();
    if (!sonando) return;
    // Mientras suena se pinta en cada cuadro, para que avance sin saltos.
    let cuadro = requestAnimationFrame(function animar() {
      pintar();
      cuadro = requestAnimationFrame(animar);
    });
    return () => cancelAnimationFrame(cuadro);
  }, [audioRef, duracion, puesto, sonando, tiempo]);

  const grupo = picos.length / BARRAS;
  const barras = Array.from({ length: BARRAS }, (_, i) => Math.max(6, ...picos.slice(i * grupo, (i + 1) * grupo)));
  const dibujo = barras.map((alto, i) => `M${i * 4 + 1.5} ${50 - alto / 2}v${alto}`).join("");

  return (
    <div ref={ref} className={`onda relative min-w-0 flex-1 ${className}`}>
      {["text-white/30", "onda-sonada text-acento"].map((clase) => (
        <svg
          key={clase}
          viewBox={`0 0 ${BARRAS * 4 - 1} 100`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full ${clase}`}
        >
          <path d={dibujo} stroke="currentColor" strokeWidth="3" />
        </svg>
      ))}
      <input
        type="range"
        min={0}
        max={duracion}
        step={0.1}
        value={Math.min(tiempo, duracion)}
        onChange={(e) => alIrA(Number(e.target.value))}
        aria-label={etiqueta}
        aria-valuetext={`${formatoTiempo(tiempo)} de ${formatoTiempo(Math.round(duracion))}`}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}
