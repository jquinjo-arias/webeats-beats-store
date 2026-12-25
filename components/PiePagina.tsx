import Link from "next/link";
import { REDES, type Contacto } from "@/lib/redes";
import { enlaceWhatsApp, tienda } from "@/lib/tienda";

type Props = { contacto: Contacto; conTerminos: boolean };

// El cierre de la página. Solo lleva lo que no está en el menú. El contacto,
// las redes y los términos se llenan en los ajustes del panel, y lo que esté
// vacío no aparece.
export default function PiePagina({ contacto, conTerminos }: Props) {
  const { whatsapp, correo } = contacto;
  const grupos = [
    {
      titulo: "Contacto",
      enlaces: [
        whatsapp && { nombre: "WhatsApp", destino: enlaceWhatsApp(whatsapp, "Hola, quiero saber más sobre tus beats.") },
        correo && { nombre: correo, destino: `mailto:${correo}` },
      ].filter((enlace) => !!enlace),
    },
    {
      titulo: "Redes",
      enlaces: REDES.filter(({ clave }) => contacto[clave]).map(({ clave, nombre, base }) => ({ nombre, destino: base + contacto[clave] })),
    },
  ].filter(({ enlaces }) => enlaces.length > 0);

  return (
    <footer className="mt-20 bg-lateral sm:mt-28">
      <div className="contenedor py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-10">
          <p className="font-display text-[clamp(2.2rem,6.4vw,6rem)] leading-none">
            {tienda.nombre}
            <span className="text-acento">{tienda.apellido}</span>
          </p>
          {grupos.length > 0 && (
            <div className="flex flex-wrap gap-x-14 gap-y-8 self-start">
              {grupos.map(({ titulo, enlaces }) => (
                <div key={titulo}>
                  <h2 className="text-hueso-suave">{titulo}</h2>
                  <ul className="mt-1">
                    {enlaces.map(({ nombre, destino }) => (
                      <li key={destino}>
                        <a
                          href={destino}
                          target={destino.startsWith("mailto:") ? undefined : "_blank"}
                          rel="noopener noreferrer"
                          className="inline-block py-1.5 text-lg font-bold underline-offset-4 wrap-anywhere hover:text-acento hover:underline"
                        >
                          {nombre}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="mt-8 flex flex-wrap gap-x-6 text-[0.9375rem] text-hueso-suave">
          {conTerminos && (
            <Link href="/terminos" className="py-1.5 underline-offset-4 hover:text-hueso hover:underline">
              Términos de venta
            </Link>
          )}
          <Link href="/creditos" className="py-1.5 underline-offset-4 hover:text-hueso hover:underline">
            Créditos de las fotos
          </Link>
        </p>
      </div>
    </footer>
  );
}
