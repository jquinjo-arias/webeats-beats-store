import { beats } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";

// Las columnas salen del primer beat: MP3, WAV y Exclusiva.
const tipos = beats[0].licencias;

export default function SeccionLicencias() {
  return (
    <section id="licencias" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-16 sm:px-8">
      <h2 className="mb-4 text-2xl font-bold">Licencias</h2>
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">Precio de cada beat según su licencia</caption>
        <thead>
          <tr className="border-b border-white/25 align-bottom">
            <th scope="col" className="w-[28%] pb-3 pr-2 md:w-[34%]">
              <span className="sr-only">Beat</span>
            </th>
            {tipos.map((licencia) => (
              <th key={licencia.tipo} scope="col" className="pb-3 pr-2 align-top font-medium">
                <span className="block text-[0.9375rem] font-bold md:text-xl">{licencia.tipo}</span>
                <span className="block text-sm leading-tight text-hueso-suave md:text-base">{licencia.detalle}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {beats.map((beat) => (
            <tr key={beat.nombre} className="border-b border-white/10">
              <th scope="row" className="py-3 pr-2 font-bold leading-tight">
                {beat.nombre}
              </th>
              {tipos.map(({ tipo }) => {
                const licencia = beat.licencias.find((l) => l.tipo === tipo);
                return (
                  <td key={tipo} className="py-3 pr-2 tabular-nums">
                    {licencia ? formatoPrecio(licencia.precio) : "No disponible"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
