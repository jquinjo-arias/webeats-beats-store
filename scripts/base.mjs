// Prepara la base de datos: crea las tablas que falten. Se ejecuta solo antes
// de "npm run dev" y "npm run build", y no hace nada si no hay base conectada.
import { readFile } from "node:fs/promises";
import { getMigrations } from "better-auth/db/migration";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.log("Sin base de datos: la tienda muestra los beats de ejemplo.");
  process.exit(0);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL });
const cliente = await pool.connect();
try {
  // Si se publican dos versiones a la vez, la segunda espera a la primera.
  await cliente.query("select pg_advisory_lock(7201)");

  // Tablas de las cuentas (personas, sesiones e intentos de entrar).
  const { runMigrations } = await getMigrations({
    database: pool,
    emailAndPassword: { enabled: true },
    rateLimit: { enabled: true, storage: "database" },
  });
  await runMigrations();

  const { rows } = await cliente.query("select to_regclass('beats') is null as nueva");
  await cliente.query("begin");
  await cliente.query(`
    create table if not exists beats (
      id text primary key,
      nombre text not null,
      portada text not null,
      genero text not null,
      bpm integer not null,
      tonalidad text not null,
      audio text not null,
      duracion double precision not null,
      picos integer[] not null,
      precio_mp3 integer,
      precio_wav integer,
      precio_exclusiva integer,
      archivo_mp3 text,
      archivo_wav text,
      publicado boolean not null default false,
      creado timestamptz not null default now()
    );
    create table if not exists ajustes (clave text primary key, valor text not null);
    create table if not exists invitaciones (huella text primary key, vence timestamptz not null);
  `);
  // La primera vez entran los beats de ejemplo. Se borran desde el panel.
  if (rows[0].nueva) {
    const ejemplos = JSON.parse(await readFile("lib/ejemplos.json", "utf8"));
    for (const [i, beat] of ejemplos.entries()) {
      const campos = Object.keys(beat);
      await cliente.query(
        `insert into beats (${campos.join(", ")}, publicado, creado)
         values (${campos.map((_, n) => `$${n + 1}`).join(", ")}, true, now() - $${campos.length + 1} * interval '1 minute')`,
        [...Object.values(beat), i],
      );
    }
  }
  await cliente.query("commit");
  console.log("Base de datos lista.");
} finally {
  cliente.release(true);
  await pool.end();
}
