import { beats } from "@/lib/beats";
import { formatoPrecio } from "@/lib/tienda";

// Las columnas salen del primer beat: MP3, WAV y Exclusiva.
const tipos = beats[0].licencias;

export default function SeccionLicencias() {
  return (
    <section id="licencias" className="scroll-mt-16 bg-hueso text-noche">
      <div className="px-4 py-14 sm:px-8 md:py-20">
        <h2 className="mb-6 font-display text-6xl uppercase leading-none md:text-8xl">Licencias</h2>
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Precio de cada beat según su licencia</caption>
          <thead>
            <tr className="border-y-4 border-noche align-top">
              <th scope="col" className="w-[28%] py-3 pr-2 md:w-[34%]">
                <span className="sr-only">Beat</span>
              </th>
              {tipos.map((licencia) => (
                <th key={licencia.tipo} scope="col" className="py-3 pr-2 font-normal">
                  <span className="block font-display text-xl uppercase leading-tight md:text-4xl">{licencia.tipo}</span>
                  <span className="block text-sm leading-tight md:text-lg">{licencia.detalle}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {beats.map((beat) => (
              <tr key={beat.nombre} className="border-b-2 border-noche">
                <th scope="row" className="py-4 pr-2 text-base font-bold leading-tight md:text-2xl">
                  {beat.nombre}
                </th>
                {tipos.map(({ tipo }) => {
                  const licencia = beat.licencias.find((l) => l.tipo === tipo);
                  return (
                    <td key={tipo} className="py-4 pr-2 text-base tabular-nums md:text-2xl">
                      {licencia ? formatoPrecio(licencia.precio) : "No disponible"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
