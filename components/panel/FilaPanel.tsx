"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { cambiarPublicado } from "@/app/panel/acciones";
import Portada from "../Portada";

type Props = { id: string; nombre: string; portada: string; detalle: string; publicado: boolean; vendido: boolean; falta: string };

export default function FilaPanel({ id, nombre, portada, detalle, publicado, vendido, falta }: Props) {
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
    <li className="-mx-2.5 flex items-center gap-3 rounded-xl p-2.5 hover:bg-tarjeta/70 sm:gap-4">
      <Portada tipo={portada} className={`w-14 rounded-lg ${visible ? "" : "opacity-40"}`} />
      <div className="min-w-0 flex-1">
        <h2 className="font-bold leading-tight">
          <Link href={`/panel/beats/${id}`} className="underline-offset-4 hover:underline">
            {nombre}
          </Link>
        </h2>
        <p className="text-[0.9375rem] text-hueso-suave">{detalle}</p>
        {falta && <p className="text-[0.9375rem] text-acento">Falta subir {falta}</p>}
      </div>
      {vendido ? <span className="shrink-0 text-[0.9375rem] text-hueso-suave">Exclusiva vendida</span> : <label className="flex cursor-pointer items-center gap-2.5 py-2">
        <span className="hidden text-[0.9375rem] text-hueso-suave sm:inline">{visible ? "En la tienda" : "Oculto"}</span>
        <input type="checkbox" role="switch" checked={visible} onChange={cambiar} aria-label={`Mostrar ${nombre} en la tienda`} className="interruptor" />
      </label>}
    </li>
  );
}
