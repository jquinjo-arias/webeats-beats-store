import Columnas from "@/components/panel/Columnas";
import Pestanas from "@/components/panel/Pestanas";
import { exigirSesion } from "@/lib/cuentas";
import { leerEstadisticas, PERIODOS } from "@/lib/estadisticas";

export default async function PaginaEstadisticas({ searchParams }: PageProps<"/panel/estadisticas">) {
  await exigirSesion();
  const pedido = Number((await searchParams).dias);
  const dias = PERIODOS.includes(pedido) ? pedido : 30;
  const { puntos, beats, pedidos, correos, semanal } = await leerEstadisticas(dias);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">Estadísticas</h1>
        <Pestanas
          etiqueta="Periodo"
          opciones={PERIODOS.map((n) => ({ ruta: `/panel/estadisticas?dias=${n}`, texto: `${n} días`, aqui: n === dias }))}
        />
      </div>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Columnas titulo="Ventas en pesos" datos={puntos.map(({ dia, dinero }) => ({ dia, valor: dinero }))} dinero semanal={semanal} />
        <Columnas titulo="Escuchas" datos={puntos.map(({ dia, escuchas }) => ({ dia, valor: escuchas }))} semanal={semanal} />
      </div>
      <p className="mt-4 text-hueso-suave">
        {pedidos === 1 ? "1 pedido pagado" : `${pedidos} pedidos pagados`} y {correos === 1 ? "1 correo nuevo" : `${correos} correos nuevos`}. Una escucha cuenta desde los 10 segundos.
      </p>
      <h2 className="mb-2 mt-9 text-xl font-bold">Por beat</h2>
      {beats.length === 0 ? (
        <p className="text-hueso-suave">Todavía no hay escuchas ni ventas en estos días.</p>
      ) : (
        <table className="w-full tabular-nums">
          <thead className="text-left text-[0.9375rem] text-hueso-suave">
            <tr>
              <th className="py-2 font-medium">Beat</th>
              <th className="py-2 pl-3 text-right font-medium">Escuchas</th>
              <th className="py-2 pl-3 text-right font-medium">Licencias vendidas</th>
            </tr>
          </thead>
          <tbody>
            {beats.map(({ id, nombre, escuchas, ventas }) => (
              <tr key={id}>
                <td className="py-2 font-bold">{nombre}</td>
                <td className="py-2 pl-3 text-right">{escuchas.toLocaleString("es-CO")}</td>
                <td className="py-2 pl-3 text-right">{ventas.toLocaleString("es-CO")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
