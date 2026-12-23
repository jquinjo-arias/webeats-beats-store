"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { borrarArchivos, esPublico } from "@/lib/archivos";
import { consultar } from "@/lib/base";
import { LICENCIAS } from "@/lib/beats";
import { crearInvitacion, exigirSesion, quitarPersona, registrar } from "@/lib/cuentas";
import { leerUno, type BeatPanel } from "@/lib/panel";
import { simplificar } from "@/lib/texto";
import { DIBUJOS, TONALIDADES } from "@/lib/opciones";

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

export type DatosBeat = Omit<BeatPanel, "id">;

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
  if (portada !== anterior?.portada && !DIBUJOS.includes(portada) && !esPublico(String(portada))) return "Elige una portada.";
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
    archivo_mp3, archivo_wav, publicado: datos.publicado === true,
  };
  const claves = Object.keys(campos);
  const valores = Object.values(campos);

  if (anterior) {
    await consultar(
      `update beats set ${claves.map((clave, i) => `${clave} = $${i + 2}`).join(", ")} where id = $1`,
      [anterior.id, ...valores],
    );
    const viejos = [anterior.portada, anterior.audio, anterior.archivo_mp3, anterior.archivo_wav];
    await borrarArchivos(viejos.filter((ruta) => !valores.includes(ruta)));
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
  await consultar("update beats set publicado = $2 where id = $1", [id, publicado === true]);
  actualizarTienda();
}

export async function eliminarBeat(id: string) {
  await exigirSesion();
  const [borrado] = await consultar<BeatPanel>("delete from beats where id = $1 returning *", [id]);
  if (borrado) await borrarArchivos([borrado.portada, borrado.audio, borrado.archivo_mp3, borrado.archivo_wav]);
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

  const cambios: [string, string][] = [["whatsapp", whatsapp]];
  for (const { campo } of LICENCIAS) {
    const precio = precioDe(texto(formulario.get(campo)).replace(/\D/g, ""));
    if (precio === undefined) return { bien: false, mensaje: "Los precios van en pesos, desde $1.000." };
    cambios.push([campo, precio === null ? "" : String(precio)]);
  }
  await consultar(
    `insert into ajustes (clave, valor) select * from unnest($1::text[], $2::text[])
     on conflict (clave) do update set valor = excluded.valor`,
    [cambios.map(([clave]) => clave), cambios.map(([, valor]) => valor)],
  );
  actualizarTienda();
  return { bien: true, mensaje: "Guardado." };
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
