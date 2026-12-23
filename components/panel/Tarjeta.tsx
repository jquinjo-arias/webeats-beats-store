import Link from "next/link";
import { tienda } from "@/lib/tienda";

export default function Tarjeta({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      <Link href="/" className="mb-8 font-display text-xl">
        {tienda.nombre}
        <span className="text-acento">{tienda.apellido}</span>
      </Link>
      <div className="w-full max-w-sm rounded-2xl bg-tarjeta p-6 sm:p-8">
        <h1 className="mb-5 text-2xl font-bold">{titulo}</h1>
        {children}
      </div>
    </main>
  );
}
