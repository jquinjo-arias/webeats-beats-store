"use client";

import { useState } from "react";
import BarraReproduccion from "@/components/BarraReproduccion";
import Carrito from "@/components/Carrito";
import Destacado from "@/components/Destacado";
import FilaBeat from "@/components/FilaBeat";
import FondoOndas from "@/components/FondoOndas";
import Menu from "@/components/Menu";
import ModalLicencias from "@/components/ModalLicencias";
import PiePagina from "@/components/PiePagina";
import SeccionLicencias from "@/components/SeccionLicencias";
import { beatDestacado, beats, type Beat } from "@/lib/beats";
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
    <main className={beatActual ? "pb-36 md:pb-28" : ""}>
      <Menu
        cantidad={carrito.items.length}
        carritoAbierto={carritoAbierto}
        alTocarCarrito={() => setCarritoAbierto(!carritoAbierto)}
      />

      <Destacado
        beat={beatDestacado}
        sonando={estaSonando(beatDestacado)}
        fondo={
          <FondoOndas
            audioRef={audioRef}
            url={beatActual?.audio ?? null}
            sonando={reproductor.sonando}
          />
        }
        alReproducir={() => reproductor.alternar(beatDestacado)}
        alVerPrecios={() => setBeatSeleccionado(beatDestacado)}
      />

      <section id="catalogo" className="scroll-mt-16 bg-noche-fuerte">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-10">
          <h2 className="mb-8 font-display text-3xl uppercase">Catálogo</h2>

          <div className="hidden grid-cols-[2.5fr_1fr_1fr_1fr_1.3fr] gap-4 border-b border-white/10 px-3 pb-3 text-sm text-hueso-suave md:grid">
            <span>Título</span>
            <span>Género</span>
            <span>BPM</span>
            <span>Duración</span>
          </div>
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
        </div>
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
          duracion={reproductor.duracion}
          volumen={reproductor.volumen}
          error={reproductor.error}
          alAlternar={() => reproductor.alternar(beatActual)}
          alSaltar={reproductor.saltar}
          alIrA={reproductor.irA}
          alCambiarVolumen={reproductor.cambiarVolumen}
          alVerPrecios={() => setBeatSeleccionado(beatActual)}
        />
      )}

      <audio ref={audioRef} {...eventosAudio} />
    </main>
  );
}
