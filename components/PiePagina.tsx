import { enlaceWhatsApp, tienda } from "@/lib/tienda";

// Las fotos son de otras personas. Su licencia deja usarlas y retocarlas en un
// negocio, siempre que se diga quién las tomó.
const fotos = [
  ["Christian Reed", "https://www.flickr.com/photos/christianreed/2891498652"],
  ["Vancouver Film School", "https://www.flickr.com/photos/vancouverfilmschool/4285838467"],
];
const licenciaFotos = "https://creativecommons.org/licenses/by/2.0/deed.es";

// El cierre de la página. Solo lleva lo que no está en el menú: el contacto y
// el crédito de las fotos.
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
      <p className="w-full text-sm text-hueso-suave">
        Fotos retocadas de{" "}
        {fotos.map(([autor, enlace], i) => (
          <span key={enlace}>
            {i > 0 && " y "}
            <a href={enlace} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-hueso">
              {autor}
            </a>
          </span>
        ))}
        , con licencia{" "}
        <a href={licenciaFotos} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-hueso">
          CC BY 2.0
        </a>
        .
      </p>
    </footer>
  );
}
