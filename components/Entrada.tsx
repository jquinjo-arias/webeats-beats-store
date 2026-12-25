import { tienda } from "@/lib/tienda";

// Lo primero que se ve: la foto y el título. No tiene botones: el catálogo
// empieza justo debajo y para lo demás está el menú.
//
// Es la misma foto con dos recortes: uno ancho y otro alto para el celular.
// Quién la tomó está en lib/creditos.ts: su licencia pide dar el crédito.
export default function Entrada() {
  return (
    <header id="inicio" className="relative isolate overflow-hidden max-md:-mt-16">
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
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_30%]"
        />
      </picture>
      <div className="sombra-entrada absolute inset-0 -z-10" />

      <div className="contenedor flex min-h-[clamp(25rem,112vw,34rem)] flex-col justify-end pb-6 pt-24 md:min-h-[32rem] min-[60rem]:min-h-[clamp(26rem,min(64svh,42vw),44rem)]">
        <h1 className="max-w-[11.5em] text-balance font-display text-[clamp(1.6rem,8.6vw,4rem)] leading-none min-[60rem]:text-[clamp(2.75rem,calc((100vw-var(--lateral))*0.054),5.5rem)]">
          El ritmo que te mueve primero
        </h1>
        <p className="mt-3 text-lg md:text-xl">{tienda.descripcion}.</p>
      </div>
    </header>
  );
}
