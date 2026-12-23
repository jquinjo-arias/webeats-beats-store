import "server-only";
import { del, issueSignedToken, presignUrl } from "@vercel/blob";

// Hay dos almacenes: uno público para lo que se ve y se oye en la tienda, y
// uno privado para los beats completos. En Vercel, BLOB_READ_WRITE_TOKEN es del
// público (mosar-muestras) y COMPLETOS_STORE_ID, del privado (mosar-completos).
const ALMACENES = {
  public: { token: process.env.BLOB_READ_WRITE_TOKEN, storeId: undefined },
  private: { token: process.env.COMPLETOS_READ_WRITE_TOKEN, storeId: process.env.COMPLETOS_STORE_ID },
};

const MB = 1024 * 1024;

export const TIPOS = {
  muestra: { acceso: "public", ruta: /^muestras\/[a-z0-9-]+\.mp3$/, contenido: "audio/mpeg", maximo: 20 * MB },
  portada: { acceso: "public", ruta: /^portadas\/[a-z0-9-]+\.jpg$/, contenido: "image/jpeg", maximo: 5 * MB },
  mp3: { acceso: "private", ruta: /^completos\/[a-z0-9-]+\.mp3$/, contenido: "audio/mpeg", maximo: 50 * MB },
  wav: { acceso: "private", ruta: /^completos\/[a-z0-9-]+\.wav$/, contenido: "audio/wav", maximo: 300 * MB },
} as const;

export type TipoArchivo = keyof typeof TIPOS;

export function esTipo(tipo: string | null): tipo is TipoArchivo {
  return tipo !== null && Object.hasOwn(TIPOS, tipo);
}

function credencial(acceso: "public" | "private") {
  const { token, storeId } = ALMACENES[acceso];
  if (!token && !storeId) throw new Error("Falta conectar el almacén de archivos.");
  return token ? { token } : { storeId };
}

// Permiso para subir un solo archivo, de un solo tipo, durante una hora.
export function permisoParaSubir(tipo: TipoArchivo, ruta: string) {
  const { acceso, contenido, maximo } = TIPOS[tipo];
  return issueSignedToken({
    ...credencial(acceso),
    pathname: ruta,
    operations: ["put"],
    allowedContentTypes: [contenido],
    maximumSizeInBytes: maximo,
  });
}

// Enlace para descargar un beat completo. Deja de servir a los 5 minutos.
export async function enlacePrivado(ruta: string) {
  const vence = Date.now() + 5 * 60 * 1000;
  const permiso = await issueSignedToken({
    ...credencial("private"),
    pathname: ruta,
    operations: ["get"],
    validUntil: vence,
  });
  return (await presignUrl(permiso, { access: "private", operation: "get", pathname: ruta })).presignedUrl;
}

export const esPublico = (direccion: string) =>
  /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/(muestras|portadas)\/[\w.-]+$/.test(direccion);

// Borra lo que ya no se usa. Si falla solo sobra un archivo, así que se anota
// y se sigue.
export async function borrarArchivos(rutas: (string | null)[]) {
  const publicos = rutas.filter((ruta) => ruta !== null).filter(esPublico);
  const privados = rutas.filter((ruta) => ruta !== null).filter((ruta) => ruta.startsWith("completos/"));
  try {
    if (publicos.length) await del(publicos, credencial("public"));
    if (privados.length) await del(privados, credencial("private"));
  } catch (error) {
    console.error("No se pudieron borrar archivos", error);
  }
}
