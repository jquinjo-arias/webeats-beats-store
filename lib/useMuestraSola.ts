import { useEffect, useRef, useState } from "react";
import { crearMp3, leerAudio, ponerMarca } from "./audio";
import { ondaDe } from "./prepararArchivos";

const MINUTOS = 15; // más largo podría llenar la memoria del celular

type Creado = {
  mp3?: File;
  muestra?: { archivo: File; vista: string; onda: ReturnType<typeof ondaDe> };
};

// Con un solo archivo crea lo demás: el MP3 y la muestra con la marca de voz.
export function useMuestraSola(hayMarca: boolean, cada: number) {
  const [creado, setCreado] = useState<Creado>({});
  const [avance, setAvance] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const tarea = useRef<AbortController | null>(null);

  useEffect(() => () => tarea.current?.abort(), []);
  useEffect(() => () => void (creado.muestra && URL.revokeObjectURL(creado.muestra.vista)), [creado]);

  // Empieza de nuevo cada vez que cambia lo elegido. Con null, solo limpia.
  async function crear(origen: File | null, conMp3: boolean, conMuestra: boolean) {
    tarea.current?.abort();
    setCreado({});
    setError(null);
    setAvance(null);
    if (!origen || !(conMp3 || (conMuestra && hayMarca))) return;
    const { signal } = (tarea.current = new AbortController());
    const avisar = (texto: string) => !signal.aborted && setAvance(texto);
    try {
      avisar("Leyendo el beat");
      const beat = await leerAudio(origen);
      if (beat.duration > MINUTOS * 60) throw new Error("largo");
      const nuevo: Creado = {};
      if (conMuestra && hayMarca) {
        const respuesta = await fetch("/panel/marca", { signal });
        if (!respuesta.ok) throw new Error("marca");
        avisar("Poniendo tu marca de voz");
        const mezcla = await ponerMarca(beat, await leerAudio(await respuesta.blob()), cada);
        const archivo = await crearMp3(mezcla, 128, "muestra.mp3", (n) => avisar(`Creando la muestra: ${n} %`), signal);
        // La onda sale del beat limpio, para que la voz no la cambie.
        nuevo.muestra = { archivo, vista: URL.createObjectURL(archivo), onda: ondaDe(beat) };
      }
      if (conMp3) nuevo.mp3 = await crearMp3(beat, 320, "completo.mp3", (n) => avisar(`Creando el MP3: ${n} %`), signal);
      if (!signal.aborted) setCreado(nuevo);
    } catch (e) {
      if (signal.aborted) return;
      const motivo = e instanceof Error ? e.message : "";
      setError(
        motivo === "largo" ? `El beat dura más de ${MINUTOS} minutos. Elige tú la muestra y el MP3.`
        : motivo === "marca" ? "No se pudo cargar tu marca de voz. Revísala en Ajustes."
        : "No se pudo leer ese archivo. Prueba con otro, o elige tú la muestra y el MP3.",
      );
    }
    if (!signal.aborted) setAvance(null);
  }

  return { ...creado, avance, error, crear };
}
