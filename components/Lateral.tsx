"use client";

import Link from "next/link";
import { useState } from "react";
import { tienda } from "@/lib/tienda";
import Dialogo from "./Dialogo";
import { IconoCerrar, IconoMenu } from "./Iconos";

type Props = {
  etiqueta: string; // cómo lo nombran los lectores de pantalla
  inicio?: string; // a dónde lleva el nombre de la tienda; sin esto es solo un texto
  children: React.ReactNode; // los botones, cada uno un <BotonLateral>
  pie: React.ReactNode; // lo que queda pegado abajo
  arriba?: React.ReactNode; // en celular reemplaza al pie, y va siempre a la vista
  className?: string;
};

// El menú de al lado. Lo usan la tienda y el panel.
// - En computador está siempre a la vista, con ícono y nombre.
// - En tablet es una franja angosta, con el nombre debajo del ícono.
// - En celular se abre con el botón de las tres rayas.
export default function Lateral({ etiqueta, inicio, children, pie, arriba, className = "" }: Props) {
  const [abierto, setAbierto] = useState(false);
  const marca = <Marca inicio={inicio} />;
  const botones = (
    <nav aria-label={etiqueta}>
      <ul className="space-y-1">{children}</ul>
    </nav>
  );

  return (
    <>
      <header className="menu sticky top-0 z-30 flex h-16 items-center px-2 md:hidden">
        <button onClick={() => setAbierto(true)} aria-label="Abrir el menú" aria-expanded={abierto} className="p-3">
          <IconoMenu className="h-6 w-6" />
        </button>
        {marca}
        <div className="ml-auto">{arriba}</div>
      </header>

      <aside className={`fixed inset-y-0 left-0 z-30 flex w-(--lateral) flex-col bg-lateral px-2 pb-3 pt-6 max-md:hidden xl:px-4 ${className}`}>
        <div className="mb-5 xl:mb-6 xl:px-3">{marca}</div>
        <div className="sin-barra -mx-1 min-h-0 flex-1 overflow-y-auto px-1">{botones}</div>
        <div className="pt-3">{pie}</div>
      </aside>

      {abierto && (
        <Dialogo titulo="titulo-menu" alCerrar={() => setAbierto(false)} className="desde-la-izquierda my-0 ml-0 mr-auto h-dvh max-h-none w-72 bg-lateral">
          {/* Al tocar cualquier botón, el menú se cierra solo. */}
          <div
            className="flex h-full flex-col px-4 pb-4 pt-3"
            onClick={(e) => {
              if ((e.target as Element).closest("a, button")) setAbierto(false);
            }}
          >
            <div className="mb-3 flex items-center justify-between pl-3">
              <h2 id="titulo-menu" className="sr-only">
                Menú
              </h2>
              {marca}
              <button aria-label="Cerrar el menú" className="p-2.5 text-hueso-suave hover:text-hueso">
                <IconoCerrar />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">{botones}</div>
            {!arriba && <div className="pt-3">{pie}</div>}
          </div>
        </Dialogo>
      )}
    </>
  );
}

function Marca({ inicio }: { inicio?: string }) {
  const clases = "flex py-1 font-display text-xl leading-none md:max-xl:flex-col md:max-xl:items-center md:max-xl:text-[0.9375rem]";
  const nombre = (
    <>
      <span>{tienda.nombre}</span>
      <span className="text-acento">{tienda.apellido}</span>
    </>
  );
  return inicio ? (
    <Link href={inicio} className={clases}>
      {nombre}
    </Link>
  ) : (
    <p className={clases}>{nombre}</p>
  );
}

type Boton = {
  icono: (props: { className?: string }) => React.ReactNode;
  texto: string;
  aqui?: boolean; // es donde está la persona ahora
  cantidad?: number;
  avisar?: boolean; // la cantidad pide atención
  href: string;
  alTocar?: () => void;
  aparte?: boolean; // deja un espacio antes
  prefetch?: false; // no cargar la página por adelantado
};

export function BotonLateral({ icono: Icono, texto, aqui, cantidad = 0, avisar, href, alTocar, aparte, prefetch }: Boton) {
  return (
    <li className={aparte ? "pt-5" : ""}>
      <Link
        href={href}
        prefetch={prefetch}
        onClick={alTocar}
        aria-current={aqui ? "page" : undefined}
        className={`boton-lateral ${aqui ? "bg-tarjeta-clara text-hueso" : "text-hueso-suave hover:bg-tarjeta hover:text-hueso"}`}
      >
        <Icono className={`h-6 w-6 shrink-0 ${aqui ? "text-acento" : ""}`} />
        <span className="xl:flex-1">{texto}</span>
        {cantidad > 0 && (
          <span className={`min-w-6 rounded-full px-1.5 text-center text-sm leading-6 tabular-nums max-xl:ml-auto md:max-xl:absolute md:max-xl:right-2 md:max-xl:top-1 md:max-xl:min-w-5 md:max-xl:px-1 md:max-xl:text-xs md:max-xl:leading-5 ${avisar ? "bg-acento font-bold text-noche" : "bg-tarjeta-clara text-hueso"}`}>
            {cantidad}
            {avisar && <span className="sr-only"> pendientes</span>}
          </span>
        )}
      </Link>
    </li>
  );
}
