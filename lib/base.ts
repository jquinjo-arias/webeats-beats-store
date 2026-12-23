import "server-only";
import { Pool, type QueryResultRow } from "pg";
import { nube } from "./nube";

export const hayBase = Boolean(process.env.DATABASE_URL);

const abrir = () => new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });

// Cloudflare no deja usar en una visita la conexión que abrió otra, así que
// cada visita tiene las suyas. En tu computador se comparten.
const porVisita = new WeakMap<object, Pool>();
let compartida: Pool | undefined;

export function conexion() {
  const visita = nube()?.ctx;
  if (!visita) return (compartida ??= abrir());
  let pool = porVisita.get(visita);
  if (!pool) porVisita.set(visita, (pool = abrir()));
  return pool;
}

// Varias consultas que se guardan todas o ninguna.
export async function transaccion<T>(hacer: (consultar: Consultar) => Promise<T>) {
  const cliente = await conexion().connect();
  try {
    await cliente.query("begin");
    const resultado = await hacer(async (texto, datos = []) => (await cliente.query(texto, datos)).rows);
    await cliente.query("commit");
    return resultado;
  } catch (error) {
    await cliente.query("rollback").catch(() => {});
    throw error;
  } finally {
    cliente.release();
  }
}

export type Consultar = <T extends QueryResultRow>(texto: string, datos?: unknown[]) => Promise<T[]>;

// Los datos van siempre aparte ($1, $2...), nunca pegados al texto de la consulta.
export async function consultar<T extends QueryResultRow>(texto: string, datos: unknown[] = []) {
  return (await conexion().query<T>(texto, datos)).rows;
}
