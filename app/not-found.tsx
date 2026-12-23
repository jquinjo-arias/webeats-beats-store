import Link from "next/link";
import { nombreTienda } from "@/lib/tienda";

// Se muestra cuando alguien abre un enlace que no existe.
export default function NoEncontrada() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center">
      <h1 className="text-4xl font-bold sm:text-5xl">
        Aquí no suena nada.
      </h1>
      <p className="text-lg">Esta página no existe o cambió de lugar.</p>
      <Link href="/" className="mt-4 bg-tinta px-6 py-3 font-semibold text-white hover:bg-naranja hover:text-tinta">
        Volver a {nombreTienda}
      </Link>
    </main>
  );
}
