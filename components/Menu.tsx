import { tienda } from "@/lib/tienda";

type Props = {
  cantidad: number;
  carritoAbierto: boolean;
  alTocarCarrito: () => void;
};

export default function Menu({ cantidad, carritoAbierto, alTocarCarrito }: Props) {
  return (
    <nav className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-noche px-5 py-4 sm:px-10 sm:py-6">
      <span className="font-display text-2xl uppercase tracking-wide">
        {tienda.nombre}
        <span className="text-mango">{tienda.apellido}</span>
      </span>
      <div className="flex items-center gap-5 text-sm text-hueso-suave sm:gap-7">
        <a href="#catalogo" className="hover:text-hueso">
          Catálogo
        </a>
        <a href="#licencias" className="hover:text-hueso">
          Licencias
        </a>
        <button
          onClick={alTocarCarrito}
          aria-expanded={carritoAbierto}
          aria-label={`Carrito, ${cantidad} en total`}
          className="py-1 font-bold text-hueso"
        >
          🛒 {cantidad}
        </button>
      </div>
    </nav>
  );
}
