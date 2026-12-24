import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { betterAuth } from "better-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Pool } from "pg";
import { cache } from "react";
import { conexion, consultar, hayBase } from "./base";
import { tienda } from "./tienda";

export const panelListo = hayBase && Boolean(process.env.BETTER_AUTH_SECRET);

// VERCEL_BRANCH_URL la pone Vercel: es el enlace de prueba de cada rama.
const hostDePrueba = process.env.NODE_ENV === "development" ? "localhost:*" : (process.env.HOST_DE_PRUEBA ?? process.env.VERCEL_BRANCH_URL);

function crear() {
  return betterAuth({
    // Cada consulta pide su conexión, para no reusar la de otra visita.
    database: { connect: () => conexion().connect() } as Pool,
    secret: process.env.BETTER_AUTH_SECRET,
    // Direcciones desde las que se puede entrar: la oficial y, solo mientras
    // se prueba, la de prueba.
    baseURL: { allowedHosts: [new URL(tienda.url).host, ...(hostDePrueba ? [hostDePrueba] : [])] },
    // Nadie puede registrarse por su cuenta: solo con una invitación.
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 10 },
    // Frena a quien intente adivinar contraseñas.
    rateLimit: { enabled: true, storage: "database" },
    // Quién hace cada intento. Este dato lo pone Cloudflare y no se puede inventar.
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    telemetry: { enabled: false },
  });
}

let cuentas: ReturnType<typeof crear> | undefined;
export function obtenerCuentas() {
  cuentas ??= crear();
  return cuentas;
}

export const leerSesion = cache(async () =>
  panelListo ? obtenerCuentas().api.getSession({ headers: await headers() }) : null,
);

// Toda página y toda acción del panel empieza por aquí.
export async function exigirSesion() {
  const sesion = await leerSesion();
  if (!sesion) redirect("/panel/entrar");
  return sesion;
}

const huellaDe = (codigo: string) => createHash("sha256").update(codigo).digest("hex");

// El enlace lleva un código al azar. En la base queda solo su huella, que no
// sirve para entrar.
export async function crearInvitacion() {
  const codigo = randomBytes(24).toString("base64url");
  await consultar("delete from invitaciones where vence < now()");
  await consultar("insert into invitaciones (huella, vence) values ($1, now() + interval '7 days')", [
    huellaDe(codigo),
  ]);
  return codigo;
}

// La primera cuenta se crea con el código PANEL_CODIGO, que deja de servir
// en cuanto existe alguien.
async function esCodigoInicial(codigo: string) {
  const inicial = process.env.PANEL_CODIGO;
  if (!inicial || !timingSafeEqual(Buffer.from(huellaDe(codigo)), Buffer.from(huellaDe(inicial)))) return false;
  return (await consultar('select 1 from "user" limit 1')).length === 0;
}

export async function invitacionSirve(codigo: string) {
  const filas = await consultar("select 1 from invitaciones where huella = $1 and vence > now()", [huellaDe(codigo)]);
  return filas.length > 0 || esCodigoInicial(codigo);
}

// Devuelve un mensaje si algo falla, o null si la cuenta quedó creada.
export async function registrar(codigo: string, nombre: string, correo: string, clave: string) {
  const { internalAdapter, password } = await obtenerCuentas().$context;
  if (await internalAdapter.findUserByEmail(correo)) return "Ese correo ya tiene una cuenta.";

  // Borrarla es lo que la gasta: si dos personas la usan a la vez, gana una.
  const usada = await consultar("delete from invitaciones where huella = $1 and vence > now() returning huella", [
    huellaDe(codigo),
  ]);
  if (usada.length === 0 && !(await esCodigoInicial(codigo))) return "Esta invitación ya se usó o venció. Pide otra.";

  const persona = await internalAdapter.createUser({ name: nombre, email: correo, emailVerified: false }, { method: "email-password" });
  await internalAdapter.linkAccount({
    userId: persona.id,
    providerId: "credential",
    accountId: persona.id,
    password: await password.hash(clave),
  });
  return null;
}

export type Persona = { id: string; name: string; email: string };

export function leerPersonas() {
  return consultar<Persona>('select id, name, email from "user" order by "createdAt"');
}

export async function quitarPersona(id: string) {
  const { internalAdapter } = await obtenerCuentas().$context;
  await internalAdapter.deleteUserSessions(id);
  await internalAdapter.deleteUser(id);
}
