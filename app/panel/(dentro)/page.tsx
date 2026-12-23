import Link from "next/link";
import FilaPanel from "@/components/panel/FilaPanel";
import { leerTodos } from "@/lib/panel";
import { exigirSesion } from "@/lib/cuentas";

export default async function PaginaPanel() {
  await exigirSesion();
  const beats = await leerTodos();
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">Beats</h1>
        <Link href="/panel/beats/nuevo" className="boton boton-acento">
          Subir beat
        </Link>
      </div>
      {beats.length === 0 ? (
        <p className="text-lg text-hueso-suave">Todavía no hay beats. Sube el primero.</p>
      ) : (
        <ul>
          {beats.map(({ id, nombre, portada, genero, bpm, publicado, archivo_mp3, archivo_wav, precio_mp3, precio_wav, precio_exclusiva, vendido }) => {
            // El WAV hace falta para vender WAV o la exclusiva.
            const falta = [
              precio_mp3 !== null && !archivo_mp3 && "el MP3 completo",
              (precio_wav !== null || precio_exclusiva !== null) && !archivo_wav && "el WAV",
            ].filter((parte) => parte !== false);
            return (
              <FilaPanel key={id} id={id} nombre={nombre} portada={portada} publicado={publicado} vendido={vendido} detalle={`${genero}, ${bpm} BPM`} falta={falta.join(" y ")} />
            );
          })}
        </ul>
      )}
    </>
  );
}
