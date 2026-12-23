import "server-only";
import { Pool, type QueryResultRow } from "pg";

// La dirección de la base de datos la pone Vercel al conectarla.
export const hayBase = Boolean(process.env.DATABASE_URL);

let pool: Pool | undefined;

export function conexion() {
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  return pool;
}

// Los datos van siempre aparte ($1, $2...), nunca pegados al texto de la consulta.
export async function consultar<T extends QueryResultRow>(texto: string, datos: unknown[] = []) {
  return (await conexion().query<T>(texto, datos)).rows;
}
