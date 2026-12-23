import BotonConfirmar from "@/components/panel/BotonConfirmar";
import { consultar } from "@/lib/base";
import { exigirSesion } from "@/lib/cuentas";
import { formatoFecha } from "@/lib/tienda";
import { borrarContacto } from "../../acciones";

const MAXIMO = 100;

export default async function PaginaContactos() {
  await exigirSesion();
  const [contactos, [{ total }]] = await Promise.all([
    consultar<{ correo: string; beat: string; creado: Date }>(
      `select c.correo, coalesce(b.nombre, c.beat) beat, c.creado from contactos c left join beats b on b.id = c.beat order by c.creado desc limit ${MAXIMO}`,
    ),
    consultar<{ total: number }>("select count(*)::int total from contactos"),
  ]);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">Contactos</h1>
        {total > 0 && <a href="/panel/contactos/csv" className="boton">Descargar lista</a>}
      </div>
      <p className="mt-2 text-hueso-suave">
        Quienes dejaron su correo por un beat gratis y aceptaron recibir novedades. Si alguien pide que lo borres, bórralo aquí y también de donde hayas copiado la lista.
      </p>
      {total === 0 ? (
        <p className="mt-8 text-lg">Todavía no hay contactos. Abre un beat y activa “Regalar el MP3 completo” para empezar.</p>
      ) : (
        <ul className="mt-5">
          {contactos.map(({ correo, beat, creado }) => (
            <li key={correo} className="flex items-center justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate font-bold">{correo}</p>
                <p className="text-[0.9375rem] text-hueso-suave">{beat}, {formatoFecha(creado)}</p>
              </div>
              <BotonConfirmar
                texto="Borrar"
                titulo="¿Borrar este correo?"
                explicacion={`${correo} sale de la lista y no se puede recuperar.`}
                alConfirmar={borrarContacto.bind(null, correo)}
              />
            </li>
          ))}
        </ul>
      )}
      {total > MAXIMO && <p className="mt-5 text-hueso-suave">Aquí ves los últimos {MAXIMO} de {total}. La lista descargada los trae todos.</p>}
    </>
  );
}
