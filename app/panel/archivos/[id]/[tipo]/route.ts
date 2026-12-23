import { redirect } from "next/navigation";
import { enlacePrivado } from "@/lib/archivos";
import { exigirSesion } from "@/lib/cuentas";
import { leerUno } from "@/lib/panel";

// Descarga el MP3 o el WAV completo, solo para quien entró al panel.
export async function GET(_: Request, { params }: RouteContext<"/panel/archivos/[id]/[tipo]">) {
  await exigirSesion();
  const { id, tipo } = await params;
  const beat = await leerUno(id);
  const ruta = tipo === "mp3" ? beat?.archivo_mp3 : tipo === "wav" ? beat?.archivo_wav : null;
  if (!ruta) return new Response("Ese archivo no existe.", { status: 404 });
  redirect(await enlacePrivado(ruta));
}
