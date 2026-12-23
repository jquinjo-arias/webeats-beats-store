import "server-only";
import type { R2UploadedPart } from "@cloudflare/workers-types";
import { nube } from "./nube";
import { PEDAZO, TIPOS, type TipoArchivo } from "./tiposArchivo";

// Todo va en un solo almacén de Cloudflare (R2), que es privado. Las muestras y
// las portadas se entregan en /archivos/... y los beats completos, que están en
// la carpeta "completos", solo desde el panel.
function almacen() {
  const conectado = nube()?.env.ARCHIVOS;
  if (!conectado) throw new Error("Falta conectar el almacén de archivos.");
  return conectado;
}

export function esTipo(tipo: string | null): tipo is TipoArchivo {
  return tipo !== null && Object.hasOwn(TIPOS, tipo);
}

const esRutaDe = (tipo: TipoArchivo, ruta: string) =>
  new RegExp(`^${TIPOS[tipo].carpeta}/[0-9a-f-]{36}\\.${TIPOS[tipo].fin}$`).test(ruta);

export async function empezarSubida(tipo: TipoArchivo) {
  const { carpeta, fin, contenido } = TIPOS[tipo];
  // Un nombre al azar, para que nadie lo adivine ni se repita.
  const ruta = `${carpeta}/${crypto.randomUUID()}.${fin}`;
  const { uploadId } = await almacen().createMultipartUpload(ruta, { httpMetadata: { contentType: contenido } });
  return { ruta, subida: uploadId };
}

export async function subirPedazo(tipo: TipoArchivo, ruta: string, subida: string, numero: number, datos: ArrayBuffer) {
  const ultimo = Math.ceil(TIPOS[tipo].maximo / PEDAZO);
  const bien = esRutaDe(tipo, ruta) && Number.isInteger(numero) && numero >= 1 && numero <= ultimo;
  if (!bien || datos.byteLength === 0 || datos.byteLength > PEDAZO) throw new Error("Pedazo no permitido.");
  return almacen().resumeMultipartUpload(ruta, subida).uploadPart(numero, datos);
}

// Une los pedazos y devuelve lo que se guarda en la base: la dirección pública
// de muestras y portadas, o la ruta interna de los beats completos.
export async function terminarSubida(tipo: TipoArchivo, ruta: string, subida: string, pedazos: R2UploadedPart[]) {
  if (!esRutaDe(tipo, ruta)) throw new Error("Archivo no permitido.");
  await almacen().resumeMultipartUpload(ruta, subida).complete(pedazos);
  return TIPOS[tipo].carpeta === "completos" ? ruta : `/archivos/${ruta}`;
}

export const esPublico = (direccion: string) => /^\/archivos\/(muestras|portadas)\/[\w-]+\.(mp3|jpg)$/.test(direccion);

// "bytes=100-199", "bytes=100-" o "bytes=-50": los navegadores piden el audio
// por partes para poder adelantarlo.
function leerRango(texto: string | null) {
  const [, desde, hasta] = texto?.match(/^bytes=(\d*)-(\d*)$/) ?? [];
  if (desde) return { offset: Number(desde), length: hasta ? Number(hasta) - Number(desde) + 1 : undefined };
  return hasta ? { suffix: Number(hasta) } : undefined;
}

export async function responder(
  peticion: Request,
  total: number,
  cabeceras: Record<string, string>,
  leer: (inicio: number, largo: number) => BodyInit | null | Promise<BodyInit | null>,
) {
  const rango = leerRango(peticion.headers.get("range"));
  const inicio = rango?.suffix ? Math.max(0, total - rango.suffix) : (rango?.offset ?? 0);
  const largo = Math.min(rango?.length ?? total, total - inicio);
  if (largo <= 0) return new Response(null, { status: 416, headers: { "content-range": `bytes */${total}` } });
  return new Response(await leer(inicio, largo), {
    status: rango ? 206 : 200,
    headers: {
      "accept-ranges": "bytes",
      "content-length": String(largo),
      "x-content-type-options": "nosniff",
      ...(rango && { "content-range": `bytes ${inicio}-${inicio + largo - 1}/${total}` }),
      ...cabeceras,
    },
  });
}

export async function entregar(ruta: string, peticion: Request, extra: Record<string, string>) {
  const ficha = await almacen().head(ruta);
  if (!ficha) return new Response("Ese archivo no existe.", { status: 404 });
  const cabeceras = { "content-type": ficha.httpMetadata?.contentType ?? "application/octet-stream", etag: ficha.httpEtag, ...extra };
  return responder(peticion, ficha.size, cabeceras, async (offset, length) => {
    const archivo = await almacen().get(ruta, { range: { offset, length } });
    return (archivo?.body ?? null) as ReadableStream | null;
  });
}

// Entrega un archivo privado con un nombre que se entienda. Quien la use ya
// revisó que la persona puede tenerlo.
export function descargar(peticion: Request, ruta: string, nombre: string) {
  return entregar(ruta, peticion, {
    "content-disposition": `attachment; filename="${nombre}"`,
    "cache-control": "private, no-store",
  });
}

export async function leerPortada(direccion: string) {
  const archivo = await almacen().get(direccion.replace("/archivos/", ""));
  return archivo?.arrayBuffer();
}

// Borra lo que ya no se usa. Si falla solo sobra un archivo, así que se anota
// y se sigue.
export async function borrarArchivos(direcciones: (string | null)[]) {
  const rutas = direcciones
    .filter((direccion) => direccion !== null)
    .filter((direccion) => esPublico(direccion) || direccion.startsWith("completos/"))
    .map((direccion) => direccion.replace("/archivos/", ""));
  try {
    if (rutas.length) await almacen().delete(rutas);
  } catch (error) {
    console.error("No se pudieron borrar archivos", error);
  }
}
