import { useEffect, useRef, type RefObject } from "react";
import { analizarRitmo, fuerzaEn, type Ritmo } from "@/lib/ritmo";

type Props = {
  audioRef: RefObject<HTMLAudioElement | null>;
  url: string | null; // audio del beat que está puesto
  sonando: boolean;
};

const LINEAS = 16;
const VELOCIDAD = 1300; // píxeles por segundo que viaja cada golpe

// energia va de 0 (ondas quietas) a 1 (siguiendo la música).
function dibujar(lienzo: HTMLCanvasElement, ritmo: Ritmo | null, segundo: number, energia: number) {
  const ctx = lienzo.getContext("2d");
  if (!ctx) return;
  const ancho = lienzo.clientWidth;
  const alto = lienzo.clientHeight;
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  if (lienzo.width !== Math.round(ancho * escala) || lienzo.height !== Math.round(alto * escala)) {
    lienzo.width = Math.round(ancho * escala);
    lienzo.height = Math.round(alto * escala);
  }
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  ctx.clearRect(0, 0, ancho, alto);
  ctx.strokeStyle = getComputedStyle(lienzo).color;
  ctx.lineWidth = 1.25;

  // Los golpes salen desde el centro de la portada.
  const origen = ancho >= 768 ? (ancho + Math.min(ancho, 1152)) / 2 - 232 : ancho / 2;
  const largoOnda = Math.max(ancho, 900);
  const golpe = ritmo ? fuerzaEn(ritmo.graves, segundo) * energia : 0;

  for (let linea = 0; linea < LINEAS; linea++) {
    const cercania = linea / (LINEAS - 1); // 0 = línea de arriba, 1 = la de abajo
    ctx.globalAlpha = Math.min(1, (0.12 + cercania * 0.38) * (1 + golpe * 0.9));
    ctx.beginPath();
    for (let x = 0; x <= ancho + 6; x += 6) {
      const angulo = (x / largoOnda) * Math.PI * 2;
      let y =
        205 +
        linea * 13 +
        Math.sin(angulo + linea * 0.13) * (95 - linea * 3) +
        Math.sin(angulo * 2 - linea * 0.21) * 38;
      if (ritmo && energia > 0) {
        // Más lejos de la portada, el golpe llega más tarde y más débil.
        const distancia = Math.abs(x - origen);
        const momento = segundo - distancia / VELOCIDAD;
        const alcance = energia * (0.3 + 0.7 * Math.exp(-distancia / 550));
        y -= fuerzaEn(ritmo.graves, momento) * alcance * (30 + cercania * 38);
        y += fuerzaEn(ritmo.agudos, momento) * alcance * Math.sin(x * 0.16 + linea * 1.7) * 6;
      }
      ctx.lineTo(x, (y * alto) / 600);
    }
    ctx.stroke();
  }
}

export default function FondoOndas({ audioRef, url, sonando }: Props) {
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const ritmoRef = useRef<Ritmo | null>(null);
  const energiaRef = useRef(0);

  // Dibujo en reposo, y de nuevo cada vez que cambia el tamaño de la página.
  useEffect(() => {
    const lienzo = lienzoRef.current;
    if (!lienzo) return;
    const observador = new ResizeObserver(() =>
      dibujar(lienzo, ritmoRef.current, audioRef.current?.currentTime ?? 0, energiaRef.current),
    );
    observador.observe(lienzo);
    return () => observador.disconnect();
  }, [audioRef]);

  useEffect(() => {
    const lienzo = lienzoRef.current;
    const audio = audioRef.current;
    if (!lienzo || !audio || !url) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let vigente = true;
    let cuadro = 0;
    if (sonando) {
      ritmoRef.current = null;
      analizarRitmo(url).then((ritmo) => {
        if (vigente) ritmoRef.current = ritmo;
      });
    }

    function animar() {
      // Entra y sale con suavidad en vez de cortar de golpe.
      const meta = sonando && ritmoRef.current ? 1 : 0;
      energiaRef.current += (meta - energiaRef.current) * 0.12;
      if (!sonando && energiaRef.current < 0.005) energiaRef.current = 0;
      dibujar(lienzo!, ritmoRef.current, audio!.currentTime, energiaRef.current);
      if (sonando || energiaRef.current > 0) cuadro = requestAnimationFrame(animar);
    }
    cuadro = requestAnimationFrame(animar);

    return () => {
      vigente = false;
      cancelAnimationFrame(cuadro);
    };
  }, [audioRef, url, sonando]);

  return (
    <div aria-hidden="true" className="fondo-ondas pointer-events-none absolute inset-0 -z-10">
      <canvas ref={lienzoRef} className="h-full w-full text-acento" />
    </div>
  );
}
