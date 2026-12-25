import Tienda from "@/components/Tienda";
import { leerAjustes, leerBeats } from "@/lib/catalogo";

// Si un cambio coincide justo con el momento en que la página se está
// rehaciendo, podría quedarse con el dato viejo: así dura 5 minutos como mucho.
export const revalidate = 300;

// Las páginas de la tienda se guardan ya hechas y se rehacen cuando algo
// cambia en el panel (ver "actualizarTienda" en app/panel/acciones.ts).
export default async function LayoutTienda({ children }: LayoutProps<"/">) {
  const [beats, { combo, terminos, whatsapp, correo, instagram, tiktok, youtube }] = await Promise.all([leerBeats(), leerAjustes()]);
  return (
    <Tienda beats={beats} contacto={{ whatsapp, correo, instagram, tiktok, youtube }} conTerminos={terminos !== ""} combo={Number(combo)}>
      {children}
    </Tienda>
  );
}
