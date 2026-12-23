"use client";

import { beats, rutaDe, type Beat } from "@/lib/beats";
import { ondaDe } from "@/lib/ondas";
import { formatoTiempo } from "@/lib/tienda";
import BotonCompartir from "./BotonCompartir";
import BotonFavorito from "./BotonFavorito";
import FilaBeat from "./FilaBeat";
import { IconoPausa, IconoPlay } from "./Iconos";
import ListaLicencias from "./ListaLicencias";
import OndaReproductor from "./OndaReproductor";
import Portada from "./Portada";
import { useTienda } from "./Tienda";

// Todo lo que se ve en la página de un beat.
export default function FichaBeat({ beat }: { beat: Beat }) {
  const { reproductor, carrito, abrirCarrito } = useTienda();
  const puesto = reproductor.beatActual?.nombre === beat.nombre;
  const sonando = puesto && reproductor.sonando;
  const tiempo = puesto ? reproductor.tiempo : 0;

  // Primero los del mismo género; después, el resto.
  const otros = beats
    .filter((otro) => otro.nombre !== beat.nombre)
    .sort((a, b) => Number(b.genero === beat.genero) - Number(a.genero === beat.genero))
    .slice(0, 4);

  return (
    <main className="contenedor pb-6 pt-4 md:pt-8">
      <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10 lg:gap-16">
        <Portada tipo={beat.portada} className="w-full max-w-72 md:max-w-[30rem]" />

        <div>
          <h1 className="text-balance font-display text-3xl leading-tight sm:text-[2.6rem] xl:text-5xl">{beat.nombre}</h1>
          <p className="mt-2 text-lg text-hueso-suave">
            {beat.genero}, {beat.bpm} BPM, {beat.tonalidad}
          </p>

          <div className="mt-6 flex items-center gap-4">
            <button
              onClick={() => reproductor.alternar(beat, [beat, ...otros])}
              aria-label={`${sonando ? "Pausar" : "Reproducir"} ${beat.nombre}`}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-acento text-noche hover:brightness-110"
            >
              {sonando ? <IconoPausa className="h-6 w-6" /> : <IconoPlay className="h-6 w-6" />}
            </button>
            <OndaReproductor
              beat={beat}
              etiqueta={`Escuchar ${beat.nombre} desde otro punto`}
              sonando={sonando}
              puesto={puesto}
              tiempo={tiempo}
              audioRef={reproductor.audioRef}
              alIrA={(segundos) => reproductor.irA(beat, segundos, [beat, ...otros])}
              className="h-14"
            />
            <span className="text-sm tabular-nums text-hueso-suave">
              {formatoTiempo(Math.round(ondaDe(beat.audio).duracion))}
            </span>
          </div>

          <h2 className="mt-8 text-xl font-bold">Licencias</h2>
          <div className="max-w-xl">
            <ListaLicencias beat={beat} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {carrito.items.length > 0 && (
              <button onClick={abrirCarrito} className="rounded-md bg-acento px-4 py-2.5 font-bold text-noche hover:brightness-110">
                Ver carrito
              </button>
            )}
            <BotonCompartir titulo={beat.nombre} ruta={rutaDe(beat)} />
            <BotonFavorito nombre={beat.nombre} />
          </div>
        </div>
      </div>

      {otros.length > 0 && (
        <section aria-labelledby="otros" className="mt-14">
          <h2 id="otros" className="mb-2 font-display text-2xl">
            Más beats
          </h2>
          <ul>
            {otros.map((otro) => (
              <FilaBeat key={otro.nombre} beat={otro} lista={[beat, ...otros]} />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
