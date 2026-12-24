import Link from "next/link";
import { tienda } from "@/lib/tienda";
import { IconoCarrito } from "./Iconos";

type Props = {
  cantidad: number;
  carritoAbierto: boolean;
  alTocarCarrito: () => void;
};

export default function Menu({ cantidad, carritoAbierto, alTocarCarrito }: Props) {
  return (
    <nav aria-label="Principal" className="menu sticky top-0 z-40">
      <div className="contenedor flex items-center justify-between gap-3 h-16">
      <Link href="/" className="py-2 font-display text-lg sm:text-xl">
        {tienda.nombre}
        <span className="text-acento">{tienda.apellido}</span>
      </Link>
      <div className="flex items-center gap-3 text-[0.9375rem] text-hueso sm:gap-8 sm:text-base">
        <Link href="/#catalogo" className="hidden min-[360px]:block py-2 underline-offset-4 hover:underline">
          Catálogo
        </Link>
        <Link href="/#licencias" className="py-2 underline-offset-4 hover:underline">
          Licencias
        </Link>
        <Link href="/#comprar" className="hidden py-2 underline-offset-4 hover:underline md:block">
          Cómo comprar
        </Link>
        <button
          onClick={alTocarCarrito}
          aria-expanded={carritoAbierto}
          aria-label={`Carrito, ${cantidad} en total`}
          className="relative py-1 pr-3 font-bold text-hueso hover:text-hueso"
        >
          <IconoCarrito className="h-6 w-6" />
          <span
            className={`absolute -top-1 right-0 min-w-5 rounded-full px-1 text-center text-xs leading-5 ${
              cantidad > 0 ? "bg-acento text-noche" : "bg-tarjeta-clara text-hueso"
            }`}
          >
            {cantidad}
          </span>
        </button>
      </div>
      </div>
    </nav>
  );
}
