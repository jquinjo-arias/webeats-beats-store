import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { esTipo, permisoParaSubir, TIPOS } from "@/lib/archivos";
import { leerSesion } from "@/lib/cuentas";

// Los archivos van directo del navegador al almacén. Aquí solo se da el
// permiso, y únicamente a quien ya entró al panel.
export async function POST(peticion: Request) {
  if (!(await leerSesion())) return Response.json({ error: "Vuelve a entrar al panel." }, { status: 401 });
  try {
    const body = (await peticion.json()) as HandleUploadPresignedBody;
    if (body.type !== "blob.generate-presigned-url") throw new Error("Petición desconocida.");
    const respuesta = await handleUploadPresigned({
      request: peticion,
      body,
      // Solo sirve para comprobar avisos de subida terminada, que no usamos.
      webhookPublicKey: "sin-avisos",
      getSignedToken: async (ruta, tipo) => {
        if (!esTipo(tipo) || !TIPOS[tipo].ruta.test(ruta)) throw new Error("Archivo no permitido.");
        return { token: await permisoParaSubir(tipo, ruta) };
      },
    });
    return Response.json(respuesta);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "No se pudo preparar la subida." }, { status: 400 });
  }
}
