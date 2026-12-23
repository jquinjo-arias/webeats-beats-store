import "server-only";
import { consultar } from "./base";
import type { FilaBase } from "./beats";

export type BeatPanel = FilaBase & {
  archivo_mp3: string | null;
  archivo_wav: string | null;
  publicado: boolean;
  gratis: boolean;
  vendido: boolean; // se vendió la exclusiva: no puede volver a la tienda
};

const CAMPOS = `id, nombre, portada, genero, bpm, tonalidad, audio, duracion, picos,
  precio_mp3, precio_wav, precio_exclusiva, archivo_mp3, archivo_wav, publicado, gratis, vendido`;

export function leerTodos() {
  return consultar<BeatPanel>(`select ${CAMPOS} from beats order by creado desc, id`);
}

export async function leerUno(id: string) {
  return (await consultar<BeatPanel>(`select ${CAMPOS} from beats where id = $1`, [id]))[0];
}
