import type { Metadata } from "next";
import Link from "next/link";
import FormularioCuenta from "@/components/panel/FormularioCuenta";
import Tarjeta from "@/components/panel/Tarjeta";
import { invitacionSirve, panelListo } from "@/lib/cuentas";

// El enlace es secreto: que no viaje a otras páginas.
export const metadata: Metadata = { referrer: "no-referrer" };

export default async function PaginaInvitacion({ params }: PageProps<"/panel/invitacion/[codigo]">) {
  const { codigo } = await params;
  if (!panelListo || !(await invitacionSirve(codigo))) {
    return (
      <Tarjeta titulo="Esta invitación no sirve">
        <p className="text-hueso-suave">Ya se usó o venció. Pide otra a quien te la envió.</p>
        <Link href="/panel/entrar" className="boton mt-5 block">
          Ya tengo cuenta
        </Link>
      </Tarjeta>
    );
  }
  return (
    <Tarjeta titulo="Crea tu cuenta">
      <FormularioCuenta codigo={codigo} />
    </Tarjeta>
  );
}
