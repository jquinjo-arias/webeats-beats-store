import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { descargar } from "@/lib/archivos";
import { firmar } from "@/lib/frenos";
import { leerUno } from "@/lib/panel";

// Entrega el MP3 de un beat gratis a quien dejó su correo.
export async function GET(peticion: NextRequest, { params }: RouteContext<"/gratis/[beat]">) {
  const { beat: id } = await params;
  const vence = Number(peticion.nextUrl.searchParams.get("vence"));
  const firma = Buffer.from(peticion.nextUrl.searchParams.get("firma") ?? "");
  const buena = Buffer.from(firmar(`gratis ${id} ${vence}`));
  if (firma.length !== buena.length || !timingSafeEqual(firma, buena) || !(vence > Date.now())) {
    return new Response("Este enlace venció. Pide el beat otra vez desde la tienda.", { status: 410 });
  }
  const beat = await leerUno(id);
  if (!beat?.publicado || !beat.gratis || !beat.archivo_mp3) return new Response("Este beat ya no se regala.", { status: 404 });
  return descargar(peticion, beat.archivo_mp3, `${beat.id}.mp3`);
}
