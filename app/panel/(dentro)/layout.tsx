import MenuPanel from "@/components/panel/MenuPanel";
import { exigirSesion } from "@/lib/cuentas";

export default async function LayoutDentro({ children }: LayoutProps<"/panel">) {
  const { user } = await exigirSesion();
  return (
    <>
      <MenuPanel nombre={user.name} />
      <main className="mx-auto max-w-4xl px-5 pb-20 pt-6 sm:pt-10">{children}</main>
    </>
  );
}
