"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { cambiarPublicado } from "@/app/panel/acciones";
import OndaQuieta from "../OndaQuieta";
import Portada from "../Portada";

type Props = {
  id: string;
  nombre: string;
  portada: string;
  detalle: string;
  picos: number[];
  precio: string;
  publicado: boolean;
  vendido: boolean;
  falta: string; // los archivos que todavía no se han subido
};

export default function FilaPanel({ id, nombre, portada, detalle, picos, precio, publicado, vendido, falta }: Props) {
  // Cambia al tocar, sin esperar al servidor. Si falla, vuelve a como estaba.
  const [visible, setVisible] = useOptimistic(publicado);
  const [, empezar] = useTransition();

  function cambiar() {
    empezar(async () => {
      setVisible(!visible);
      await cambiarPublicado(id, !visible);
    });
  }

  return (
    <li className="-mx-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 rounded-xl px-2 py-2 transition-colors hover:bg-tarjeta lg:grid-cols-[4.25rem_minmax(0,1.1fr)_minmax(0,1fr)_9rem_10rem] lg:gap-x-6">
      <Portada tipo={portada} className={`w-14 rounded-lg sm:w-[4.25rem] ${visible ? "" : "opacity-40"}`} />
      <div className="min-w-0">
        <h2 className="text-lg font-bold leading-tight">
          <Link href={`/panel/beats/${id}`} className="underline-offset-4 hover:underline">
            {nombre}
          </Link>
        </h2>
        <p className="mt-0.5 text-[0.9375rem] text-hueso-suave">{detalle}</p>
        {falta && <p className="text-[0.9375rem] text-acento">Falta subir {falta}</p>}
      </div>
      <OndaQuieta picos={picos} className={`hidden h-9 w-full lg:block ${visible ? "text-hueso/45" : "text-hueso/15"}`} />
      <p className="hidden whitespace-nowrap text-right tabular-nums lg:block">{precio}</p>
      {vendido ? (
        <p className="text-right text-[0.9375rem] text-hueso-suave">Exclusiva vendida</p>
      ) : (
        <label className="flex cursor-pointer items-center justify-end gap-2.5 py-2">
          <span className="hidden text-[0.9375rem] text-hueso-suave sm:inline">{visible ? "En la tienda" : "Oculto"}</span>
          <input type="checkbox" role="switch" checked={visible} onChange={cambiar} aria-label={`Mostrar ${nombre} en la tienda`} className="interruptor" />
        </label>
      )}
    </li>
  );
}
