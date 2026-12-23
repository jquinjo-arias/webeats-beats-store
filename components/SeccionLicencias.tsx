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
    <section id="licencias" className="mx-auto max-w-5xl scroll-mt-20 px-5 pb-16 sm:px-8">
      <h2 className="text-2xl font-bold">Licencias</h2>
      <p className="mb-3 mt-1 text-hueso-suave">El precio exacto depende del beat.</p>
      <dl>
        {licencias.map((licencia) => (
          <div key={licencia.tipo} className="grid grid-cols-[1fr_auto] items-center gap-x-4 border-b border-white/10 py-3 sm:grid-cols-[10rem_1fr_auto]">
            <dt className="font-bold">{licencia.tipo}</dt>
            <dd className="row-start-2 leading-tight text-hueso-suave sm:row-start-1 sm:col-start-2">{licencia.detalle}</dd>
            <dd className="row-span-2 row-start-1 tabular-nums sm:row-span-1">Desde {formatoPrecio(licencia.desde)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
