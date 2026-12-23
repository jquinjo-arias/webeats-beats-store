import Link from "next/link";

type Props = { etiqueta: string; opciones: { ruta: string; texto: string; aqui: boolean }[] };

export default function Pestanas({ etiqueta, opciones }: Props) {
  return (
    <nav aria-label={etiqueta} className="flex flex-wrap gap-2">
      {opciones.map(({ ruta, texto, aqui }) => (
        <Link
          key={ruta}
          href={ruta}
          aria-current={aqui ? "page" : undefined}
          className={`rounded-lg px-3 py-1.5 font-bold ${aqui ? "bg-hueso text-noche" : "bg-tarjeta text-hueso-suave hover:text-hueso"}`}
        >
          {texto}
        </Link>
      ))}
    </nav>
  );
}
