import { descargar } from "@/lib/archivos";
import { consultar } from "@/lib/base";
import { archivosDe, leerPorCodigo } from "@/lib/pedidos";
import { crearContrato } from "@/lib/pdfContrato";
import { simplificar } from "@/lib/texto";

// Lo que descarga quien compró: sus archivos y su contrato. El código del
// pedido es la llave, y solo abre lo de ese pedido y si ya está pagado.
export async function GET(peticion: Request, { params }: RouteContext<"/pedido/[codigo]/[item]/[archivo]">) {
  const { codigo, item: id, archivo } = await params;
  const encontrado = await leerPorCodigo(codigo);
  const item = encontrado?.items.find((otro) => String(otro.id) === id);
  if (!encontrado || !item || encontrado.pedido.estado !== "pagado") return new Response("Esta descarga no está disponible.", { status: 404 });

  const nombre = `${simplificar(item.nombre).replace(/[^a-z0-9]+/g, "-")}-${item.licencia.toLowerCase()}`;
  if (archivo === "contrato" && item.contrato) {
    const pdf = await crearContrato(encontrado.pedido, item);
    return new Response(pdf as Uint8Array<ArrayBuffer>, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="contrato-${nombre}.pdf"`,
        "cache-control": "private, no-store",
      },
    });
  }

  const ruta = archivosDe(item).find(({ tipo }) => tipo === archivo)?.ruta;
  if (!ruta) return new Response("Ese archivo todavía no está listo. Escríbele al vendedor.", { status: 404 });
  // Si el navegador retoma una descarga cortada, no cuenta como otra.
  if (!peticion.headers.has("range")) await consultar("update pedido_items set descargas = descargas + 1 where id = $1", [item.id]);
  return descargar(peticion, ruta, `${nombre}.${archivo}`);
}
