import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Fetcher, R2Bucket } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Lo que la tienda tiene conectado en Cloudflare. Los nombres salen de
// wrangler.jsonc.
declare global {
  interface CloudflareEnv {
    ARCHIVOS?: R2Bucket;
    ASSETS?: Fetcher;
  }
}

// Fuera de Cloudflare (al compilar, o con "npm run dev" sin base) no hay nada
// conectado y devuelve null.
export function nube() {
  try {
    return getCloudflareContext();
  } catch {
    return null;
  }
}

// Lee un archivo de la carpeta "public", donde sea que esté corriendo la tienda.
export async function leerPublico(ruta: string): Promise<ArrayBuffer | null> {
  const publicos = nube()?.env.ASSETS;
  if (publicos) {
    const respuesta = await publicos.fetch(`https://tienda${ruta}`);
    if (respuesta.ok) return respuesta.arrayBuffer();
  }
  // En tu computador los archivos están en el disco.
  const datos = await readFile(join(process.cwd(), "public", ruta)).catch(() => null);
  return datos && new Uint8Array(datos).buffer;
}
