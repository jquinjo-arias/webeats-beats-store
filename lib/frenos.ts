import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { consultar } from "./base";

// Firma un texto con el secreto de la tienda: nadie más puede inventar una igual.
export function firmar(texto: string) {
  return createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "").update(texto).digest("base64url");
}

// Dice si esta persona todavía puede hacer algo, y lo cuenta. No guarda su
// dirección de internet, solo una huella que no se puede devolver.
export async function permitir(que: string, maximo: number, minutos: number) {
  const quien = (await headers()).get("cf-connecting-ip") ?? "local";
  const [{ cuenta }] = await consultar<{ cuenta: number }>(
    `insert into frenos values ($1, 1, now() + $2 * interval '1 minute')
     on conflict (clave) do update set
       cuenta = case when frenos.vence < now() then 1 else frenos.cuenta + 1 end,
       vence = case when frenos.vence < now() then excluded.vence else frenos.vence end
     returning cuenta`,
    [firmar(`freno ${que} ${quien}`), minutos],
  );
  if (Math.random() < 0.02) await consultar("delete from frenos where vence < now()");
  return cuenta <= maximo;
}
