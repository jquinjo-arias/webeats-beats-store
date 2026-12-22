import { useEffect, useRef, type RefObject } from "react";
import type { Beat } from "@/lib/beats";
import { analizarRitmo, fuerzaEn, type Ritmo } from "@/lib/ritmo";
import Portada, { coloresPortada } from "./Portada";

type Props = {
  beat: Beat;
  audioRef: RefObject<HTMLAudioElement | null>;
  sonando: boolean;
};

// La portada grande, con una luz detrás que respira con el bajo.
export default function PortadaViva({ beat, audioRef, sonando }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const golpeRef = useRef(0);

  useEffect(() => {
    const caja = ref.current;
    const audio = audioRef.current;
    if (!caja || !audio) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ritmo: Ritmo | null = null;
    let vigente = true;
    let cuadro = 0;
    if (sonando) {
      analizarRitmo(beat.audio).then((resultado) => {
        if (vigente) ritmo = resultado;
      });
    }

    function animar() {
      const meta = sonando && ritmo ? fuerzaEn(ritmo, audio!.currentTime) : 0;
      golpeRef.current += (meta - golpeRef.current) * 0.3;
      if (!sonando && golpeRef.current < 0.005) golpeRef.current = 0;
      // El CSS usa --golpe (de 0 a 1) para la luz y el tamaño de la portada.
      caja!.style.setProperty("--golpe", golpeRef.current.toFixed(3));
      if (sonando || golpeRef.current > 0) cuadro = requestAnimationFrame(animar);
    }
    cuadro = requestAnimationFrame(animar);

    return () => {
      vigente = false;
      cancelAnimationFrame(cuadro);
    };
  }, [audioRef, beat.audio, sonando]);

  const [principal, secundario] = coloresPortada[beat.portada];
  return (
    <div
      ref={ref}
      className="portada-viva relative"
      style={{ "--luz-1": principal, "--luz-2": secundario } as React.CSSProperties}
    >
      <div aria-hidden="true" className="luz pointer-events-none absolute -inset-[75%] -z-10" />
      <Portada tipo={beat.portada} className="portada w-full rounded-xl" />
    </div>
  );
}
