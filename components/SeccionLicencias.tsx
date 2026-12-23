import { beats } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";

// Los tipos salen del primer beat: MP3, WAV y Exclusiva.
const licencias = beats[0].licencias.map(({ tipo, detalle }) => ({
  tipo,
  detalle,
  // El precio más bajo de ese tipo entre todos los beats.
  desde: Math.min(...beats.flatMap((beat) => beat.licencias.filter((l) => l.tipo === tipo).map((l) => l.precio))),
}));

export default function SeccionLicencias() {
  return (
    <section id="licencias" className="scroll-mt-16 bg-hueso text-noche">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <h2 className="font-display text-3xl sm:text-4xl">Licencias</h2>
        <p className="mt-1">El precio exacto depende del beat.</p>
        <dl className="mt-7 grid gap-6 sm:grid-cols-3 sm:gap-8">
          {licencias.map((licencia) => (
            <div key={licencia.tipo} className="grid grid-cols-[1fr_auto] items-center gap-x-4 sm:block">
              <dt className="text-xl font-bold leading-tight">{licencia.tipo}</dt>
              <dd className="row-start-2">{licencia.detalle}</dd>
              <dd className="row-span-2 row-start-1 font-bold tabular-nums sm:mt-3 sm:text-xl">
                Desde {formatoPrecio(licencia.desde)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
