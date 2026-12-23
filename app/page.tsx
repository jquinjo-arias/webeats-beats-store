"use client";

import { useState } from "react";
import BarraReproduccion from "@/components/BarraReproduccion";
import Carrito from "@/components/Carrito";
import FilaBeat from "@/components/FilaBeat";
import Menu from "@/components/Menu";
import ModalLicencias from "@/components/ModalLicencias";
import PiePagina from "@/components/PiePagina";
import SeccionLicencias from "@/components/SeccionLicencias";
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

      <header className="contenedor pb-6 pt-8 md:pt-12 xl:pb-5 xl:pt-5">
        <h1 className="text-balance font-display text-3xl leading-tight sm:text-[2.6rem] xl:text-5xl 2xl:text-6xl">
          El ritmo que te mueve primero
        </h1>
        <p className="mt-2 text-lg text-hueso-suave">{tienda.descripcion}</p>
      </header>

      {/* En pantallas grandes, las licencias van al lado de los beats. */}
      <div className="contenedor xl:grid xl:grid-cols-[1fr_22rem] xl:items-start xl:gap-12 2xl:grid-cols-[1fr_24rem] 2xl:gap-20">
        <section id="catalogo" aria-label="Catálogo" className="scroll-mt-20 pb-16 xl:pb-6">
          <ul>
            {beats.map((beat) => (
              <FilaBeat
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
      </div>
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
