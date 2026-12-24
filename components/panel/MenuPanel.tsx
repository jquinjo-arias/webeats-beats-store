"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  IconoAjustes,
  IconoContactos,
  IconoEstadisticas,
  IconoNota,
  IconoOfertas,
  IconoPedidos,
  IconoPersonas,
  IconoSalir,
  IconoTienda,
} from "../Iconos";
import Lateral, { BotonLateral } from "../Lateral";

const enlaces = [
  ["/panel", "Beats", IconoNota],
  ["/panel/pedidos", "Pedidos", IconoPedidos],
  ["/panel/ofertas", "Ofertas", IconoOfertas],
  ["/panel/contactos", "Contactos", IconoContactos],
  ["/panel/estadisticas", "Estadísticas", IconoEstadisticas],
  ["/panel/ajustes", "Ajustes", IconoAjustes],
  ["/panel/personas", "Personas", IconoPersonas],
  ["/", "Ver la tienda", IconoTienda],
] as const;

export default function MenuPanel({ nombre, pendientes }: { nombre: string; pendientes: number }) {
  const ruta = usePathname();
  const router = useRouter();

  async function salir() {
    await fetch("/api/auth/sign-out", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    router.replace("/panel/entrar");
    router.refresh(); // olvida las páginas del panel ya cargadas
  }

  const estaEn = (destino: string) =>
    destino === "/panel" ? ruta === destino || ruta.startsWith("/panel/beats") : destino !== "/" && ruta.startsWith(destino);

  return (
    <Lateral
      etiqueta="Panel"
      pie={
        <>
          <p className="truncate px-3 pb-1 text-[0.9375rem] text-hueso-suave md:max-xl:hidden">{nombre}</p>
          <button onClick={salir} className="boton-lateral w-full text-hueso-suave hover:bg-tarjeta hover:text-hueso">
            <IconoSalir className="h-6 w-6 shrink-0" />
            Salir
          </button>
        </>
      }
    >
      {enlaces.map(([destino, texto, icono]) => (
        <BotonLateral
          key={destino}
          href={destino}
          texto={texto}
          icono={icono}
          aqui={estaEn(destino)}
          cantidad={destino === "/panel/pedidos" ? pendientes : 0}
          avisar
          prefetch={destino === "/" ? false : undefined}
          aparte={destino === "/panel/ajustes"}
        />
      ))}
    </Lateral>
  );
}
