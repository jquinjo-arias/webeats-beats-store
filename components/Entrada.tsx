import type { Beat } from "@/lib/beats";
import { tienda } from "@/lib/tienda";
import LoMasNuevo from "./LoMasNuevo";

// Lo primero que se ve: la foto, el título y el beat más nuevo. No tiene
// botones para ir a otras partes: para eso está el menú.
//
// Es la misma foto con dos recortes: uno ancho y otro alto para el celular.
// Quién la tomó está en PiePagina.tsx: su licencia pide dar el crédito.
export default function Entrada({ nuevo }: { nuevo?: Beat }) {
  return (
    <header id="inicio" className="relative isolate max-md:-mt-16">
      <div className="absolute inset-x-0 bottom-24 top-0 -z-10 overflow-hidden min-[60rem]:bottom-12">
        <picture>
          <source
            media="(min-width: 48rem)"
            srcSet="/fotos/teclado-1000.webp 1000w, /fotos/teclado-1700.webp 1700w"
            sizes="calc(100vw - 6rem)"
          />
          <img
            src="/fotos/teclado-alto-960.webp"
            srcSet="/fotos/teclado-alto-600.webp 600w, /fotos/teclado-alto-960.webp 960w"
            sizes="100vw"
            alt=""
            fetchPriority="high"
            className="h-full w-full object-cover object-[50%_30%]"
          />
        </picture>
        <div className="sombra-entrada absolute inset-0" />
      </div>

      <div className="contenedor flex min-h-[clamp(36rem,150vw,46rem)] flex-col justify-end gap-7 pb-4 pt-24 md:min-h-[42rem] md:pt-40 min-[60rem]:min-h-[clamp(34rem,min(84svh,56vw),56rem)] min-[60rem]:gap-8">
        <div>
          <h1 className="max-w-[11.5em] text-balance font-display text-[clamp(1.6rem,8.6vw,4rem)] leading-none min-[60rem]:text-[clamp(2.75rem,calc((100vw-var(--lateral))*0.054),5.5rem)]">
            El ritmo que te mueve primero
          </h1>
          <p className="mt-3 text-lg md:text-xl">{tienda.descripcion}.</p>
        </div>
        {nuevo && <LoMasNuevo beat={nuevo} />}
      </div>
    </header>
  );
}
