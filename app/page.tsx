"use client";

import { useRef, useState } from "react";
import Carrito from "@/components/Carrito";
import FilaBeat from "@/components/FilaBeat";
import Menu from "@/components/Menu";
import ModalLicencias from "@/components/ModalLicencias";
import SeccionLicencias from "@/components/SeccionLicencias";
import { beats, type Beat } from "@/lib/beats";
import { useCarrito } from "@/lib/useCarrito";

export default function Home() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [beatSonando, setBeatSonando] = useState<string | null>(null);
  const [errorAudio, setErrorAudio] = useState<string | null>(null);
  const [beatSeleccionado, setBeatSeleccionado] = useState<Beat | null>(null);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const carrito = useCarrito();

  async function reproducir(beat: Beat) {
    const audio = audioRef.current;
    if (!audio) return;

    if (beatSonando === beat.nombre) {
      audio.pause();
      setBeatSonando(null);
      return;
    }

    setErrorAudio(null);
    setBeatSonando(beat.nombre);
    // Solo cargamos el audio si es otro beat; así, al pausar, sigue donde iba.
    if (audio.src !== beat.audio) audio.src = beat.audio;
    try {
      await audio.play();
    } catch (error) {
      // AbortError solo significa que se pausó o se cambió de beat antes de cargar.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setBeatSonando(null);
      setErrorAudio(`No se pudo reproducir "${beat.nombre}". Intenta de nuevo.`);
      audio.removeAttribute("src");
    }
  }

  return (
    <main>
      <Menu
        cantidad={carrito.items.length}
        carritoAbierto={carritoAbierto}
        alTocarCarrito={() => setCarritoAbierto(!carritoAbierto)}
      />

      <section className="px-5 py-12 sm:px-10 sm:py-16">
        <h1 className="font-display text-5xl uppercase leading-none sm:text-6xl">
          El ritmo que <br />
          <span className="text-hibisco">te mueve</span> primero.
        </h1>
      </section>

      <section id="catalogo" className="scroll-mt-24 bg-noche-fuerte px-5 py-16 sm:px-10">
        <h2 className="mb-8 font-display text-3xl uppercase">Beats destacados</h2>

        <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-4 py-2 text-xs uppercase tracking-wide text-hueso-suave md:grid">
          <span>Título</span>
          <span>Duración</span>
          <span>BPM</span>
          <span>Género</span>
        </div>
        <ul className="flex flex-col gap-2">
          {beats.map((beat) => (
            <FilaBeat
              key={beat.nombre}
              beat={beat}
              sonando={beatSonando === beat.nombre}
              alReproducir={() => reproducir(beat)}
              alVerPrecios={() => setBeatSeleccionado(beat)}
            />
          ))}
        </ul>
        <p role="status" className="mt-4 text-sm text-mango">
          {errorAudio}
        </p>
      </section>

      <SeccionLicencias />

      {carritoAbierto && (
        <Carrito items={carrito.items} total={carrito.total} alQuitar={carrito.quitar} />
      )}

      {beatSeleccionado && (
        <ModalLicencias
          beat={beatSeleccionado}
          estaEnCarrito={(tipo) => carrito.contiene(beatSeleccionado.nombre, tipo)}
          alAgregar={(tipo) => {
            carrito.agregar(beatSeleccionado.nombre, tipo);
            setBeatSeleccionado(null);
          }}
          alCerrar={() => setBeatSeleccionado(null)}
        />
      )}

      <audio ref={audioRef} onEnded={() => setBeatSonando(null)} />
    </main>
  );
}
