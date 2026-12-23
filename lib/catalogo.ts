import "server-only";
import { cache } from "react";
import { consultar, hayBase } from "./base";
import { aBeat, type FilaBase } from "./beats";
import ejemplos from "./ejemplos.json";

// Los beats publicados, del más nuevo al más viejo. Sin base de datos
// conectada muestra los de ejemplo, para poder trabajar en la tienda.
export const leerBeats = cache(async () => {
  const filas: FilaBase[] = hayBase
    ? await consultar<FilaBase>("select * from beats where publicado order by creado desc, id")
    : ejemplos;
  return filas.map(aBeat);
});

export type Ajustes = { whatsapp: string; precio_mp3: string; precio_wav: string; precio_exclusiva: string };

export const leerAjustes = cache(async (): Promise<Ajustes> => {
  const vacios = { whatsapp: "", precio_mp3: "", precio_wav: "", precio_exclusiva: "" };
  if (!hayBase) return vacios;
  const filas = await consultar<{ clave: string; valor: string }>("select clave, valor from ajustes");
  return { ...vacios, ...Object.fromEntries(filas.map(({ clave, valor }) => [clave, valor])) };
});
