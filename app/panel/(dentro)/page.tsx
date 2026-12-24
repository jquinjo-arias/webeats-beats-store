import Link from "next/link";
import Encabezado from "@/components/panel/Encabezado";
import FilaPanel from "@/components/panel/FilaPanel";
import { exigirSesion } from "@/lib/cuentas";
import { leerEstadisticas } from "@/lib/estadisticas";
import { leerTodos } from "@/lib/panel";
import { contarPendientes } from "@/lib/pedidos";
import { formatoPrecio } from "@/lib/tienda";

export default async function PaginaPanel() {
  await exigirSesion();
  const [beats, pendientes, { puntos }] = await Promise.all([leerTodos(), contarPendientes(), leerEstadisticas(30)]);
  const sumar = (dato: "dinero" | "escuchas") => puntos.reduce((suma, punto) => suma + punto[dato], 0);

  const resumen = [
    ["Pedidos por cobrar", String(pendientes)],
    ["Ventas en 30 días", formatoPrecio(sumar("dinero"))],
    ["Escuchas en 30 días", sumar("escuchas").toLocaleString("es-CO")],
  ];

  return (
    <>
      <Encabezado titulo="Beats">
        <Link href="/panel/beats/nuevo" className="boton boton-acento px-5 py-2.5">
          Subir beat
        </Link>
      </Encabezado>

      <dl className="mb-9 grid gap-x-8 gap-y-3 rounded-2xl bg-tarjeta p-5 sm:grid-cols-3 sm:p-6">
        {resumen.map(([titulo, valor]) => (
          <div key={titulo} className="flex items-baseline justify-between gap-3 sm:block">
            <dt className="text-[0.9375rem] text-hueso-suave">{titulo}</dt>
            <dd className="text-xl font-bold sm:mt-1 sm:text-[1.75rem] sm:leading-tight">{valor}</dd>
          </div>
        ))}
      </dl>

      {beats.length === 0 ? (
        <p className="text-lg text-hueso-suave">Todavía no hay beats. Sube el primero.</p>
      ) : (
        <ul>
          {beats.map(({ id, nombre, portada, genero, bpm, picos, publicado, archivo_mp3, archivo_wav, precio_mp3, precio_wav, precio_exclusiva, vendido }) => {
            // El WAV hace falta para vender WAV o la exclusiva.
            const falta = [
              precio_mp3 !== null && !archivo_mp3 && "el MP3 completo",
              (precio_wav !== null || precio_exclusiva !== null) && !archivo_wav && "el WAV",
            ].filter((parte) => parte !== false);
            const precios = [precio_mp3, precio_wav, precio_exclusiva].filter((precio) => precio !== null);
            return (
              <FilaPanel
                key={id}
                id={id}
                nombre={nombre}
                portada={portada}
                picos={picos}
                precio={precios.length > 0 ? `Desde ${formatoPrecio(Math.min(...precios))}` : ""}
                publicado={publicado}
                vendido={vendido}
                detalle={`${genero}, ${bpm} BPM`}
                falta={falta.join(" y ")}
              />
            );
          })}
        </ul>
      )}
    </>
  );
}
