// Ondas de sonido detrás del título. Solo se mueven mientras suena música.
const ANCHO = 1200;
const LINEAS = 16;

// Cada línea es una suma de dos ondas que se repiten cada ANCHO, así al
// moverse una vuelta completa la animación empieza de nuevo sin saltos.
function trazo(linea: number) {
  const puntos: string[] = [];
  for (let x = 0; x <= ANCHO * 2; x += 20) {
    const angulo = (x / ANCHO) * Math.PI * 2;
    const y =
      205 +
      linea * 13 +
      Math.sin(angulo + linea * 0.13) * (95 - linea * 3) +
      Math.sin(angulo * 2 - linea * 0.21) * 38;
    puntos.push(`${x} ${y.toFixed(1)}`);
  }
  return `M${puntos.join("L")}`;
}

const trazos = Array.from({ length: LINEAS }, (_, linea) => trazo(linea));

export default function FondoOndas({ enMovimiento }: { enMovimiento: boolean }) {
  return (
    <div aria-hidden="true" className="fondo-ondas pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <svg
        viewBox={`0 0 ${ANCHO * 2} 600`}
        preserveAspectRatio="none"
        fill="none"
        className="ondas h-full w-[200%] min-w-[1800px] max-w-none stroke-acento"
        style={{ animationPlayState: enMovimiento ? "running" : "paused" }}
      >
        {trazos.map((d, linea) => (
          <path
            key={linea}
            d={d}
            vectorEffect="non-scaling-stroke"
            strokeWidth="1.25"
            opacity={0.12 + (linea / LINEAS) * 0.4}
          />
        ))}
      </svg>
    </div>
  );
}
