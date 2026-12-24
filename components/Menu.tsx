"use client";

import { usePathname } from "next/navigation";
import { sinFiltros } from "@/lib/filtros";
import { useSeccion } from "@/lib/useSeccion";
import { IconoAyuda, IconoCarrito, IconoCorazonLinea, IconoLicencia, IconoNota } from "./Iconos";
import Lateral, { BotonLateral } from "./Lateral";
import { useTienda } from "./Tienda";

// El menú de la tienda. Cada parte de la página tiene aquí su botón, y es el
// único que lleva a ella.
export default function Menu({ carritoAbierto }: { carritoAbierto: boolean }) {
  const { filtros, cambiarFiltros, favoritos, carrito, abrirCarrito, reproductor } = useTienda();
  const ruta = usePathname();
  const seccion = useSeccion(ruta);
  const enCatalogo = seccion === "inicio" || seccion === "catalogo" || ruta.startsWith("/beats");
  const cantidad = carrito.items.length;

  const botonCarrito = {
    onClick: abrirCarrito,
    "aria-expanded": carritoAbierto,
    "aria-label": `Carrito, ${cantidad} en total`,
  };

  return (
    <Lateral
      etiqueta="Principal"
      inicio="/"
      // Deja lugar para la barra de reproducción, que pasa por encima.
      className={reproductor.beatActual ? "md:pb-[7.25rem]" : ""}
      arriba={
        <button {...botonCarrito} className="relative p-3">
          <IconoCarrito className="h-6 w-6" />
          <span className={`absolute right-0.5 top-1 min-w-5 rounded-full px-1 text-center text-xs font-bold leading-5 ${cantidad > 0 ? "bg-acento text-noche" : "bg-tarjeta-clara"}`}>
            {cantidad}
          </span>
        </button>
      }
      pie={
        <button {...botonCarrito} className={`boton-lateral w-full ${cantidad > 0 ? "bg-acento text-noche hover:brightness-110" : "bg-tarjeta-clara text-hueso hover:bg-hover"}`}>
          <IconoCarrito className="h-6 w-6 shrink-0" />
          <span className="text-left xl:flex-1">Carrito</span>{" "}
          <span className="tabular-nums">{cantidad}</span>
        </button>
      }
    >
      <BotonLateral
        icono={IconoNota}
        texto="Catálogo"
        href="/#catalogo"
        aqui={enCatalogo && !filtros.soloFavoritos}
        alTocar={() => cambiarFiltros(sinFiltros)}
      />
      <BotonLateral
        icono={IconoCorazonLinea}
        texto="Favoritos"
        href="/#catalogo"
        cantidad={favoritos.ids.length}
        aqui={enCatalogo && filtros.soloFavoritos}
        alTocar={() => cambiarFiltros({ ...sinFiltros, soloFavoritos: true })}
      />
      <BotonLateral icono={IconoLicencia} texto="Licencias" href="/#licencias" aqui={seccion === "licencias"} />
      <BotonLateral icono={IconoAyuda} texto="Cómo comprar" href="/#comprar" aqui={seccion === "comprar"} />
    </Lateral>
  );
}
