import "server-only";
import { randomBytes } from "node:crypto";
import { consultar, transaccion } from "./base";
import { aBeat, type FilaBase } from "./beats";
import { leerAjustes } from "./catalogo";
import type { Contrato, TipoLicencia } from "./contrato";
import { calcular, type Cupon } from "./descuentos";

export type Pedido = {
  numero: number;
  codigo: string;
  nombre: string;
  correo: string;
  estado: "pendiente" | "pagado" | "anulado";
  subtotal: number;
  descuento: number;
  motivo: string | null;
  total: number;
  creado: Date;
  pagado: Date | null;
};

export type Item = {
  id: number;
  beat: string;
  nombre: string;
  portada: string;
  licencia: TipoLicencia;
  precio: number;
  archivo_mp3: string | null;
  archivo_wav: string | null;
  contrato: Contrato | null;
  descargas: number;
};

export type Seleccion = { id: string; tipo: string };

// Un cupón que se puede usar hoy. Los usos se cuentan cuando se paga.
export async function buscarCupon(codigo: string): Promise<Cupon | null> {
  const [cupon] = await consultar<Cupon>(
    `select codigo, porcentaje from cupones c
     where codigo = upper($1) and activo
       and (vence is null or vence >= (now() at time zone 'America/Bogota')::date)
       and (maximo is null or maximo > (select count(*) from pedidos p where p.cupon = c.codigo and p.estado = 'pagado'))`,
    [codigo],
  );
  return cupon ?? null;
}

// Los precios salen de la base, nunca de lo que mande el navegador.
export async function crearPedido(seleccion: Seleccion[], nombre: string, correo: string, codigoCupon: string, esperado: number) {
  const filas = await consultar<FilaBase>("select * from beats where publicado and id = any($1)", [seleccion.map(({ id }) => id)]);
  const beats = filas.map(aBeat);
  const items = seleccion.flatMap(({ id, tipo }) => {
    const beat = beats.find((b) => b.id === id);
    const licencia = beat?.licencias.find((l) => l.tipo === tipo);
    return beat && licencia ? [{ beat, tipo, precio: licencia.precio }] : [];
  });
  if (items.length !== seleccion.length) return { error: "Un beat de tu carrito ya no está a la venta. Recarga la página." };

  const cupon = codigoCupon ? await buscarCupon(codigoCupon) : null;
  if (codigoCupon && !cupon) return { error: "Ese cupón no existe o ya venció." };
  const cuentas = calcular(items, Number((await leerAjustes()).combo), cupon);
  if (cuentas.total !== esperado) return { error: "Algún precio cambió. Recarga la página para ver el nuevo total." };

  const codigo = randomBytes(24).toString("base64url");
  await transaccion(async (consultar) => {
    const usado = cupon && cuentas.motivo?.startsWith("Cupón") ? cupon.codigo : null;
    const [{ numero }] = await consultar<{ numero: number }>(
      `insert into pedidos (codigo, nombre, correo, subtotal, descuento, motivo, cupon, total)
       values ($1, $2, $3, $4, $5, $6, $7, $8) returning numero`,
      [codigo, nombre, correo, cuentas.subtotal, cuentas.descuento, cuentas.motivo, usado, cuentas.total],
    );
    for (const { beat, tipo, precio } of items) {
      await consultar("insert into pedido_items (pedido, beat, nombre, portada, licencia, precio) values ($1, $2, $3, $4, $5, $6)", [
        numero, beat.id, beat.nombre, beat.portada, tipo, precio,
      ]);
    }
  });
  return { codigo };
}

async function completo(pedido: Pedido | undefined) {
  return pedido && { pedido, items: await consultar<Item>("select * from pedido_items where pedido = $1 order by id", [pedido.numero]) };
}

export async function leerPorCodigo(codigo: string) {
  return completo((await consultar<Pedido>("select * from pedidos where codigo = $1", [codigo]))[0]);
}

export async function leerPorNumero(numero: number) {
  if (!Number.isInteger(numero) || numero < 1 || numero > 2 ** 31 - 1) return undefined;
  return completo((await consultar<Pedido>("select * from pedidos where numero = $1", [numero]))[0]);
}

// Lo que recibe el comprador: la MP3 trae el MP3, y las otras dos, ambos.
export function archivosDe(item: Pick<Item, "licencia" | "archivo_mp3" | "archivo_wav">) {
  const archivos = [{ tipo: "mp3", ruta: item.archivo_mp3 }];
  if (item.licencia !== "MP3") archivos.unshift({ tipo: "wav", ruta: item.archivo_wav });
  return archivos;
}

export const POR_PAGINA = 30;

export function listarPedidos(estado: string, desde: number) {
  return consultar<Pedido & { beats: string }>(
    `select p.*, (select string_agg(nombre || ' (' || licencia || ')', ', ' order by id) from pedido_items where pedido = p.numero) beats
     from pedidos p where ($1 = '' or estado = $1) order by numero desc limit $2 offset $3`,
    [estado, POR_PAGINA + 1, desde],
  );
}

export async function contarPendientes() {
  return (await consultar<{ n: number }>("select count(*)::int n from pedidos where estado = 'pendiente'"))[0].n;
}

// Un mensaje para quien usa el panel. Al lanzarlo se deshace todo lo hecho.
class Aviso extends Error {}

async function cambiar(hacer: Parameters<typeof transaccion>[0]) {
  try {
    await transaccion(hacer);
    return null;
  } catch (error) {
    if (error instanceof Aviso) return error.message;
    throw error;
  }
}

export async function marcarPagado(numero: number) {
  const ajustes = await leerAjustes();
  return cambiar(async (consultar) => {
    // "for update" hace esperar a quien toque el mismo pedido a la vez.
    const [pedido] = await consultar<Pedido>("select * from pedidos where numero = $1 for update", [numero]);
    if (pedido?.estado !== "pendiente") throw new Aviso("Este pedido ya no está pendiente. Recarga la página.");
    const items = await consultar<Item>("select id, beat, nombre, licencia from pedido_items where pedido = $1 order by beat, id", [numero]);
    for (const item of items) {
      const [beat] = await consultar<{ vendido: boolean; archivo_mp3: string | null; archivo_wav: string | null }>(
        "select vendido, archivo_mp3, archivo_wav from beats where id = $1 for update",
        [item.beat],
      );
      if (!beat) throw new Aviso(`${item.nombre} ya no existe. Anula este pedido y pide que hagan otro.`);
      const enEste = item.licencia !== "Exclusiva" && items.some((otro) => otro.beat === item.beat && otro.licencia === "Exclusiva");
      if (beat.vendido && !enEste) throw new Aviso(`La exclusiva de ${item.nombre} ya se vendió. Anula este pedido.`);
      if (item.licencia === "Exclusiva") {
        await consultar("update beats set vendido = true, publicado = false where id = $1", [item.beat]);
      }
      const contrato: Contrato = {
        vendedor: ajustes.vendedor,
        condiciones: ajustes[`condiciones_${item.licencia.toLowerCase()}` as "condiciones_mp3"],
        revisado: ajustes.contrato_revisado === "si",
      };
      await consultar("update pedido_items set archivo_mp3 = $2, archivo_wav = $3, contrato = $4 where id = $1", [
        item.id, beat.archivo_mp3, beat.archivo_wav, contrato,
      ]);
    }
    await consultar("update pedidos set estado = 'pagado', pagado = now() where numero = $1", [numero]);
  });
}

// Anular un pedido pagado cierra las descargas y libera la exclusiva, pero el
// beat queda oculto hasta que alguien decida volver a mostrarlo.
export function anular(numero: number) {
  return cambiar(async (consultar) => {
    const [pedido] = await consultar<Pedido>("select * from pedidos where numero = $1 for update", [numero]);
    if (!pedido || pedido.estado === "anulado") throw new Aviso("Este pedido ya estaba anulado. Recarga la página.");
    await consultar("update pedidos set estado = 'anulado' where numero = $1", [numero]);
    if (pedido.estado === "pagado") {
      await consultar(
        `update beats b set vendido = false
         where exists (select 1 from pedido_items where pedido = $1 and licencia = 'Exclusiva' and beat = b.id)
           and not exists (select 1 from pedido_items i join pedidos p on p.numero = i.pedido
             where p.estado = 'pagado' and i.licencia = 'Exclusiva' and i.beat = b.id)`,
        [numero],
      );
    }
  });
}

// Si al vender faltaba un archivo, el comprador recibe el que se suba después.
export async function completarVentas(beat: string, mp3: string | null, wav: string | null) {
  await consultar(
    `update pedido_items i set archivo_mp3 = coalesce(i.archivo_mp3, $2), archivo_wav = coalesce(i.archivo_wav, $3)
     from pedidos p where p.numero = i.pedido and p.estado = 'pagado' and i.beat = $1`,
    [beat, mp3, wav],
  );
}

// Lo que sale en un pedido no se borra aunque el beat cambie: ni los archivos
// que alguien compró ni la portada.
export async function sinVender(rutas: (string | null)[]) {
  const vendidas = await consultar<{ ruta: string }>(
    `select unnest(array[i.archivo_mp3, i.archivo_wav, i.portada]) ruta
     from pedido_items i join pedidos p on p.numero = i.pedido
     where p.estado <> 'anulado' and (i.archivo_mp3 = any($1) or i.archivo_wav = any($1) or i.portada = any($1))`,
    [rutas],
  );
  return rutas.filter((ruta) => !vendidas.some((vendida) => vendida.ruta === ruta));
}
