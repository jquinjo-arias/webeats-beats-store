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
      <h2 className="mb-8 font-display text-3xl uppercase">Licencias</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {resumen.map((licencia) => (
          <div key={licencia.tipo} className="rounded-xl bg-tarjeta p-6">
            <h3 className="font-display text-2xl uppercase">{licencia.tipo}</h3>
            <p className="mt-1 text-sm text-hueso-suave">{licencia.detalle}</p>
            <p className="mt-4 font-bold text-mango">Desde {formatoPrecio(licencia.desde)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
