import Link from "next/link";

type Props = { etiqueta: string; opciones: { ruta: string; texto: string; aqui: boolean }[] };

export default function Pestanas({ etiqueta, opciones }: Props) {
  return (
    <nav aria-label={etiqueta} className="flex flex-wrap gap-1.5 sm:gap-2">
      {opciones.map(({ ruta, texto, aqui }) => (
        <Link
          key={ruta}
          href={ruta}
          aria-current={aqui ? "page" : undefined}
          className={`rounded-lg px-2 py-1.5 text-[0.9375rem] font-bold sm:px-3 sm:text-base ${aqui ? "bg-hueso text-noche" : "bg-tarjeta text-hueso-suave hover:text-hueso"}`}
        >
          {texto}
        </Link>
      ))}
    </nav>
  );
}
