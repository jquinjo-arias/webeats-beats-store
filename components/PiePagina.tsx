import { enlaceWhatsApp, tienda } from "@/lib/tienda";

// El cierre de la página. Solo lleva lo que no está en el menú: el contacto.
export default function PiePagina({ whatsapp }: { whatsapp: string }) {
  return (
    <footer className="contenedor mt-20 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pb-8 sm:mt-28">
      <p className="font-display text-[clamp(2.2rem,7.5vw,6.5rem)] leading-none">
        {tienda.nombre}
        <span className="text-acento">{tienda.apellido}</span>
      </p>
      {whatsapp && (
        <a
          href={enlaceWhatsApp(whatsapp, "Hola, quiero saber más sobre tus beats.")}
          target="_blank"
          rel="noopener noreferrer"
          className="py-2 text-lg underline underline-offset-4 hover:text-acento"
        >
          Escribir por WhatsApp
        </a>
      )}
    </footer>
  );
}
