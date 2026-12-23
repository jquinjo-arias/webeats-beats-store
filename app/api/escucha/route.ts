import { consultar, hayBase } from "@/lib/base";
import { permitir } from "@/lib/frenos";

// Suma una escucha. Cada persona cuenta como mucho 3 veces por beat al día,
// para que nadie infle los números.
export async function POST(peticion: Request) {
  const id = (await peticion.text()).slice(0, 100);
  if (hayBase && /^[a-z0-9-]+$/.test(id) && (await permitir("escuchas", 200, 60)) && (await permitir(`escucha ${id}`, 3, 60 * 24))) {
    await consultar(
      `insert into escuchas select id, (now() at time zone 'America/Bogota')::date, 1 from beats where id = $1 and publicado
       on conflict (beat, dia) do update set cuantas = escuchas.cuantas + 1`,
      [id],
    );
  }
  return new Response(null, { status: 204 });
}
