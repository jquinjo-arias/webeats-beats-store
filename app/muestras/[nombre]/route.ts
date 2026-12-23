import { responder } from "@/lib/archivos";
import { leerPublico } from "@/lib/nube";

// Los audios de los beats de ejemplo. Están en public/ejemplos, pero se
// entregan desde aquí porque Cloudflare no deja adelantar los audios que
// entrega directamente.
export async function GET(peticion: Request, { params }: RouteContext<"/muestras/[nombre]">) {
  const { nombre } = await params;
  const datos = /^[a-z-]+\.mp3$/.test(nombre) ? await leerPublico(`/ejemplos/${nombre}`) : null;
  if (!datos) return new Response("Ese archivo no existe.", { status: 404 });
  const cabeceras = { "content-type": "audio/mpeg", "cache-control": "public, max-age=86400" };
  return responder(peticion, datos.byteLength, cabeceras, (inicio, largo) => datos.slice(inicio, inicio + largo));
}
