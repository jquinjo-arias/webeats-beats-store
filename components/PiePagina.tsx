import { nombreTienda, tienda } from "@/lib/tienda";

export default function PiePagina() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-5 py-10 sm:px-10">
        <div>
          <p className="font-display text-xl uppercase tracking-wide">{nombreTienda}</p>
          <p className="mt-1 text-sm text-hueso-suave">{tienda.descripcion}</p>
        </div>
        <div className="flex gap-6 text-sm text-hueso-suave">
          <a href="#catalogo" className="py-2 hover:text-hueso">
            Catálogo
          </a>
          <a href="#licencias" className="py-2 hover:text-hueso">
            Licencias
          </a>
        </div>
      </div>
    </footer>
  );
}
