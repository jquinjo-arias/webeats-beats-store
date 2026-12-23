"use client";

import { useRef, useState } from "react";
import Carrito from "@/components/Carrito";
import PanelLicencias from "@/components/PanelLicencias";
import Pista from "@/components/Pista";
import Regla from "@/components/Regla";
import Transporte from "@/components/Transporte";
import { beats, type Beat } from "@/lib/beats";
import { ondaDe } from "@/lib/ondas";
import { useCarrito } from "@/lib/useCarrito";
import { useReproductor } from "@/lib/useReproductor";

// Cada pista toma el siguiente color; al llegar al último, vuelve a empezar.
const colores = ["naranja", "verde", "rosa", "celeste", "amarillo", "lila"].map((c) => `var(--color-${c})`);

// La regla mide lo mismo que el beat más largo.
const largoTotal = Math.max(...beats.map((beat) => ondaDe(beat.audio).duracion));

export default function Home() {
  const [elegido, setElegido] = useState<Beat>(beats[0]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const carrito = useCarrito();
  // Al poner un beat, abajo aparecen sus licencias.
  const { audioRef, eventosAudio, ...reproductor } = useReproductor(setElegido);
  const beatPuesto = reproductor.beatActual ?? beats[0];

  function verPrecios(beat: Beat) {
    setElegido(beat);
    // En celular el panel queda más abajo, así que lo traemos a la vista.
    panelRef.current?.scrollIntoView({ block: "nearest" });
  }

  return (
    <main className="sesion">
      <div className="sesion-arriba">
        <Transporte
          beat={beatPuesto}
          sonando={reproductor.sonando}
          tiempo={reproductor.tiempo}
          volumen={reproductor.volumen}
          error={reproductor.error}
          cantidad={carrito.items.length}
          carritoAbierto={carritoAbierto}
          alAlternar={() => reproductor.alternar(beatPuesto)}
          alSaltar={reproductor.saltar}
          alCambiarVolumen={reproductor.cambiarVolumen}
          alTocarCarrito={() => setCarritoAbierto(!carritoAbierto)}
        />
        <Regla largoTotal={largoTotal} />
      </div>

      <ul className="pistas" aria-label="Beats">
        {beats.map((beat, i) => {
          const puesta = reproductor.beatActual?.nombre === beat.nombre;
          return (
            <Pista
              key={beat.nombre}
              beat={beat}
              color={colores[i % colores.length]}
              largoTotal={largoTotal}
              puesta={puesta}
              sonando={puesta && reproductor.sonando}
              elegida={elegido.nombre === beat.nombre}
              tiempo={reproductor.tiempo}
              audioRef={audioRef}
              alAlternar={() => reproductor.alternar(beat)}
              alMover={(segundos) => reproductor.irA(beat, segundos)}
              alVerPrecios={() => verPrecios(beat)}
            />
          );
        })}
      </ul>

      <PanelLicencias
        ref={panelRef}
        beat={elegido}
        estaEnCarrito={(tipo) => carrito.contiene(elegido.nombre, tipo)}
        alAgregar={(tipo) => carrito.agregar(elegido.nombre, tipo)}
      />

      {carritoAbierto && (
        <Carrito
          items={carrito.items}
          total={carrito.total}
          alQuitar={carrito.quitar}
          alCerrar={() => setCarritoAbierto(false)}
        />
      )}

      <audio ref={audioRef} {...eventosAudio} />
    </main>
  );
}
