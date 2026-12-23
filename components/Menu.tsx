import { tienda } from "@/lib/tienda";
import { IconoCarrito } from "./Iconos";

type Props = {
  cantidad: number;
  carritoAbierto: boolean;
  alTocarCarrito: () => void;
};

export default function Menu({ cantidad, carritoAbierto, alTocarCarrito }: Props) {
  return (
    <nav className="sticky top-0 z-40 border-b border-white/10 bg-noche">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-10">
      <a href="#inicio" className="font-display text-2xl uppercase tracking-wide">
        {tienda.nombre}
        <span className="text-acento">{tienda.apellido}</span>
      </a>
      <div className="flex items-center gap-5 text-sm text-hueso-suave sm:gap-7">
        <a href="#catalogo" className="py-2 hover:text-hueso">
          Catálogo
        </a>
        <a href="#licencias" className="py-2 hover:text-hueso">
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
