import { redirect } from "next/navigation";
import FormularioEntrar from "@/components/panel/FormularioEntrar";
import Tarjeta from "@/components/panel/Tarjeta";
import { leerSesion, panelListo } from "@/lib/cuentas";

export const dynamic = "force-dynamic";

export default async function PaginaEntrar() {
  if (await leerSesion()) redirect("/panel");
  return (
    <Tarjeta titulo="Entrar al panel">
      {panelListo ? (
        <FormularioEntrar />
      ) : (
        <p className="text-hueso-suave">El panel todavía no está conectado a su base de datos.</p>
      )}
    </Tarjeta>
  );
}
