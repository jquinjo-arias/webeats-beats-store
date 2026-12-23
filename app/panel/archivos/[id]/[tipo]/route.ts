import { entregar } from "@/lib/archivos";
import { exigirSesion } from "@/lib/cuentas";
import { leerUno } from "@/lib/panel";

// Descarga el MP3 o el WAV completo, solo para quien entró al panel.
export async function GET(peticion: Request, { params }: RouteContext<"/panel/archivos/[id]/[tipo]">) {
  await exigirSesion();
  const { id, tipo } = await params;
  const beat = await leerUno(id);
  const ruta = tipo === "mp3" ? beat?.archivo_mp3 : tipo === "wav" ? beat?.archivo_wav : null;
  if (!beat || !ruta) return new Response("Ese archivo no existe.", { status: 404 });
  return entregar(ruta, peticion, {
    "content-disposition": `attachment; filename="${beat.id}.${tipo}"`,
    "cache-control": "private, no-store",
  });
}
