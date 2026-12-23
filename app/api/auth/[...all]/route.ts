import { obtenerCuentas, panelListo } from "@/lib/cuentas";

// Entrar y salir del panel. Lo atiende Better Auth.
async function atender(peticion: Request) {
  if (!panelListo) return new Response(null, { status: 404 });
  return obtenerCuentas().handler(peticion);
}

export { atender as GET, atender as POST };
