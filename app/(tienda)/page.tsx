import Catalogo from "@/components/Catalogo";
import ComoComprar from "@/components/ComoComprar";
import Entrada from "@/components/Entrada";
import SeccionLicencias from "@/components/SeccionLicencias";
import { leerAjustes, leerBeats } from "@/lib/catalogo";

export default async function Inicio() {
  const [beats, { combo }] = await Promise.all([leerBeats(), leerAjustes()]);
  return (
    <main>
      <Entrada nuevo={beats[0]} />
      <Catalogo />
      <SeccionLicencias beats={beats} combo={Number(combo)} />
      <ComoComprar />
    </main>
  );
}
