"use client";

import type { FormEvent } from "react";
import { sinFiltros } from "@/lib/filtros";
import { tienda } from "@/lib/tienda";
import { IconoBuscar, IconoPausa, IconoPlay } from "./Iconos";
import { useTienda } from "./Tienda";

const irAlCatalogo = () => document.getElementById("catalogo")?.scrollIntoView();

// Lo primero que se ve: la foto, el título y el buscador. Busca en el mismo
// catálogo de abajo, así que las dos cajas de búsqueda dicen siempre lo mismo.
export default function Entrada() {
  const { beats, filtros, cambiarFiltros, reproductor } = useTienda();
  const generos = [...new Set(beats.map((beat) => beat.genero))].slice(0, 6);
  const nuevo = beats[0];
  const sonando = reproductor.sonando && reproductor.beatActual?.id === nuevo?.id;

  function buscar(e: FormEvent) {
    e.preventDefault();
    irAlCatalogo();
  }

  return (
    <header className="relative isolate -mt-16 overflow-hidden">
      <picture>
        <source
          media="(min-width: 600px)"
          srcSet="/fotos/parlante-1200.webp 1200w, /fotos/parlante-1800.webp 1800w, /fotos/parlante-2400.webp 2400w"
          sizes="max(100vw, 80rem)"
        />
        <img
          src="/fotos/parlante-alto-1080.webp"
          srcSet="/fotos/parlante-alto-720.webp 720w, /fotos/parlante-alto-1080.webp 1080w"
          sizes="100vw"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-bottom min-[600px]:object-center"
        />
      </picture>
      <div className="sombra-entrada absolute inset-0 -z-10" />

      <div className="contenedor flex min-h-[max(44rem,165vw)] flex-col pb-6 pt-24 min-[600px]:min-h-[clamp(30rem,min(82svh,62vw),50rem)] min-[600px]:justify-center min-[600px]:pb-16 min-[600px]:pt-20">
        <div className="flex max-w-[40rem] flex-1 flex-col items-start min-[600px]:w-[56%] min-[600px]:flex-none">
          <h1 className="text-balance font-display text-[clamp(1.9rem,4.4vw,4.25rem)] leading-[1.04]">
            El ritmo que te mueve primero
          </h1>
          <p className="mt-4 text-lg min-[600px]:text-xl">{tienda.descripcion}.</p>

          {beats.length > 0 && (
            <>
              <form onSubmit={buscar} role="search" aria-label="Buscador de la portada" className="mt-7 flex w-full max-w-xl rounded-xl bg-hueso p-1.5 text-noche focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-acento">
                <IconoBuscar className="ml-3 h-5 w-5 shrink-0 self-center max-[600px]:hidden" />
                <input
                  type="search"
                  value={filtros.texto}
                  onChange={(e) => cambiarFiltros({ texto: e.target.value })}
                  aria-label="¿Qué beat buscas?"
                  placeholder="Nombre o género"
                  className="h-11 min-w-0 flex-1 bg-transparent px-3 outline-none placeholder:text-[#6b6060]"
                />
                <button className="boton boton-acento px-3.5 min-[360px]:px-5">Buscar</button>
              </form>

              <div role="group" aria-label="Beats por estilo" className="mt-4 flex flex-wrap gap-2">
                {generos.map((genero) => (
                  <button
                    key={genero}
                    onClick={() => {
                      cambiarFiltros({ ...sinFiltros, genero });
                      irAlCatalogo();
                    }}
                    className="rounded-full bg-noche/55 px-3 py-2 text-sm font-semibold min-[600px]:px-4 min-[600px]:text-[0.9375rem] transition-colors hover:bg-hueso hover:text-noche"
                  >
                    {genero}
                  </button>
                ))}
              </div>

              <button
                onClick={() => reproductor.alternar(nuevo, beats)}
                className="group mt-auto inline-flex items-center gap-3 rounded-full py-1 pr-4 text-left font-bold min-[600px]:mt-7"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-acento text-noche transition-[filter] group-hover:brightness-110">
                  {sonando ? <IconoPausa /> : <IconoPlay />}
                </span>
                {sonando ? "Pausar" : "Escuchar lo más nuevo"}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
