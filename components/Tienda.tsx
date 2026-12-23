"use client";

import { createContext, useContext, useState } from "react";
import type { Beat } from "@/lib/beats";
import { sinFiltros, type Filtros } from "@/lib/filtros";
import { useCarrito } from "@/lib/useCarrito";
import { useFavoritos } from "@/lib/useFavoritos";
import { useReproductor } from "@/lib/useReproductor";
import BarraReproduccion from "./BarraReproduccion";
import Carrito from "./Carrito";
import Menu from "./Menu";
import ModalLicencias from "./ModalLicencias";
import PiePagina from "./PiePagina";

type Contexto = {
  reproductor: Omit<ReturnType<typeof useReproductor>, "eventosAudio">;
  carrito: ReturnType<typeof useCarrito>;
  favoritos: ReturnType<typeof useFavoritos>;
  filtros: Filtros;
  cambiarFiltros: (cambios: Partial<Filtros>) => void;
  verPrecios: (beat: Beat) => void;
  abrirCarrito: () => void;
};

const ContextoTienda = createContext<Contexto | null>(null);

// Da acceso al reproductor, el carrito y los favoritos desde cualquier página.
export function useTienda() {
  const contexto = useContext(ContextoTienda);
  if (!contexto) throw new Error("useTienda solo funciona dentro de <Tienda>");
  return contexto;
}

// Envuelve todas las páginas. Como no se desmonta al cambiar de página, la
// música sigue sonando y los filtros se conservan.
export default function Tienda({ children }: { children: React.ReactNode }) {
  const [beatSeleccionado, setBeatSeleccionado] = useState<Beat | null>(null);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [filtros, setFiltros] = useState(sinFiltros);
  const carrito = useCarrito();
  const favoritos = useFavoritos();
  const { eventosAudio, ...reproductor } = useReproductor();
  const { audioRef, beatActual } = reproductor;

  function abrirCarrito() {
    setBeatSeleccionado(null);
    setCarritoAbierto(true);
  }

  return (
    <ContextoTienda
      value={{
        reproductor,
        carrito,
        favoritos,
        filtros,
        cambiarFiltros: (cambios) => setFiltros((antes) => ({ ...antes, ...cambios })),
        verPrecios: setBeatSeleccionado,
        abrirCarrito,
      }}
    >
      {/* El espacio de abajo evita que la barra de reproducción tape contenido. */}
      <div className={beatActual ? "pb-36 md:pb-28" : ""}>
        <Menu cantidad={carrito.items.length} carritoAbierto={carritoAbierto} alTocarCarrito={abrirCarrito} />
        {children}
        <PiePagina />
      </div>

      {carritoAbierto && (
        <Carrito
          items={carrito.items}
          total={carrito.total}
          alQuitar={carrito.quitar}
          alCerrar={() => setCarritoAbierto(false)}
        />
      )}

      {beatSeleccionado && (
        <ModalLicencias
          beat={beatSeleccionado}
          alVerCarrito={abrirCarrito}
          alCerrar={() => setBeatSeleccionado(null)}
        />
      )}

      {beatActual && (
        <BarraReproduccion
          beat={beatActual}
          sonando={reproductor.sonando}
          tiempo={reproductor.tiempo}
          audioRef={audioRef}
          volumen={reproductor.volumen}
          error={reproductor.error}
          alAlternar={() => reproductor.alternar(beatActual)}
          alSaltar={reproductor.saltar}
          alIrA={(segundos) => reproductor.irA(beatActual, segundos)}
          alCambiarVolumen={reproductor.cambiarVolumen}
          alVerPrecios={() => setBeatSeleccionado(beatActual)}
        />
      )}

      <audio ref={audioRef} {...eventosAudio} />
    </ContextoTienda>
  );
}
