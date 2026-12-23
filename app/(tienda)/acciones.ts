"use server";

import { hayBase, consultar } from "@/lib/base";
import type { Cupon } from "@/lib/descuentos";
import { firmar, permitir } from "@/lib/frenos";
import { buscarCupon, crearPedido, type Seleccion } from "@/lib/pedidos";

// Lo que puede hacer cualquier visitante, sin cuenta. Por eso cada función
// revisa todo lo que recibe y frena a quien insista demasiado.

const MUCHOS = "Demasiados intentos. Espera unos minutos y prueba otra vez.";

const texto = (valor: unknown, maximo: number) =>
  typeof valor === "string" ? valor.replace(/\s+/g, " ").trim().slice(0, maximo) : "";

const esCorreo = (correo: string) => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(correo);

export async function revisarCupon(codigo: string): Promise<{ cupon?: Cupon; error?: string }> {
  const limpio = texto(codigo, 30);
  if (!limpio || !hayBase) return { error: "Escribe un cupón." };
  if (!(await permitir("cupon", 30, 10))) return { error: MUCHOS };
  const cupon = await buscarCupon(limpio);
  return cupon ? { cupon } : { error: "Ese cupón no existe o ya venció." };
}

type Datos = { seleccion: Seleccion[]; nombre: string; correo: string; cupon: string; total: number };

export async function hacerPedido(datos: Datos): Promise<{ codigo?: string; error?: string }> {
  const nombre = texto(datos.nombre, 100);
  const correo = texto(datos.correo, 200).toLowerCase();
  if (nombre.length < 3) return { error: "Escribe tu nombre completo." };
  if (!esCorreo(correo)) return { error: "Revisa el correo." };

  const lista = Array.isArray(datos.seleccion) ? datos.seleccion : [];
  const seleccion = lista.map((item) => ({ id: String(item?.id), tipo: String(item?.tipo) }));
  const distintos = new Set(seleccion.map(({ id, tipo }) => `${id} ${tipo}`));
  if (!hayBase || seleccion.length === 0 || seleccion.length > 50 || distintos.size !== seleccion.length) {
    return { error: "Revisa tu carrito y prueba otra vez." };
  }
  if (!(await permitir("pedido", 30, 60))) return { error: MUCHOS };
  return crearPedido(seleccion, nombre, correo, texto(datos.cupon, 30), Number(datos.total));
}

// Guarda el correo y devuelve un enlace que sirve durante una hora.
export async function pedirGratis(id: string, correo: string, acepta: boolean): Promise<{ enlace?: string; error?: string }> {
  const limpio = texto(correo, 200).toLowerCase();
  if (!esCorreo(limpio)) return { error: "Revisa el correo." };
  if (acepta !== true) return { error: "Marca la casilla para recibir el beat." };
  if (!hayBase || !(await permitir("gratis", 30, 60))) return { error: MUCHOS };
  const [beat] = await consultar<{ id: string }>(
    "select id from beats where id = $1 and publicado and gratis and archivo_mp3 is not null",
    [String(id)],
  );
  if (!beat) return { error: "Este beat ya no se regala." };
  await consultar("insert into contactos (correo, beat) values ($1, $2) on conflict (correo) do nothing", [limpio, beat.id]);
  const vence = Date.now() + 60 * 60 * 1000;
  return { enlace: `/gratis/${beat.id}?${new URLSearchParams({ vence: String(vence), firma: firmar(`gratis ${beat.id} ${vence}`) })}` };
}
