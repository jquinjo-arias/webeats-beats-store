import { empezarSubida, esTipo, subirPedazo, terminarSubida } from "@/lib/archivos";
import { leerSesion } from "@/lib/cuentas";
import type { TipoArchivo } from "@/lib/tiposArchivo";

// Recibe los archivos del panel, solo de quien ya entró. Son tres pasos:
// POST empieza, PUT recibe cada pedazo y PATCH los une.
type Paso = (tipo: TipoArchivo, dato: (nombre: string) => string, peticion: Request) => Promise<unknown>;

const paso = (hacer: Paso) => async (peticion: Request) => {
  if (!(await leerSesion())) return Response.json({ error: "Vuelve a entrar al panel." }, { status: 401 });
  const datos = new URL(peticion.url).searchParams;
  const tipo = datos.get("tipo");
  if (!esTipo(tipo)) return Response.json({ error: "Archivo no permitido." }, { status: 400 });
  try {
    return Response.json(await hacer(tipo, (nombre) => datos.get(nombre) ?? "", peticion));
  } catch (error) {
    console.error(error);
    return Response.json({ error: "No se pudo subir." }, { status: 500 });
  }
};

export const POST = paso((tipo) => empezarSubida(tipo));

export const PUT = paso(async (tipo, dato, peticion) =>
  subirPedazo(tipo, dato("ruta"), dato("subida"), Number(dato("numero")), await peticion.arrayBuffer()),
);

export const PATCH = paso(async (tipo, dato, peticion) => ({
  direccion: await terminarSubida(tipo, dato("ruta"), dato("subida"), await peticion.json()),
}));
