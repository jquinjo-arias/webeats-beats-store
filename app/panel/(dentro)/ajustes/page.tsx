import FormularioAjustes from "@/components/panel/FormularioAjustes";
import { leerAjustes } from "@/lib/catalogo";
import { exigirSesion } from "@/lib/cuentas";

export default async function PaginaAjustes() {
  await exigirSesion();
  return (
    <>
      <h1 className="mb-6 font-display text-3xl">Ajustes</h1>
      <FormularioAjustes ajustes={await leerAjustes()} />
    </>
  );
}
