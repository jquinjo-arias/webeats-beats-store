"use client";

import { useState } from "react";
import BarraReproduccion from "@/components/BarraReproduccion";
import Carrito from "@/components/Carrito";
import Menu from "@/components/Menu";
import ModalLicencias from "@/components/ModalLicencias";
import PiePagina from "@/components/PiePagina";
import SeccionLicencias from "@/components/SeccionLicencias";
import TarjetaBeat from "@/components/TarjetaBeat";
import { beats, type Beat } from "@/lib/beats";
import { tienda } from "@/lib/tienda";
import { useCarrito } from "@/lib/useCarrito";
import { useReproductor } from "@/lib/useReproductor";

export default function Home() {
  const [beatSeleccionado, setBeatSeleccionado] = useState<Beat | null>(null);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const carrito = useCarrito();
  const { audioRef, eventosAudio, ...reproductor } = useReproductor();
  const { beatActual } = reproductor;

  function estaSonando(beat: Beat) {
    return reproductor.sonando && beatActual?.nombre === beat.nombre;
  }

  return (
    // El espacio de abajo evita que la barra de reproducción tape contenido.
    <main id="inicio" className={beatActual ? "pb-36 md:pb-28" : ""}>
      <Menu
        cantidad={carrito.items.length}
        carritoAbierto={carritoAbierto}
        alTocarCarrito={() => setCarritoAbierto(!carritoAbierto)}
      />

      <header className="mx-auto max-w-6xl px-5 pb-8 pt-10 sm:px-8 md:pt-14">
        <h1 className="text-balance font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
          El ritmo que te mueve primero
        </h1>
        <p className="mt-2 text-lg text-hueso-suave">{tienda.descripcion}</p>
      </header>

      <section id="catalogo" aria-label="Catálogo" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-16 sm:px-8">
        <ul className="grid gap-5 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10">
          {beats.map((beat) => (
            <TarjetaBeat
              key={beat.nombre}
              beat={beat}
              sonando={estaSonando(beat)}
              alReproducir={() => reproductor.alternar(beat)}
              alVerPrecios={() => setBeatSeleccionado(beat)}
            />
          ))}
        </ul>
      </section>

      <SeccionLicencias />
      <PiePagina />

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
          estaEnCarrito={(tipo) => carrito.contiene(beatSeleccionado.nombre, tipo)}
          alAgregar={(tipo) => carrito.agregar(beatSeleccionado.nombre, tipo)}
          alVerCarrito={() => {
            setBeatSeleccionado(null);
            setCarritoAbierto(true);
          }}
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
    </main>
  );
}
