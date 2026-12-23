import { entregar, esPublico } from "@/lib/archivos";

// Las muestras y las portadas subidas desde el panel. Cada archivo tiene un
// nombre único y nunca cambia, así que el navegador puede guardarlo.
export async function GET(peticion: Request, { params }: RouteContext<"/archivos/[carpeta]/[nombre]">) {
  const { carpeta, nombre } = await params;
  if (!esPublico(`/archivos/${carpeta}/${nombre}`)) return new Response("Ese archivo no existe.", { status: 404 });
  return entregar(`${carpeta}/${nombre}`, peticion, { "cache-control": "public, max-age=31536000, immutable" });
}
