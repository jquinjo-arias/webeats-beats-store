import { LICENCIAS, type Beat } from "@/lib/beats";
import { textoCombo } from "@/lib/descuentos";
import { formatoPrecio } from "@/lib/tienda";

// Lo que cambia entre una licencia y otra. En pantallas anchas los nombres van
// en la primera columna; en celular, al lado de cada dato.
const datos = ["Recibes", "Alcance", "El beat", "Desde"];

export default function SeccionLicencias({ beats, combo }: { beats: Beat[]; combo: number }) {
  // De cada licencia, el precio más bajo entre los beats que la ofrecen.
  const licencias = LICENCIAS.flatMap(({ tipo, detalle, archivos }) => {
    const precios = beats.flatMap((beat) => beat.licencias.filter((l) => l.tipo === tipo).map((l) => l.precio));
    if (precios.length === 0) return [];
    const seVende = tipo === "Exclusiva" ? "Se retira de la venta" : "Se sigue vendiendo";
    return [{ tipo, valores: [archivos, detalle, seVende, formatoPrecio(Math.min(...precios))] }];
  });
  if (licencias.length === 0) return null;

  return (
    <section id="licencias" className="contenedor pt-20 sm:pt-28">
      <h2 className="font-display text-3xl sm:text-[2.6rem]">Licencias</h2>
      <p className="mt-3 max-w-xl text-lg text-hueso-suave">
        Cada beat se vende con una licencia: qué archivos recibes y hasta dónde puedes llevar tu canción.
      </p>

      <div className="mt-8 grid gap-3 md:auto-cols-fr md:grid-flow-col md:grid-cols-[6rem] md:grid-rows-[3.5rem_repeat(4,auto)] md:gap-x-0 md:gap-y-5 md:overflow-hidden md:rounded-2xl md:bg-tarjeta md:p-6 lg:p-8 lg:grid-cols-[11rem]">
        <div aria-hidden="true" className="hidden text-hueso-suave md:row-span-5 md:grid md:grid-rows-subgrid">
          <span />
          {datos.map((dato) => (
            <span key={dato} className="self-center">{dato}</span>
          ))}
        </div>
        {licencias.map(({ tipo, valores }) => (
          <div key={tipo} className="rounded-2xl bg-tarjeta p-5 md:row-span-5 md:grid md:grid-rows-subgrid md:rounded-none md:bg-transparent md:p-0">
            <h3 className="font-display text-2xl lg:text-[1.9rem]">{tipo}</h3>
            <dl className="mt-3 space-y-1.5 md:contents md:space-y-0">
              {valores.map((valor, i) => (
                <div key={datos[i]} className="flex justify-between gap-4 md:block md:self-center">
                  <dt className="text-hueso-suave md:sr-only">{datos[i]}</dt>
                  <dd className={i === 3 ? "text-lg font-bold tabular-nums text-acento md:text-xl" : "text-right md:text-left"}>{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      {combo >= 2 && <p className="mt-5 text-lg font-bold text-acento">{textoCombo(combo)} en licencias MP3 y WAV.</p>}
    </section>
  );
}
