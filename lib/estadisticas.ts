import "server-only";
import { consultar } from "./base";

export const PERIODOS = [7, 30, 90];

export type Punto = { dia: string; escuchas: number; dinero: number };
type FilaBeat = { id: string; nombre: string; escuchas: number; ventas: number };

const HOY = "(now() at time zone 'America/Bogota')::date";

// Todo se cuenta en días de Colombia. En 90 días cada barra es una semana.
export async function leerEstadisticas(dias: number) {
  const paso = dias > 30 ? 7 : 1;
  const barras = Math.ceil(dias / paso);
  const primero = `${HOY} - ${barras * paso - 1}`;
  const [puntos, beats, [totales]] = await Promise.all([
    consultar<Punto>(
      `with tramos as (select ${primero} + n * ${paso} inicio from generate_series(0, ${barras - 1}) n)
       select to_char(inicio, 'YYYY-MM-DD') dia,
         (select coalesce(sum(cuantas), 0)::int from escuchas where dia >= inicio and dia < inicio + ${paso}) escuchas,
         (select coalesce(sum(total), 0)::float8 from pedidos where estado = 'pagado'
            and (pagado at time zone 'America/Bogota')::date >= inicio
            and (pagado at time zone 'America/Bogota')::date < inicio + ${paso}) dinero
       from tramos order by inicio`,
    ),
    consultar<FilaBeat>(
      `with oidas as (select beat, sum(cuantas)::int n from escuchas where dia >= ${primero} group by beat),
       vendidas as (select i.beat, max(i.nombre) nombre, count(*)::int n from pedido_items i join pedidos p on p.numero = i.pedido
         where p.estado = 'pagado' and (p.pagado at time zone 'America/Bogota')::date >= ${primero} group by i.beat)
       select coalesce(o.beat, v.beat) id, coalesce(b.nombre, v.nombre, o.beat) nombre, coalesce(o.n, 0) escuchas, coalesce(v.n, 0) ventas
       from oidas o full join vendidas v on v.beat = o.beat left join beats b on b.id = coalesce(o.beat, v.beat)
       order by ventas desc, escuchas desc, nombre limit 50`,
    ),
    consultar<{ pedidos: number; correos: number }>(
      `select (select count(*)::int from pedidos where estado = 'pagado' and (pagado at time zone 'America/Bogota')::date >= ${primero}) pedidos,
         (select count(*)::int from contactos where (creado at time zone 'America/Bogota')::date >= ${primero}) correos`,
    ),
  ]);
  return { puntos, beats, ...totales, semanal: paso === 7 };
}
