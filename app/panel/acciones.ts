"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { borrarArchivos, esPublico } from "@/lib/archivos";
import { consultar } from "@/lib/base";
import { LICENCIAS } from "@/lib/beats";
import { leerAjustes } from "@/lib/catalogo";
import { crearInvitacion, exigirSesion, quitarPersona, registrar } from "@/lib/cuentas";
import { leerUno, type BeatPanel } from "@/lib/panel";
import { anular, completarVentas, marcarPagado, sinVender } from "@/lib/pedidos";
import { simplificar } from "@/lib/texto";
import { FOTOS_PORTADA, TONALIDADES } from "@/lib/opciones";
import { REDES, usuarioDe } from "@/lib/redes";

// Estas funciones se pueden llamar desde fuera del panel, así que cada una
// revisa quién la llama y no confía en los datos que recibe.

function actualizarTienda() {
  revalidatePath("/", "layout");
}

const texto = (valor: unknown, maximo = 80) => (typeof valor === "string" ? valor.trim().slice(0, maximo) : "");

function precioDe(valor: unknown) {
  if (valor === null || valor === "") return null;
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= 1000 && numero <= 100_000_000 ? numero : undefined;
}

export type DatosBeat = Omit<BeatPanel, "id" | "vendido">;

// Devuelve un mensaje si algo falla. Si sale bien, vuelve a la lista.
export async function guardarBeat(id: string | null, datos: DatosBeat): Promise<string> {
  await exigirSesion();
  const anterior = id === null ? undefined : await leerUno(id);
  if (id !== null && !anterior) return "Este beat ya no existe. Alguien pudo haberlo borrado.";

  const nombre = texto(datos.nombre);
  const genero = texto(datos.genero, 40);
  const bpm = Number(datos.bpm);
  if (!nombre) return "Ponle un nombre al beat.";
  if (!genero) return "Escribe el género.";
  if (!Number.isInteger(bpm) || bpm < 40 || bpm > 250) return "El BPM debe estar entre 40 y 250.";
  if (!TONALIDADES.includes(datos.tonalidad)) return "Elige la tonalidad.";

  const precios = LICENCIAS.map(({ campo }) => precioDe(datos[campo]));
  if (precios.includes(undefined)) return "Los precios van en pesos, desde $1.000.";
  if (precios.every((precio) => precio === null)) return "Pon el precio de al menos una licencia.";

  // Solo valen los archivos subidos a nuestro almacén o los que ya tenía.
  const { portada, audio, duracion, picos, archivo_mp3, archivo_wav } = datos;
  if (portada !== anterior?.portada && !FOTOS_PORTADA.includes(portada) && !esPublico(String(portada))) return "Elige una portada.";
  if (audio !== anterior?.audio && !esPublico(String(audio))) return "Falta el MP3 de muestra.";
  const ondaBien =
    Number.isFinite(duracion) && duracion > 0 && Array.isArray(picos) && picos.length === 90 &&
    picos.every((pico) => Number.isInteger(pico) && pico >= 0 && pico <= 100);
  if (!ondaBien) return "No se pudo leer el MP3 de muestra. Prueba con otro.";
  const completoBien = (ruta: unknown, fin: string) =>
    ruta === null || (typeof ruta === "string" && /^completos\/[\w-]+\.\w+$/.test(ruta) && ruta.endsWith(fin));
  if (!completoBien(archivo_mp3, ".mp3") || !completoBien(archivo_wav, ".wav")) return "Vuelve a elegir los archivos completos.";

  const campos = {
    nombre, portada, genero, bpm, tonalidad: datos.tonalidad, audio, duracion, picos,
    precio_mp3: precios[0], precio_wav: precios[1], precio_exclusiva: precios[2],
    archivo_mp3, archivo_wav, publicado: datos.publicado === true, gratis: datos.gratis === true,
  };
  const claves = Object.keys(campos);
  const valores = Object.values(campos);

  if (anterior) {
    await consultar(
      `update beats set ${claves.map((clave, i) => `${clave} = $${i + 2}${clave === "publicado" ? " and not vendido" : ""}`).join(", ")} where id = $1`,
      [anterior.id, ...valores],
    );
    const viejos = [anterior.portada, anterior.audio, anterior.archivo_mp3, anterior.archivo_wav];
    await completarVentas(anterior.id, archivo_mp3, archivo_wav);
    await borrarArchivos(await sinVender(viejos.filter((ruta) => !valores.includes(ruta))));
  } else {
    // La dirección sale del nombre: "Tambó" queda en /beats/tambo. Si ya
    // existe, se prueba con tambo-2, tambo-3...
    const base = simplificar(nombre).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "beat";
    for (let n = 1; ; n++) {
      const creados = await consultar(
        `insert into beats (id, ${claves.join(", ")}) values (${["id", ...claves].map((_, i) => `$${i + 1}`).join(", ")})
         on conflict (id) do nothing returning id`,
        [n === 1 ? base : `${base}-${n}`, ...valores],
      );
      if (creados.length) break;
    }
  }
  actualizarTienda();
  redirect("/panel");
}

export async function cambiarPublicado(id: string, publicado: boolean) {
  await exigirSesion();
  await consultar("update beats set publicado = $2 and not vendido where id = $1", [id, publicado === true]);
  actualizarTienda();
}

export async function eliminarBeat(id: string) {
  await exigirSesion();
  const [borrado] = await consultar<BeatPanel>("delete from beats where id = $1 returning *", [id]);
  if (borrado) await borrarArchivos(await sinVender([borrado.portada, borrado.audio, borrado.archivo_mp3, borrado.archivo_wav]));
  actualizarTienda();
  redirect("/panel");
}

export type Resultado = { bien: boolean; mensaje: string } | null;

export async function guardarAjustes(_: Resultado, formulario: FormData): Promise<Resultado> {
  await exigirSesion();
  let whatsapp = texto(formulario.get("whatsapp")).replace(/\D/g, "");
  // Un celular colombiano sin el 57 adelante: se lo ponemos.
  if (/^3\d{9}$/.test(whatsapp)) whatsapp = `57${whatsapp}`;
  if (whatsapp && !/^\d{10,15}$/.test(whatsapp)) return { bien: false, mensaje: "Revisa el número de WhatsApp." };

  const correo = texto(formulario.get("correo"), 120);
  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return { bien: false, mensaje: "Revisa el correo de contacto." };

  const terminos = texto(formulario.get("terminos"), 20_000).replace(/\r/g, "");
  const cambios: [string, string][] = [["whatsapp", whatsapp], ["correo", correo], ["terminos", terminos]];
  for (const { clave, nombre } of REDES) {
    const usuario = usuarioDe(texto(formulario.get(clave), 200));
    if (usuario === null) return { bien: false, mensaje: `Revisa el usuario de ${nombre}.` };
    cambios.push([clave, usuario]);
  }
  for (const { campo } of LICENCIAS) {
    const precio = precioDe(texto(formulario.get(campo)).replace(/\D/g, ""));
    if (precio === undefined) return { bien: false, mensaje: "Los precios van en pesos, desde $1.000." };
    cambios.push([campo, precio === null ? "" : String(precio)]);
  }
  cambios.push(["vendedor", texto(formulario.get("vendedor"), 100)], ["contrato_revisado", formulario.get("contrato_revisado") === "on" ? "si" : ""]);
  for (const clave of ["condiciones_mp3", "condiciones_wav", "condiciones_exclusiva"]) {
    const condiciones = texto(formulario.get(clave), 10_000).replace(/\r/g, "");
    if (!condiciones) return { bien: false, mensaje: "Cada licencia necesita sus condiciones." };
    cambios.push([clave, condiciones]);
  }
  await guardarClaves(cambios);
  return { bien: true, mensaje: "Guardado." };
}

async function guardarClaves(cambios: [string, string][]) {
  await consultar(
    `insert into ajustes (clave, valor) select * from unnest($1::text[], $2::text[])
     on conflict (clave) do update set valor = excluded.valor`,
    [cambios.map(([clave]) => clave), cambios.map(([, valor]) => valor)],
  );
  actualizarTienda();
}

// Con la ruta vacía se quita la marca.
export async function guardarMarca(ruta: string, cada: string): Promise<string | null> {
  await exigirSesion();
  if (ruta !== "" && !/^completos\/[0-9a-f-]{36}\.mp3$/.test(String(ruta))) return "Vuelve a elegir el audio.";
  if (!["10", "15", "20", "30"].includes(cada)) return "Elige cada cuánto suena.";
  const { marca } = await leerAjustes();
  await guardarClaves([["marca", ruta], ["marca_cada", cada]]);
  if (marca && marca !== ruta) await borrarArchivos([marca]);
  return null;
}

export async function guardarCombo(_: Resultado, formulario: FormData): Promise<Resultado> {
  await exigirSesion();
  const combo = texto(formulario.get("combo"));
  if (!["", "2", "3", "4", "5"].includes(combo)) return { bien: false, mensaje: "Elige un combo de la lista." };
  await guardarClaves([["combo", combo]]);
  return { bien: true, mensaje: "Guardado." };
}

export async function crearCupon(_: Resultado, formulario: FormData): Promise<Resultado> {
  await exigirSesion();
  const codigo = texto(formulario.get("codigo"), 30).toUpperCase();
  const porcentaje = Number(formulario.get("porcentaje"));
  const vence = texto(formulario.get("vence")) || null;
  const maximo = texto(formulario.get("maximo")) ? Number(formulario.get("maximo")) : null;
  if (!/^[A-Z0-9Ñ-]{3,30}$/.test(codigo)) return { bien: false, mensaje: "El código lleva de 3 a 30 letras o números, sin espacios ni tildes." };
  if (!Number.isInteger(porcentaje) || porcentaje < 1 || porcentaje > 90) return { bien: false, mensaje: "El descuento va de 1 a 90 %." };
  if (vence && (!/^20\d\d-\d\d-\d\d$/.test(vence) || Number.isNaN(Date.parse(vence)))) return { bien: false, mensaje: "Revisa la fecha." };
  if (maximo !== null && (!Number.isInteger(maximo) || maximo < 1 || maximo > 100_000)) return { bien: false, mensaje: "Revisa cuántas veces se puede usar." };
  const creados = await consultar(
    "insert into cupones (codigo, porcentaje, vence, maximo) values ($1, $2, $3, $4) on conflict do nothing returning codigo",
    [codigo, porcentaje, vence, maximo],
  );
  // Un código no se repite aunque se haya quitado: así sus usos no se mezclan.
  if (creados.length === 0) return { bien: false, mensaje: `Ya usaste el código ${codigo}. Elige otro.` };
  revalidatePath("/panel/ofertas");
  return { bien: true, mensaje: `Cupón ${codigo} creado.` };
}

export async function quitarCupon(codigo: string) {
  await exigirSesion();
  await consultar("update cupones set activo = false where codigo = $1", [String(codigo)]);
  revalidatePath("/panel/ofertas");
}

export async function borrarContacto(correo: string) {
  await exigirSesion();
  await consultar("delete from contactos where correo = $1", [String(correo)]);
  revalidatePath("/panel/contactos");
}

export async function confirmarPago(numero: number) {
  await exigirSesion();
  const fallo = await marcarPagado(Number(numero));
  if (!fallo) actualizarTienda(); // una exclusiva vendida sale del catálogo
  return fallo;
}

export async function anularPedido(numero: number) {
  await exigirSesion();
  const fallo = await anular(Number(numero));
  if (!fallo) revalidatePath("/panel", "layout");
  return fallo;
}

export async function invitar() {
  await exigirSesion();
  return crearInvitacion();
}

export async function sacarPersona(id: string) {
  const { user } = await exigirSesion();
  // Nadie se saca a sí mismo, así el panel nunca se queda sin personas.
  if (id !== user.id) await quitarPersona(id);
  revalidatePath("/panel/personas");
}

// La única acción sin sesión: quien la usa todavía no tiene cuenta.
export async function crearCuenta(codigo: string, nombre: string, correo: string, clave: string) {
  const limpio = texto(correo, 200).toLowerCase();
  if (!texto(nombre)) return "Escribe tu nombre.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) return "Revisa el correo.";
  if (typeof clave !== "string" || clave.length < 10 || clave.length > 128) return "La contraseña debe tener al menos 10 caracteres.";
  return registrar(String(codigo), texto(nombre), limpio, clave);
}
