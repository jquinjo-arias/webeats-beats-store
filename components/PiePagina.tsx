import Link from "next/link";
import { enlaceWhatsApp, tienda } from "@/lib/tienda";

export default function PiePagina({ whatsapp }: { whatsapp: string }) {
  return (
    <footer className="contenedor mt-20 pb-8 sm:mt-28">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <p className="font-display text-[clamp(2.2rem,7.5vw,6.5rem)] leading-none">
          {tienda.nombre}
          <span className="text-acento">{tienda.apellido}</span>
        </p>
        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 text-hueso-suave [&_a]:py-2 [&_a]:underline-offset-4 [&_a:hover]:text-hueso [&_a:hover]:underline">
          <Link href="/#catalogo">Beats</Link>
          <Link href="/#licencias">Precios</Link>
          <Link href="/#comprar">Cómo comprar</Link>
          {whatsapp && (
            <a href={enlaceWhatsApp(whatsapp, "Hola, quiero saber más sobre tus beats.")} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          )}
        </nav>
      </div>
    </footer>
  );
}
