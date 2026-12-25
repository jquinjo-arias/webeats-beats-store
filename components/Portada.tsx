import Image from "next/image";
import type { Portada as TipoPortada } from "@/lib/beats";
import { FOTOS_PORTADA } from "@/lib/opciones";

// Portadas de la tienda, para los beats que todavía no tienen una imagen
// propia. Los archivos están en public/portadas.
export const esDeLaTienda = (tipo: TipoPortada) => FOTOS_PORTADA.includes(tipo);

type Props = {
  tipo: TipoPortada;
  grande?: boolean; // la de la página del beat
  className?: string;
};

export default function Portada({ tipo, grande = false, className = "" }: Props) {
  const clases = `aspect-square shrink-0 object-cover ${className}`;
  if (esDeLaTienda(tipo)) {
    const ruta = `/portadas/${tipo}`;
    return (
      // eslint-disable-next-line @next/next/no-img-element -- ya vienen en sus dos tamaños
      <img src={grande ? `${ruta}.jpg` : `${ruta}-chica.webp`} alt="" width={grande ? 1000 : 240} height={grande ? 1000 : 240} className={clases} />
    );
  }
  return <Image src={tipo} alt="" width={960} height={960} sizes={grande ? "(min-width: 768px) 40rem, 18rem" : "5rem"} className={clases} />;
}
