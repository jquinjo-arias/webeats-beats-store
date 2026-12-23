import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CopiarEnlace from "@/components/CopiarEnlace";
import CuentasPedido from "@/components/CuentasPedido";
import EsperarPago from "@/components/EsperarPago";
import Portada from "@/components/Portada";
import { hayBase } from "@/lib/base";
import { leerAjustes } from "@/lib/catalogo";
import { archivosDe, leerPorCodigo, type Item, type Pedido } from "@/lib/pedidos";
import { enlaceWhatsApp, formatoPrecio, nombreTienda } from "@/lib/tienda";

export const dynamic = "force-dynamic";

// El enlace es la llave del pedido: que no salga en Google ni se pase a
// otras páginas.
export const metadata: Metadata = { title: `Tu pedido | ${nombreTienda}`, robots: { index: false }, referrer: "no-referrer" };

function mensaje({ numero, total, motivo }: Pedido, items: Item[]) {
  const lineas = items.map((item) => `- ${item.nombre}, licencia ${item.licencia}: ${formatoPrecio(item.precio)}`);
  return [`Hola, hice el pedido ${numero}:`, ...lineas, ...(motivo ? [motivo] : []), `Total: ${formatoPrecio(total)} COP`, "¿Cómo te pago?"].join("\n");
}

export default async function PaginaPedido({ params }: PageProps<"/pedido/[codigo]">) {
  const { codigo } = await params;
  const encontrado = hayBase ? await leerPorCodigo(codigo) : undefined;
  if (!encontrado) notFound();
  const { pedido, items } = encontrado;
  const { whatsapp } = await leerAjustes();
  const pagado = pedido.estado === "pagado";

  return (
    <main className="contenedor pb-16 pt-6 md:pt-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-3xl leading-tight sm:text-[2.6rem]">
          {pagado ? "Tus beats están listos" : `Pedido ${pedido.numero}`}
        </h1>
        {pagado && <p className="mt-3 text-lg text-hueso-suave">Gracias, {pedido.nombre}. Descarga todo y guarda este enlace por si lo necesitas otra vez.</p>}
        {pedido.estado === "anulado" && <p className="mt-3 text-lg">Este pedido se anuló. Si crees que es un error, escríbele al vendedor.</p>}
        {pedido.estado === "pendiente" && (
          <>
            <EsperarPago />
            <p className="mt-3 text-lg text-hueso-suave">
              Falta el pago. Envía el pedido por WhatsApp para acordarlo. Cuando el vendedor lo confirme, tus descargas aparecen aquí mismo.
            </p>
          </>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {!pagado && whatsapp && (
            <a href={enlaceWhatsApp(whatsapp, mensaje(pedido, items))} target="_blank" rel="noopener noreferrer" className="boton boton-acento px-5 py-3">
              Enviar por WhatsApp
            </a>
          )}
          <CopiarEnlace className="boton boton-suave px-5 py-3" />
        </div>

        <ul className="mt-8 space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-2xl bg-tarjeta p-4">
              <div className="flex items-center gap-4">
                <Portada tipo={item.portada} className="w-16 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-bold leading-tight">{item.nombre}</h2>
                  <p className="text-hueso-suave">Licencia {item.licencia}</p>
                </div>
                <span className="tabular-nums">{formatoPrecio(item.precio)}</span>
              </div>
              {pagado && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {archivosDe(item).map(({ tipo, ruta }) =>
                    ruta ? (
                      <a key={tipo} href={`/pedido/${codigo}/${item.id}/${tipo}`} aria-label={`Descargar ${tipo.toUpperCase()} de ${item.nombre}`} className="boton boton-acento">
                        Descargar {tipo.toUpperCase()}
                      </a>
                    ) : (
                      <p key={tipo} className="w-full text-hueso-suave">El {tipo.toUpperCase()} todavía no está listo. Escríbele al vendedor.</p>
                    ),
                  )}
                  <a href={`/pedido/${codigo}/${item.id}/contrato`} aria-label={`Contrato de ${item.nombre}`} className="boton boton-suave">
                    Contrato
                  </a>
                </div>
              )}
            </li>
          ))}
        </ul>
        <CuentasPedido {...pedido} className="mt-6 px-4" />
      </div>
    </main>
  );
}
