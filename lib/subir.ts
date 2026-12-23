import { PEDAZO, type TipoArchivo } from "./tiposArchivo";

// Sube un archivo desde el navegador, pedazo por pedazo.
async function pedir(metodo: string, datos: Record<string, string>, cuerpo?: Blob | string) {
  for (let intento = 1; ; intento++) {
    const respuesta = await fetch(`/api/subir?${new URLSearchParams(datos)}`, { method: metodo, body: cuerpo }).catch(() => null);
    if (respuesta?.ok) return respuesta.json();
    // Un corte de internet o una falla del servidor se reintenta; un "no", no.
    const seguir = !respuesta || respuesta.status >= 500;
    if (!seguir || intento === 3) throw new Error(`Falló la subida (${respuesta?.status ?? "sin conexión"}).`);
    await new Promise((listo) => setTimeout(listo, intento * 1000));
  }
}

export async function subirArchivo(tipo: TipoArchivo, archivo: File, alAvanzar: (porcentaje: number) => void): Promise<string> {
  const { ruta, subida } = await pedir("POST", { tipo });
  const pedazos: unknown[] = [];
  for (let desde = 0; desde < archivo.size; desde += PEDAZO) {
    alAvanzar(Math.round((desde / archivo.size) * 100));
    const numero = String(pedazos.length + 1);
    pedazos.push(await pedir("PUT", { tipo, ruta, subida, numero }, archivo.slice(desde, desde + PEDAZO)));
  }
  return (await pedir("PATCH", { tipo, ruta, subida }, JSON.stringify(pedazos))).direccion;
}
