import { beats } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";

// Junta las licencias de todos los beats y deja el precio más bajo de cada tipo.
const todas = beats.flatMap((beat) => beat.licencias);
const resumen = [...new Set(todas.map((l) => l.tipo))].map((tipo) => {
  const iguales = todas.filter((l) => l.tipo === tipo);
  return {
    tipo,
    detalle: iguales[0].detalle,
    desde: Math.min(...iguales.map((l) => l.precio)),
  };
});

export default function SeccionLicencias() {
  return (
    <section id="licencias" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-16 sm:px-10">
      <h2 className="font-display text-3xl uppercase">Licencias</h2>
      <p className="mb-8 mt-2 text-hueso-suave">Elige según hasta dónde quieras llevar tu canción.</p>
      <div className="grid divide-y divide-white/10 rounded-xl border border-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
        {resumen.map((licencia) => (
          <div key={licencia.tipo} className="p-6 md:p-8">
            <h3 className="text-lg font-bold">{licencia.tipo}</h3>
            <p className="mt-1 text-hueso-suave">{licencia.detalle}</p>
            <p className="mt-6 text-sm text-hueso-suave">Desde</p>
            <p className="text-3xl font-bold tabular-nums">{formatoPrecio(licencia.desde)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
