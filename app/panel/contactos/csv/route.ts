import { consultar } from "@/lib/base";
import { exigirSesion } from "@/lib/cuentas";

// Una celda que empieza así, Excel la toma como fórmula. La comilla lo evita.
const celda = (texto: string) => `"${(/^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto).replaceAll('"', '""')}"`;

export async function GET() {
  await exigirSesion();
  const filas = await consultar<{ correo: string; beat: string; dia: string }>(
    "select correo, beat, to_char(creado at time zone 'America/Bogota', 'YYYY-MM-DD') dia from contactos order by creado desc",
  );
  const lineas = [["correo", "beat", "fecha"], ...filas.map(({ correo, beat, dia }) => [correo, beat, dia])];
  // El \ufeff del principio le dice a Excel que hay tildes.
  return new Response(`\ufeff${lineas.map((linea) => linea.map(celda).join(",")).join("\r\n")}\r\n`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="contactos.csv"',
      "cache-control": "private, no-store",
    },
  });
}
