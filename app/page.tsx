"use client";

import { useState } from "react";
import BarraReproduccion from "@/components/BarraReproduccion";
import Carrito from "@/components/Carrito";
import Destacado from "@/components/Destacado";
import FilaBeat from "@/components/FilaBeat";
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
  // Arriba se muestra el beat que está puesto; si no hay ninguno, el destacado.
  const beatPortada = beatActual ?? beatDestacado;

  function estaSonando(beat: Beat) {
    return reproductor.sonando && beatActual?.nombre === beat.nombre;
  }

  return (
    // El espacio de abajo evita que la barra de reproducción tape contenido.
    <main id="inicio" className={beatActual ? "bg-hibisco pb-32 md:pb-24" : ""}>
      <Menu
        cantidad={carrito.items.length}
        carritoAbierto={carritoAbierto}
        alTocarCarrito={() => setCarritoAbierto(!carritoAbierto)}
      />

      <Destacado
        beat={beatPortada}
        sonando={estaSonando(beatPortada)}
        audioRef={audioRef}
        alReproducir={() => reproductor.alternar(beatPortada)}
        alVerPrecios={() => setBeatSeleccionado(beatPortada)}
      />

      <section id="catalogo" className="scroll-mt-16 bg-noche px-4 py-14 sm:px-8 md:py-20">
        <h2 className="border-b-4 border-hueso pb-4 text-2xl font-bold">Catálogo</h2>
        <ul>
          {beats.map((beat, puesto) => (
            <FilaBeat
              key={beat.nombre}
              beat={beat}
              puesto={puesto}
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
