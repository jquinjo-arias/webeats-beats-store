import "server-only";
import { cache } from "react";
import { consultar, hayBase } from "./base";
import { aBeat, type FilaBase } from "./beats";
import { CONDICIONES } from "./contrato";
import ejemplos from "./ejemplos.json";

// Los beats publicados, del más nuevo al más viejo. Sin base de datos
// conectada muestra los de ejemplo, para poder trabajar en la tienda.
export const leerBeats = cache(async () => {
  const filas: FilaBase[] = hayBase
    ? await consultar<FilaBase>("select *, gratis and archivo_mp3 is not null as gratis from beats where publicado order by creado desc, id")
    : ejemplos;
  return filas.map(aBeat);
});

// Todo lo que se configura en el panel, con su valor de fábrica.
const DE_FABRICA = {
  whatsapp: "",
  correo: "",
  instagram: "", // de las redes se guarda solo el usuario
  tiktok: "",
  youtube: "",
  terminos: "", // los términos de venta
  precio_mp3: "",
  precio_wav: "",
  precio_exclusiva: "",
  combo: "", // "3" es lleva 3 y paga 2
  marca: "", // el audio de la marca de voz
  marca_cada: "15", // cada cuántos segundos suena en las muestras
  vendedor: "", // el nombre que sale en los contratos
  contrato_revisado: "", // "si" cuando un abogado ya los revisó
  condiciones_mp3: CONDICIONES.MP3,
  condiciones_wav: CONDICIONES.WAV,
  condiciones_exclusiva: CONDICIONES.Exclusiva,
};
export type Ajustes = typeof DE_FABRICA;

export const leerAjustes = cache(async (): Promise<Ajustes> => {
  if (!hayBase) return DE_FABRICA;
  const filas = await consultar<{ clave: string; valor: string }>("select clave, valor from ajustes");
  return { ...DE_FABRICA, ...Object.fromEntries(filas.map(({ clave, valor }) => [clave, valor])) };
});
