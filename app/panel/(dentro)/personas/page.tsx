import BotonConfirmar from "@/components/panel/BotonConfirmar";
import Invitar from "@/components/panel/Invitar";
import { exigirSesion, leerPersonas } from "@/lib/cuentas";
import { sacarPersona } from "../../acciones";

export default async function PaginaPersonas() {
  const { user } = await exigirSesion();
  const personas = await leerPersonas();
  return (
    <>
      <h1 className="font-display text-3xl">Personas</h1>
      <p className="mt-2 text-hueso-suave">Quien esté aquí puede subir beats, cambiar precios e invitar a otros.</p>
      <ul className="my-6">
        {personas.map(({ id, name, email }) => (
          <li key={id} className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="font-bold">
                {name}
                {id === user.id && " (tú)"}
              </p>
              <p className="truncate text-hueso-suave">{email}</p>
            </div>
            {id !== user.id && (
              <BotonConfirmar
                texto="Quitar"
                titulo={`¿Quitar a ${name}?`}
                explicacion="Ya no podrá entrar al panel. Los beats que haya subido se quedan."
                alConfirmar={sacarPersona.bind(null, id)}
              />
            )}
          </li>
        ))}
      </ul>
      <Invitar />
    </>
  );
}
