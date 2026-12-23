import Link from "next/link";
import { nombreTienda } from "@/lib/tienda";

// Se muestra cuando alguien abre un enlace que no existe.
export default function NoEncontrada() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center">
      <h1 className="font-display text-5xl uppercase sm:text-6xl">
        Aquí no <span className="text-acento">suena</span> nada.
      </h1>
      <p className="text-lg text-hueso-suave">Esta página no existe o cambió de lugar.</p>
      <Link href="/" className="mt-4 rounded-lg bg-acento px-6 py-3 font-bold text-noche hover:brightness-110">
        Volver a {nombreTienda}
      </Link>
    </main>
  );
}
