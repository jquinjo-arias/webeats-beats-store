import { notFound } from "next/navigation";
import FormularioBeat from "@/components/panel/FormularioBeat";
import { leerAjustes } from "@/lib/catalogo";
import { exigirSesion } from "@/lib/cuentas";
import { leerTodos } from "@/lib/panel";

// Sirve para subir (/panel/beats/nuevo) y para editar (/panel/beats/tambo).
export default async function PaginaFormulario({ params }: PageProps<"/panel/beats/[id]">) {
  await exigirSesion();
  const { id } = await params;
  const [beats, ajustes] = await Promise.all([leerTodos(), leerAjustes()]);
  const beat = beats.find((otro) => otro.id === id);
  if (!beat && id !== "nuevo") notFound();
  return <FormularioBeat beat={beat} generos={[...new Set(beats.map(({ genero }) => genero))].sort()} habituales={ajustes} />;
}
