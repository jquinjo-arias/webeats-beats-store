import MenuPanel from "@/components/panel/MenuPanel";
import { exigirSesion } from "@/lib/cuentas";
import { contarPendientes } from "@/lib/pedidos";

export default async function LayoutDentro({ children }: LayoutProps<"/panel">) {
  const { user } = await exigirSesion();
  return (
    <>
      <MenuPanel nombre={user.name} pendientes={await contarPendientes()} />
      <main className="al-lado-del-menu">
        <div className="contenedor max-w-6xl pb-20 pt-6 md:pt-10">{children}</div>
      </main>
    </>
  );
}
