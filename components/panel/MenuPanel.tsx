"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { tienda } from "@/lib/tienda";

const enlaces = [
  ["/panel", "Beats"],
  ["/panel/ajustes", "Ajustes"],
  ["/panel/personas", "Personas"],
];

export default function MenuPanel({ nombre }: { nombre: string }) {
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
        <button onClick={salir} title={nombre} className="py-1 text-hueso-suave hover:text-hueso sm:order-last">
          Salir
        </button>
        <nav aria-label="Panel" className="-mx-3 flex w-full sm:mx-0 sm:w-auto sm:flex-1">
          {enlaces.map(([destino, texto]) => {
            const aqui = destino === "/panel" ? ruta === "/panel" || ruta.startsWith("/panel/beats") : ruta === destino;
            return (
              <Link
                key={destino}
                href={destino}
                aria-current={aqui ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 font-bold ${aqui ? "bg-tarjeta-clara text-hueso" : "text-hueso-suave hover:text-hueso"}`}
              >
                {texto}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
