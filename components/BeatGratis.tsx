"use client";

import { useState } from "react";
import { pedirGratis } from "@/app/(tienda)/acciones";
import type { Beat } from "@/lib/beats";
import { nombreTienda } from "@/lib/tienda";
import Dialogo from "./Dialogo";
import Campo from "./panel/Campo";

// Regala el MP3 a cambio del correo.
export default function BeatGratis({ beat }: { beat: Beat }) {
  const [abierto, setAbierto] = useState(false);
  const [enlace, setEnlace] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    setOcupado(true);
    setError("");
    try {
      const respuesta = await pedirGratis(beat.id, String(datos.get("correo")), datos.get("acepta") === "on");
      setEnlace(respuesta.enlace ?? "");
      setError(respuesta.error ?? "");
    } catch {
      setError("No hay conexión. Prueba otra vez.");
    }
    setOcupado(false);
  }

  return (
    <>
      <button onClick={() => setAbierto(true)} className="boton">
        Descargar gratis
      </button>
      {abierto && (
        <Dialogo titulo="titulo-gratis" alCerrar={() => setAbierto(false)} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl">
          <div className="p-6">
            <h2 id="titulo-gratis" className="text-xl font-bold">{beat.nombre}, gratis</h2>
            {enlace ? (
              <>
                <p className="mt-2 text-hueso-suave">Ya puedes descargarlo. El enlace sirve durante una hora.</p>
                <a href={enlace} className="boton boton-acento mt-5 block py-3">Descargar MP3</a>
              </>
            ) : (
              <form onSubmit={enviar} className="mt-2 space-y-4">
                <p className="text-hueso-suave">Úsalo para practicar o en canciones con las que no ganes dinero. Para venderlas, compra una licencia.</p>
                <Campo etiqueta="Tu correo" name="correo" type="email" autoComplete="email" maxLength={200} required />
                <label className="flex cursor-pointer gap-3">
                  <input type="checkbox" name="acepta" required className="mt-1 h-5 w-5 shrink-0 accent-acento" />
                  <span>Acepto que {nombreTienda} guarde mi correo para enviarme novedades. Puedo pedir que lo borren.</span>
                </label>
                {error && <p role="alert" className="text-acento">{error}</p>}
                <button disabled={ocupado} className="boton boton-acento w-full py-3">{ocupado ? "Un momento" : "Recibir el beat"}</button>
              </form>
            )}
            <button onClick={() => setAbierto(false)} className="mt-3 w-full py-2 text-hueso-suave hover:text-hueso">Cerrar</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}
