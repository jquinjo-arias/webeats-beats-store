import { entregar } from "@/lib/archivos";
import { leerAjustes } from "@/lib/catalogo";
import { exigirSesion } from "@/lib/cuentas";

// La marca de voz sola. Es privada: con ella limpia es más fácil intentar
// quitarla de las muestras.
export async function GET(peticion: Request) {
  await exigirSesion();
  const { marca } = await leerAjustes();
  if (!marca) return new Response("Todavía no hay marca de voz.", { status: 404 });
  return entregar(marca, peticion, { "cache-control": "private, no-store" });
}
