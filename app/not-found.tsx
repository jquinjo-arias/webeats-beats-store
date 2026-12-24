import Link from "next/link";
import { nombreTienda } from "@/lib/tienda";

// Se muestra cuando alguien abre un enlace que no existe.
export default function NoEncontrada() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center">
      <h1 className="font-display text-3xl sm:text-5xl">Aquí no suena nada.</h1>
      <p className="text-lg text-hueso-suave">Esta página no existe o cambió de lugar.</p>
      <Link href="/" className="boton boton-acento mt-4 px-6 py-3">
        Volver a {nombreTienda}
      </Link>
    </main>
  );
}
