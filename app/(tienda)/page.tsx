import Catalogo from "@/components/Catalogo";
import SeccionLicencias from "@/components/SeccionLicencias";
import { leerAjustes, leerBeats } from "@/lib/catalogo";
import { tienda } from "@/lib/tienda";

export default async function Inicio() {
  const [beats, { combo }] = await Promise.all([leerBeats(), leerAjustes()]);
  return (
    <main>
      <header className="contenedor pb-6 pt-8 md:pt-12 xl:pb-5 xl:pt-5">
        <h1 className="text-balance font-display text-3xl leading-tight sm:text-[2.6rem] xl:text-5xl 2xl:text-6xl">
          El ritmo que te mueve primero
        </h1>
        <p className="mt-2 text-lg text-hueso-suave">{tienda.descripcion}</p>
      </header>

      {/* En pantallas grandes, las licencias van al lado de los beats. */}
      <div className="contenedor xl:grid xl:grid-cols-[1fr_20rem] xl:items-start xl:gap-12 2xl:grid-cols-[1fr_24rem] 2xl:gap-20">
        <Catalogo />
        <SeccionLicencias beats={beats} combo={Number(combo)} />
      </div>
    </main>
  );
}
