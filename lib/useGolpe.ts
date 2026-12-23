import { useEffect, useRef, type RefObject } from "react";
import { analizarRitmo, fuerzaEn, type Ritmo } from "./ritmo";

// Mide el bajo de lo que suena y lo guarda en --golpe (de 0 a 1) dentro del
// elemento que reciba la referencia. El CSS usa ese número para moverse.
export function useGolpe(audioRef: RefObject<HTMLAudioElement | null>, url: string, sonando: boolean) {
  const ref = useRef<HTMLElement>(null);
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
      analizarRitmo(url).then((resultado) => {
        if (vigente) ritmo = resultado;
      });
    }

    function animar() {
      const meta = sonando && ritmo ? fuerzaEn(ritmo, audio!.currentTime) : 0;
      golpeRef.current += (meta - golpeRef.current) * 0.3;
      if (!sonando && golpeRef.current < 0.005) golpeRef.current = 0;
      caja!.style.setProperty("--golpe", golpeRef.current.toFixed(3));
      if (sonando || golpeRef.current > 0) cuadro = requestAnimationFrame(animar);
    }
    cuadro = requestAnimationFrame(animar);

    return () => {
      vigente = false;
      cancelAnimationFrame(cuadro);
    };
  }, [audioRef, url, sonando]);

  return ref;
}
