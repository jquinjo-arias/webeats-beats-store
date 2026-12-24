import Link from "next/link";
import { notFound } from "next/navigation";
import { anularPedido, confirmarPago } from "@/app/panel/acciones";
import CopiarEnlace from "@/components/CopiarEnlace";
import CuentasPedido from "@/components/CuentasPedido";
import BotonConfirmar from "@/components/panel/BotonConfirmar";
import Portada from "@/components/Portada";
import { leerAjustes } from "@/lib/catalogo";
import { exigirSesion } from "@/lib/cuentas";
import { leerTodos } from "@/lib/panel";
import { archivosDe, leerPorNumero } from "@/lib/pedidos";
import { formatoFecha, formatoPrecio } from "@/lib/tienda";

export default async function PaginaPedidoPanel({ params }: PageProps<"/panel/pedidos/[numero]">) {
  await exigirSesion();
  const encontrado = await leerPorNumero(Number((await params).numero));
  if (!encontrado) notFound();
  const { pedido, items } = encontrado;
  const [beats, ajustes] = await Promise.all([leerTodos(), leerAjustes()]);
  const pendiente = pedido.estado === "pendiente";

  // Lo que conviene arreglar antes de entregar.
  const avisos = pedido.estado === "anulado" ? [] : items.flatMap((item) => {
    // Antes de pagar, los archivos son los que tenga el beat hoy.
    const beat = beats.find((otro) => otro.id === item.beat);
    const archivos = pendiente ? { archivo_mp3: beat?.archivo_mp3 ?? null, archivo_wav: beat?.archivo_wav ?? null } : item;
    const faltan = archivosDe({ licencia: item.licencia, ...archivos }).filter(({ ruta }) => !ruta).map(({ tipo }) => tipo.toUpperCase());
    return faltan.length ? [`A ${item.nombre} le falta el ${faltan.join(" y el ")} completo. El comprador podrá descargarlo cuando lo subas.`] : [];
  });
  if (pendiente && !ajustes.vendedor) avisos.push("Falta tu nombre para los contratos. Ponlo en Ajustes antes de marcar el pago.");
  if (pendiente && ajustes.contrato_revisado !== "si") avisos.push("El contrato saldrá marcado como borrador, porque todavía no lo ha revisado un abogado.");

  return (
    <>
      <Link href={`/panel/pedidos?estado=${pedido.estado}`} className="text-hueso-suave hover:text-hueso">
        Volver a pedidos
      </Link>
      <h1 className="mt-2 font-display text-3xl leading-tight sm:text-[2.6rem]">Pedido {pedido.numero}</h1>
      <p className="mt-1 text-lg text-hueso-suave">
        {pendiente && `Pendiente de pago desde el ${formatoFecha(pedido.creado)}`}
        {pedido.estado === "pagado" && `Pagado el ${formatoFecha(pedido.pagado!)}`}
        {pedido.estado === "anulado" && "Anulado"}
      </p>
      <p className="mt-5 font-bold">{pedido.nombre}</p>
      <a href={`mailto:${encodeURIComponent(pedido.correo)}`} className="break-all text-hueso-suave underline-offset-4 hover:underline">
        {pedido.correo}
      </a>

      <ul className="my-5">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-4 py-2.5">
            <Portada tipo={item.portada} className="w-14 rounded-lg" />
            <div className="min-w-0 flex-1">
              <p className="font-bold leading-tight">{item.nombre}</p>
              <p className="text-[0.9375rem] text-hueso-suave">
                Licencia {item.licencia}
                {pedido.estado === "pagado" && `, ${item.descargas === 1 ? "1 descarga" : `${item.descargas} descargas`}`}
              </p>
            </div>
            <span className="tabular-nums">{formatoPrecio(item.precio)}</span>
          </li>
        ))}
      </ul>
      <CuentasPedido {...pedido} />

      {avisos.length > 0 && (
        <ul className="mt-6 space-y-2 rounded-2xl bg-tarjeta p-5">
          {avisos.map((aviso) => <li key={aviso}>{aviso}</li>)}
        </ul>
      )}

      {pedido.estado !== "anulado" && (
        <div className="mt-6 flex flex-wrap gap-2">
          {pendiente && (
            <BotonConfirmar
              bueno
              texto="Marcar como pagado"
              ocupado="Un momento"
              titulo={`¿Ya recibiste ${formatoPrecio(pedido.total)}?`}
              explicacion="Míralo en tu cuenta, no en una captura del comprador. Al confirmar, podrá descargar sus archivos enseguida."
              alConfirmar={confirmarPago.bind(null, pedido.numero)}
            />
          )}
          <CopiarEnlace ruta={`/pedido/${pedido.codigo}`} texto="Copiar enlace del comprador" className="boton boton-suave" />
          <BotonConfirmar
            texto="Anular"
            ocupado="Un momento"
            titulo={`¿Anular el pedido ${pedido.numero}?`}
            explicacion={
              pendiente
                ? "El comprador verá que se anuló y tendrá que hacer otro."
                : "El comprador ya no podrá descargar. Si era una exclusiva, el beat queda oculto y puedes volver a mostrarlo. La plata la devuelves tú aparte."
            }
            alConfirmar={anularPedido.bind(null, pedido.numero)}
          />
        </div>
      )}
      {pedido.estado === "pagado" && <p className="mt-4 text-hueso-suave">Envía ese enlace solo a quien compró: quien lo tenga puede descargar.</p>}
    </>
  );
}
