const pasos = [
  ["Escucha y elige", "Dale play, abre los precios y agrega la licencia que necesitas."],
  ["Haz el pedido", "Solo pide tu nombre y tu correo. No tienes que crear una cuenta."],
  ["Acuerda el pago", "El pedido se envía por WhatsApp, ya escrito, a quien vende."],
  ["Descarga", "Con el pago confirmado, tus archivos y tu contrato aparecen en la página de tu pedido."],
];

export default function ComoComprar() {
  return (
    <section id="comprar" className="contenedor grid gap-10 pt-20 sm:pt-28 md:grid-cols-2 md:gap-14 lg:gap-20">
      <div className="relative overflow-hidden rounded-2xl max-md:aspect-[3/2]">
        {/* eslint-disable-next-line @next/next/no-img-element -- ya viene en sus dos tamaños */}
        <img
          src="/fotos/pico-cerca-1400.webp"
          srcSet="/fotos/pico-cerca-700.webp 700w, /fotos/pico-cerca-1400.webp 1400w"
          sizes="(min-width: 768px) 46vw, 92vw"
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      </div>
      <div className="md:py-6">
        <h2 className="font-display text-3xl sm:text-[2.6rem]">Cómo comprar</h2>
        <ol className="mt-8 space-y-6">
          {pasos.map(([titulo, texto], i) => (
            <li key={titulo} className="grid grid-cols-[2.75rem_1fr]">
              <span aria-hidden="true" className="font-display text-2xl leading-none text-acento">
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl font-bold leading-tight">{titulo}</h3>
                <p className="mt-1 max-w-md text-hueso-suave">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
