import { beats } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";

// Los tipos salen del primer beat: MP3, WAV y Exclusiva.
const licencias = beats[0].licencias.map(({ tipo, detalle }) => ({
  tipo,
  detalle,
  // El precio más bajo de ese tipo entre todos los beats.
  desde: Math.min(...beats.flatMap((beat) => beat.licencias.filter((l) => l.tipo === tipo).map((l) => l.precio))),
}));

// Los colores de las portadas, uno por licencia.
const colores = ["bg-hibisco text-noche", "bg-mango text-noche", "bg-selva text-hueso"];

export default function SeccionLicencias() {
  return (
    <section id="licencias" className="pb-12 xl:pb-6 xl:sticky xl:top-24">
      <h2 className="font-display text-2xl sm:text-[1.75rem]">Licencias</h2>
      <div className="mt-5 grid xl:mt-3 sm:grid-cols-3 xl:grid-cols-1">
        {licencias.map((licencia, i) => (
          <div
            key={licencia.tipo}
            className={`flex flex-wrap items-end justify-between gap-x-3 gap-y-2 p-5 sm:block sm:p-6 xl:flex xl:px-5 xl:py-4 ${colores[i % colores.length]}`}
          >
            <div>
              <h3 className="font-display text-2xl leading-tight md:text-[1.75rem] xl:text-2xl">{licencia.tipo}</h3>
              <p className="mt-1">{licencia.detalle}</p>
            </div>
            <p className="shrink-0 font-bold sm:mt-10 sm:text-xl xl:mt-0 xl:text-lg">{formatoPrecio(licencia.desde)}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-hueso-suave xl:mt-3">El precio más bajo de cada una, en pesos colombianos.</p>
    </section>
  );
}
