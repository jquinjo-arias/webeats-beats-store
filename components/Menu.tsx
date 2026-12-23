import { tienda } from "@/lib/tienda";
import { IconoCarrito } from "./Iconos";

type Props = {
  cantidad: number;
  carritoAbierto: boolean;
  alTocarCarrito: () => void;
};

export default function Menu({ cantidad, carritoAbierto, alTocarCarrito }: Props) {
  return (
    <nav className="sticky top-0 z-40 bg-noche">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-8">
      <a href="#inicio" className="font-display text-2xl uppercase tracking-wide">
        {tienda.nombre}
        <span className="text-acento">{tienda.apellido}</span>
      </a>
      <div className="flex items-center gap-5 text-lg text-hueso sm:gap-7">
        <a href="#catalogo" className="py-1 underline-offset-4 hover:underline">
          Catálogo
        </a>
        <a href="#licencias" className="py-1 underline-offset-4 hover:underline">
          Licencias
        </a>
        <button
          onClick={alTocarCarrito}
          aria-expanded={carritoAbierto}
          aria-label={`Carrito, ${cantidad} en total`}
          className="relative py-1 pr-3 font-bold text-hueso hover:text-hueso"
        >
          <IconoCarrito className="h-6 w-6" />
          <span
            className={`absolute -top-1 right-0 min-w-5 px-1 text-center text-xs leading-5 ${
              cantidad > 0 ? "bg-acento text-noche" : "bg-hueso text-noche"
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
