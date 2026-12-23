"use client";

import { useState } from "react";
import { formatoPrecio } from "@/lib/tienda";

type Dato = { dia: string; valor: number };
type Props = { titulo: string; datos: Dato[]; dinero?: boolean; semanal: boolean };

const fecha = (dia: string) =>
  new Date(`${dia}T12:00:00Z`).toLocaleDateString("es-CO", { day: "numeric", month: "short", timeZone: "UTC" });

// Una gráfica de barras por día o por semana. Al pasar por una barra, arriba
// se lee su valor. Abajo están los mismos números en una tabla.
export default function Columnas({ titulo, datos, dinero = false, semanal }: Props) {
  const [elegido, setElegido] = useState<number | null>(null);
  const mayor = Math.max(...datos.map(({ valor }) => valor), 1);
  const total = datos.reduce((suma, { valor }) => suma + valor, 0);
  const texto = (valor: number) => (dinero ? formatoPrecio(valor) : valor.toLocaleString("es-CO"));
  const cuando = (dia: string) => (semanal ? `Semana del ${fecha(dia)}` : fecha(dia));
  const dato = elegido === null ? null : datos[elegido];

  return (
    <section className="rounded-2xl bg-tarjeta p-5">
      <h2 className="font-bold">{titulo}</h2>
      <p className="mt-1 text-3xl font-bold">{texto(dato?.valor ?? total)}</p>
      <p className="text-[0.9375rem] text-hueso-suave">{dato ? cuando(dato.dia) : "En total"}</p>
      <div aria-hidden="true" onPointerLeave={() => setElegido(null)} className="mt-4 flex h-32 items-end border-b border-hueso-suave/40">
        {datos.map(({ dia, valor }, i) => (
          <div key={dia} onPointerEnter={() => setElegido(i)} onPointerDown={() => setElegido(i)} className="flex h-full min-w-0 flex-1 items-end justify-center px-px">
            {valor > 0 && (
              <div
                style={{ height: `${Math.max((valor / mayor) * 100, 3)}%` }}
                className={`w-full max-w-6 rounded-t bg-acento ${elegido === null || elegido === i ? "" : "opacity-45"}`}
              />
            )}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1.5 flex justify-between text-sm text-hueso-suave">
        <span>{fecha(datos[0].dia)}</span>
        <span>{semanal ? "Esta semana" : "Hoy"}</span>
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer text-[0.9375rem] text-hueso-suave hover:text-hueso">Ver los números</summary>
        <table className="mt-2 w-full text-[0.9375rem] tabular-nums">
          <thead className="sr-only">
            <tr>
              <th>{semanal ? "Semana" : "Día"}</th>
              <th>{titulo}</th>
            </tr>
          </thead>
          <tbody>
            {datos.toReversed().map(({ dia, valor }) => (
              <tr key={dia}>
                <td className="py-0.5">{cuando(dia)}</td>
                <td className="py-0.5 text-right">{texto(valor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
