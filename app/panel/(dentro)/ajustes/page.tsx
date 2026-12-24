import Encabezado from "@/components/panel/Encabezado";
import FormularioAjustes from "@/components/panel/FormularioAjustes";
import MarcaDeVoz from "@/components/panel/MarcaDeVoz";
import { leerAjustes } from "@/lib/catalogo";
import { exigirSesion } from "@/lib/cuentas";

export default async function PaginaAjustes() {
  await exigirSesion();
  const ajustes = await leerAjustes();
  return (
    <>
      <Encabezado titulo="Ajustes" />
      <FormularioAjustes ajustes={ajustes} />
      <MarcaDeVoz marca={ajustes.marca} cada={ajustes.marca_cada} />
    </>
  );
}
