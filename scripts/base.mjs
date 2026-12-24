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

    -- gratis: el MP3 se regala a cambio del correo. vendido: se vendió la exclusiva.
    alter table beats add column if not exists gratis boolean not null default false;
    alter table beats add column if not exists vendido boolean not null default false;

    -- codigo es la llave del comprador: quien tiene el enlace ve el pedido.
    create table if not exists pedidos (
      numero integer generated always as identity (start with 1001) primary key,
      codigo text not null unique,
      nombre text not null,
      correo text not null,
      estado text not null default 'pendiente' check (estado in ('pendiente', 'pagado', 'anulado')),
      subtotal integer not null,
      descuento integer not null default 0,
      motivo text, -- por qué hubo descuento
      cupon text,
      total integer not null,
      creado timestamptz not null default now(),
      pagado timestamptz
    );
    create index if not exists pedidos_estado on pedidos (estado, numero desc);

    -- Copia lo que se vendió: el beat puede cambiar o borrarse después.
    create table if not exists pedido_items (
      id integer generated always as identity primary key,
      pedido integer not null references pedidos (numero) on delete cascade,
      beat text not null,
      nombre text not null,
      portada text not null,
      licencia text not null,
      precio integer not null,
      archivo_mp3 text,
      archivo_wav text,
      contrato jsonb,
      descargas integer not null default 0
    );
    create index if not exists pedido_items_pedido on pedido_items (pedido);
    create index if not exists pedido_items_beat on pedido_items (beat);

    create table if not exists cupones (
      codigo text primary key,
      porcentaje integer not null check (porcentaje between 1 and 90),
      vence date,
      maximo integer,
      activo boolean not null default true,
      creado timestamptz not null default now()
    );
    -- Quienes dejaron su correo por un beat gratis.
    create table if not exists contactos (correo text primary key, beat text not null, creado timestamptz not null default now());
    create table if not exists escuchas (beat text not null, dia date not null, cuantas integer not null, primary key (beat, dia));
    -- Cuenta los intentos recientes, para frenar abusos.
    create table if not exists frenos (clave text primary key, cuenta integer not null, vence timestamptz not null);
  `);
  // Cada beat de ejemplo entra una sola vez: si se borra desde el panel, no
  // vuelve. "ejemplos" guarda cuáles ya entraron; las bases de antes de tener
  // esa lista empezaron con estos tres.
  const ejemplos = JSON.parse(await readFile("lib/ejemplos.json", "utf8"));
  const lista = await cliente.query("select valor from ajustes where clave = 'ejemplos'");
  const yaEntraron = lista.rows[0]?.valor.split(",") ?? (rows[0].nueva ? [] : ["perreo-nocturno", "tambo", "dembow-sucio"]);
  const nuevos = ejemplos.filter(({ id }) => !yaEntraron.includes(id));
  if (nuevos.length > 0) {
    for (const [i, beat] of nuevos.entries()) {
      const campos = Object.keys(beat);
      await cliente.query(
        `insert into beats (${campos.join(", ")}, publicado, creado)
         values (${campos.map((_, n) => `$${n + 1}`).join(", ")}, true, now() - $${campos.length + 1} * interval '1 minute')
         on conflict (id) do nothing`,
        [...Object.values(beat), i],
      );
    }
    await cliente.query(
      "insert into ajustes values ('ejemplos', $1) on conflict (clave) do update set valor = excluded.valor",
      [[...yaEntraron, ...nuevos.map(({ id }) => id)].join(",")],
    );
  }
  await cliente.query("commit");
  console.log("Base de datos lista.");
} finally {
  cliente.release(true);
  await pool.end();
}
