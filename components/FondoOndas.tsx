import { useEffect, useRef, type RefObject } from "react";
import { analizarRitmo, fuerzaEn, type Ritmo } from "@/lib/ritmo";

type Props = {
  audioRef: RefObject<HTMLAudioElement | null>;
  url: string | null; // audio del beat que está puesto
  sonando: boolean;
};

const LINEAS = 16;
const VELOCIDAD = 1300; // píxeles por segundo que viaja cada golpe
const SEPARACION = 17; // cuánto se abren las líneas entre sí con el bajo
const VIBRACION = 5; // cuánto tiemblan las líneas con los platillos
const AVANCE = 0.5; // qué tan rápido cambia la forma de las ondas

type Estado = {
  ritmo: Ritmo | null;
  segundo: number;
  energia: number; // 0 = quietas, 1 = siguiendo la música
  fase: number; // cuánto ha cambiado la forma desde que cargó la página
};

// Frena las líneas cerca de los bordes para que no tapen el texto de abajo.
function contener(y: number) {
  if (y > 420) return 420 + 70 * Math.tanh((y - 420) / 70);
  if (y < 110) return 110 - 95 * Math.tanh((110 - y) / 95);
  return y;
}

function dibujar(lienzo: HTMLCanvasElement, { ritmo, segundo, energia, fase }: Estado) {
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

  const platillos = ritmo ? fuerzaEn(ritmo.agudos, segundo) : 0;

  for (let linea = 0; linea < LINEAS; linea++) {
    const cercania = linea / (LINEAS - 1); // 0 = línea de arriba, 1 = la de abajo
    ctx.globalAlpha = Math.min(1, (0.2 + cercania * 0.32) * (1 + energia * 0.3 + golpe * 0.9));
    // Las líneas vecinas tiemblan en sentidos opuestos para que se note más.
    const sentido = linea % 2 ? 1 : -1;
    const temblor = platillos * VIBRACION * sentido * Math.sin(segundo * Math.PI * 2 * 13);
    ctx.beginPath();
    for (let x = 0; x <= ancho + 6; x += 6) {
      const angulo = (x / largoOnda) * Math.PI * 2;
      // Tres ondas que avanzan a distinto ritmo: al sumarse, la forma nunca se repite igual.
      let y =
        205 +
        linea * 13 +
        Math.sin(angulo + fase * 0.9 + linea * (0.13 + 0.07 * Math.sin(fase * 0.37))) * (92 - linea * 3) +
        Math.sin(angulo * 2 - fase * 1.4 - linea * 0.21) * 36 +
        Math.sin(angulo * 3 + fase * 0.6 + linea * 0.1) * 22 * Math.sin(fase * 0.45);
      if (ritmo && energia > 0) {
        // Más lejos de la portada, el golpe llega más tarde y más débil.
        const distancia = Math.abs(x - origen);
        // Cada línea responde un poquito después que la de abajo, como una ola.
        const momento = segundo - distancia / VELOCIDAD - (LINEAS - 1 - linea) * 0.007;
        const alcance = energia * (0.3 + 0.7 * Math.exp(-distancia / 550));
        const bajo = fuerzaEn(ritmo.graves, momento) * alcance;
        y += bajo * ((linea - 11) * SEPARACION - 14);
        // Los platillos hacen temblar la línea completa, como una cuerda de guitarra.
        y += temblor * alcance * Math.sin(angulo * 1.5 + linea * 0.4);
      }
      ctx.lineTo(x, (contener(y) * alto) / 600);
    }
    ctx.stroke();
  }
}

export default function FondoOndas({ audioRef, url, sonando }: Props) {
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const ritmoRef = useRef<Ritmo | null>(null);
  const energiaRef = useRef(0);
  const faseRef = useRef(0);

  // Dibujo en reposo, y de nuevo cada vez que cambia el tamaño de la página.
  useEffect(() => {
    const lienzo = lienzoRef.current;
    if (!lienzo) return;
    const observador = new ResizeObserver(() =>
      dibujar(lienzo, {
        ritmo: ritmoRef.current,
        segundo: audioRef.current?.currentTime ?? 0,
        energia: energiaRef.current,
        fase: faseRef.current,
      }),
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

    let anterior = performance.now();
    function animar(ahora: number) {
      const transcurrido = Math.min(0.1, Math.max(0, (ahora - anterior) / 1000));
      anterior = ahora;
      // Entra y sale con suavidad en vez de cortar de golpe.
      const meta = sonando && ritmoRef.current ? 1 : 0;
      energiaRef.current += (meta - energiaRef.current) * 0.12;
      if (!sonando && energiaRef.current < 0.005) energiaRef.current = 0;
      const ritmo = ritmoRef.current;
      const segundo = audio!.currentTime;
      const golpe = ritmo ? fuerzaEn(ritmo.graves, segundo) : 0;
      // Avanza siempre un poco, y se acelera con cada golpe del bajo.
      faseRef.current += transcurrido * AVANCE * energiaRef.current * (0.6 + golpe * 1.6);
      dibujar(lienzo!, { ritmo, segundo, energia: energiaRef.current, fase: faseRef.current });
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
