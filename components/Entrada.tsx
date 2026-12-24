import type { Beat } from "@/lib/beats";
import { tienda } from "@/lib/tienda";
import LoMasNuevo from "./LoMasNuevo";

// Lo primero que se ve: el picó, el título y el beat más nuevo. No tiene
// botones para ir a otras partes: para eso está el menú.
//
// Hay dos fotos: en pantallas anchas el texto va al lado de los parlantes; en
// las demás, encima.
export default function Entrada({ nuevo }: { nuevo?: Beat }) {
  return (
    <header id="inicio" className="relative isolate overflow-hidden max-md:-mt-16">
      <picture>
        <source
          media="(min-width: 60rem)"
          srcSet="/fotos/pico-1200.webp 1200w, /fotos/pico-1700.webp 1700w, /fotos/pico-2200.webp 2200w"
          sizes="max(100vw - 6rem, 75rem)"
        />
        <img
          src="/fotos/pico-alto-1000.webp"
          srcSet="/fotos/pico-alto-700.webp 700w, /fotos/pico-alto-1000.webp 1000w"
          sizes="100vw"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-bottom min-[60rem]:object-[100%_85%]"
        />
      </picture>
      <div className="sombra-entrada absolute inset-0 -z-10" />

      <div className="contenedor flex min-h-[clamp(38rem,135vw,58rem)] flex-col justify-between gap-8 pb-5 pt-24 md:pt-12 min-[60rem]:min-h-[clamp(29rem,min(78svh,47vw),50rem)] min-[60rem]:pb-6">
        <div className="min-[60rem]:my-auto min-[60rem]:w-[46%]">
          <h1 className="text-balance font-display text-[clamp(1.6rem,8.4vw,4rem)] leading-[1.02] min-[60rem]:text-[clamp(2.25rem,calc((100vw-var(--lateral))*0.043),4.75rem)]">
            El ritmo que te mueve primero
          </h1>
          <p className="mt-4 text-lg md:text-xl">{tienda.descripcion}.</p>
        </div>
        {nuevo && <LoMasNuevo beat={nuevo} />}
      </div>
    </header>
  );
}
