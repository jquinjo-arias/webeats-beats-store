"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { tienda } from "@/lib/tienda";

const enlaces = [
  ["/panel", "Beats"],
  ["/panel/pedidos", "Pedidos"],
  ["/panel/ofertas", "Ofertas"],
  ["/panel/contactos", "Contactos"],
  ["/panel/estadisticas", "Estadísticas"],
  ["/panel/ajustes", "Ajustes"],
  ["/panel/personas", "Personas"],
];

export default function MenuPanel({ nombre, pendientes }: { nombre: string; pendientes: number }) {
  const ruta = usePathname();
  const router = useRouter();

  async function salir() {
    await fetch("/api/auth/sign-out", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    router.replace("/panel/entrar");
    router.refresh(); // olvida las páginas del panel ya cargadas
  }

  return (
    <header className="bg-tarjeta">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3">
        <Link href="/" prefetch={false} className="py-1 font-display text-lg">
          {tienda.nombre}
          <span className="text-acento">{tienda.apellido}</span>
        </Link>
        <button onClick={salir} title={nombre} className="py-1 text-hueso-suave hover:text-hueso">
          Salir
        </button>
        <nav aria-label="Panel" className="-mx-3 flex w-full flex-wrap">
          {enlaces.map(([destino, texto]) => {
            const aqui = destino === "/panel" ? ruta === "/panel" || ruta.startsWith("/panel/beats") : ruta.startsWith(destino);
            return (
              <Link
                key={destino}
                href={destino}
                aria-current={aqui ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 font-bold ${aqui ? "bg-tarjeta-clara text-hueso" : "text-hueso-suave hover:text-hueso"}`}
              >
                {texto}
                {destino === "/panel/pedidos" && pendientes > 0 && (
                  <span className="ml-1.5 rounded-full bg-acento px-2 py-0.5 text-sm text-noche">
                    {pendientes}
                    <span className="sr-only"> pendientes</span>
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
