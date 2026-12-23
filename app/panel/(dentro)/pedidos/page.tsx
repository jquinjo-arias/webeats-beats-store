import Link from "next/link";
import Pestanas from "@/components/panel/Pestanas";
import { exigirSesion } from "@/lib/cuentas";
import { listarPedidos, POR_PAGINA } from "@/lib/pedidos";
import { formatoFecha, formatoPrecio } from "@/lib/tienda";

const ESTADOS = [
  ["pendiente", "Pendientes"],
  ["pagado", "Pagados"],
  ["anulado", "Anulados"],
  ["todos", "Todos"],
];

export default async function PaginaPedidos({ searchParams }: PageProps<"/panel/pedidos">) {
  await exigirSesion();
  const buscado = await searchParams;
  const estado = ESTADOS.find(([clave]) => clave === buscado.estado)?.[0] ?? "pendiente";
  const pagina = Math.min(Math.max(Math.trunc(Number(buscado.pagina)) || 1, 1), 100_000);
  const encontrados = await listarPedidos(estado === "todos" ? "" : estado, (pagina - 1) * POR_PAGINA);
  const pedidos = encontrados.slice(0, POR_PAGINA); // uno de más dice si hay otra página
  const ir = (n: number) => `/panel/pedidos?estado=${estado}&pagina=${n}`;
  return (
    <>
      <h1 className="mb-5 font-display text-3xl">Pedidos</h1>
      <Pestanas
        etiqueta="Estado de los pedidos"
        opciones={ESTADOS.map(([clave, texto]) => ({ ruta: `/panel/pedidos?estado=${clave}`, texto, aqui: clave === estado }))}
      />
      {pedidos.length === 0 ? (
        <p className="mt-8 text-lg text-hueso-suave">
          {estado === "pendiente" ? "No hay pedidos por cobrar." : "No hay pedidos aquí."}
        </p>
      ) : (
        <ul className="mt-4">
          {pedidos.map((pedido) => (
            <li key={pedido.numero} className="relative -mx-2.5 flex items-center gap-4 rounded-xl p-2.5 hover:bg-tarjeta/70">
              <div className="min-w-0 flex-1">
                <h2 className="font-bold leading-tight">
                  {/* El enlace cubre toda la fila. */}
                  <Link href={`/panel/pedidos/${pedido.numero}`} className="after:absolute after:inset-0">
                    {pedido.numero}, {pedido.nombre}
                  </Link>
                </h2>
                <p className="truncate text-[0.9375rem] text-hueso-suave">{pedido.beats}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-bold tabular-nums">{formatoPrecio(pedido.total)}</p>
                <p className="text-[0.9375rem] text-hueso-suave">{estado === "todos" ? pedido.estado : formatoFecha(pedido.creado)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex gap-2">
        {pagina > 1 && <Link href={ir(pagina - 1)} className="boton boton-suave">Más nuevos</Link>}
        {encontrados.length > POR_PAGINA && <Link href={ir(pagina + 1)} className="boton boton-suave">Más viejos</Link>}
      </div>
    </>
  );
}
