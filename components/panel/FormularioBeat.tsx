"use client";

import { useEffect, useState } from "react";
import { eliminarBeat, guardarBeat } from "@/app/panel/acciones";
import { LICENCIAS } from "@/lib/beats";
import type { Ajustes } from "@/lib/catalogo";
import { FOTOS_PORTADA, TONALIDADES } from "@/lib/opciones";
import type { BeatPanel } from "@/lib/panel";
import { leerOnda, recortarPortada } from "@/lib/prepararArchivos";
import { subirArchivo } from "@/lib/subir";
import { useMuestraSola } from "@/lib/useMuestraSola";
import { formatoTiempo } from "@/lib/tienda";
import { TIPOS, type TipoArchivo } from "@/lib/tiposArchivo";
import Portada from "../Portada";
import BotonConfirmar from "./BotonConfirmar";
import Campo from "./Campo";
import CampoPrecio from "./CampoPrecio";
import Encabezado from "./Encabezado";
import Seccion from "./Seccion";

type Props = {
  beat?: BeatPanel; // sin beat, es uno nuevo
  generos: string[];
  habituales: Ajustes;
};

// Un error que ya viene explicado para quien usa el panel.
class Aviso extends Error {}

export default function FormularioBeat({ beat, generos, habituales }: Props) {
  const [portada, setPortada] = useState(beat?.portada ?? FOTOS_PORTADA[0]);
  const [foto, setFoto] = useState<{ archivo: File; vista: string } | null>(null);
  const [muestra, setMuestra] = useState<{ archivo: File; vista: string } | null>(null);
  const [completos, setCompletos] = useState<{ mp3: File | null; wav: File | null }>({ mp3: null, wav: null });
  // Al editar empieza apagado, para no cambiar sin querer lo que ya estaba.
  const [automatico, setAutomatico] = useState(!beat);
  const hayMarca = habituales.marca !== "";
  const solo = useMuestraSola(hayMarca, Number(habituales.marca_cada));
  const [avance, setAvance] = useState<string | null>(null); // lo que se está haciendo
  const [error, setError] = useState<string | null>(null);

  // Las vistas previas ocupan memoria hasta que se sueltan.
  useEffect(() => () => void (foto && URL.revokeObjectURL(foto.vista)), [foto]);
  useEffect(() => () => void (muestra && URL.revokeObjectURL(muestra.vista)), [muestra]);

  // Avisa si se cierra la página a mitad de una subida.
  const ocupado = avance !== null;
  useEffect(() => {
    if (!ocupado) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [ocupado]);

  // Cada vez que cambia un archivo, se vuelve a crear lo que falte. Lo que la
  // persona eligió a mano siempre gana.
  function preparar(cambio: { mp3?: File | null; wav?: File | null; muestra?: File | null; automatico?: boolean }) {
    const { mp3, wav } = { ...completos, ...cambio };
    const suya = cambio.muestra === undefined ? muestra : cambio.muestra;
    setCompletos({ mp3, wav });
    solo.crear((cambio.automatico ?? automatico) ? (wav ?? mp3) : null, !mp3, !suya);
  }

  const sonido: { archivo: File; vista: string; onda?: Awaited<ReturnType<typeof leerOnda>> } | undefined = muestra ?? solo.muestra; // la muestra que se va a subir

  async function elegirFoto(archivo: File | undefined) {
    if (!archivo) return;
    setError(null);
    try {
      const recortada = await recortarPortada(archivo);
      setFoto({ archivo: recortada, vista: URL.createObjectURL(recortada) });
    } catch {
      setError("No se pudo leer esa imagen. Prueba con un JPG o un PNG.");
    }
  }

  async function subir(tipo: TipoArchivo, archivo: File) {
    const { texto } = TIPOS[tipo];
    setAvance(`Subiendo ${texto}`);
    try {
      return await subirArchivo(tipo, archivo, (porcentaje) => setAvance(`Subiendo ${texto}: ${porcentaje} %`));
    } catch (e) {
      console.error(e);
      throw new Aviso(`No se pudo subir ${texto}. Revisa tu conexión y vuelve a guardar.`);
    }
  }

  async function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const campo = (nombre: string) => String(datos.get(nombre) ?? "");
    const precio = (nombre: string) => (campo(nombre) ? Number(campo(nombre).replace(/\D/g, "")) : null);

    setError(null);
    try {
      if (!sonido && !beat) throw new Aviso("Falta el MP3 de muestra.");
      if (LICENCIAS.every((licencia) => precio(licencia.campo) === null)) throw new Aviso("Pon el precio de al menos una licencia.");

      let onda = { duracion: beat?.duracion ?? 0, picos: beat?.picos ?? [] };
      let audio = beat?.audio ?? "";
      if (sonido) {
        setAvance("Leyendo la muestra");
        onda =
          sonido.onda ??
          (await leerOnda(sonido.archivo).catch(() => {
            throw new Aviso("No se pudo leer el MP3 de muestra. Prueba con otro archivo.");
          }));
        audio = await subir("muestra", sonido.archivo);
      }
      const mp3 = completos.mp3 ?? solo.mp3;
      const { wav } = completos;
      const nuevos = {
        portada: foto ? await subir("portada", foto.archivo) : portada,
        archivo_mp3: mp3 ? await subir("mp3", mp3) : (beat?.archivo_mp3 ?? null),
        archivo_wav: wav ? await subir("wav", wav) : (beat?.archivo_wav ?? null),
      };

      setAvance("Guardando");
      const fallo = await guardarBeat(beat?.id ?? null, {
        ...onda,
        ...nuevos,
        audio,
        nombre: campo("nombre"),
        genero: campo("genero"),
        bpm: Number(campo("bpm")),
        tonalidad: campo("tonalidad"),
        precio_mp3: precio("precio_mp3"),
        precio_wav: precio("precio_wav"),
        precio_exclusiva: precio("precio_exclusiva"),
        publicado: datos.get("publicado") === "on",
        gratis: datos.get("gratis") === "on",
      });
      if (fallo) throw new Aviso(fallo);
    } catch (e) {
      setAvance(null);
      setError(e instanceof Aviso ? e.message : "No se pudo guardar. Prueba otra vez.");
    }
  }

  return (
    <form onSubmit={guardar}>
      <Encabezado titulo={beat ? beat.nombre : "Subir beat"}>
        {beat && (
          <BotonConfirmar
            texto="Borrar"
            titulo={`¿Borrar ${beat.nombre}?`}
            explicacion="Se borran también sus archivos y no se pueden recuperar. Si solo quieres sacarlo de la tienda, ocúltalo."
            alConfirmar={() => eliminarBeat(beat.id)}
          />
        )}
      </Encabezado>

      <fieldset disabled={ocupado} className="space-y-8 disabled:opacity-60 lg:space-y-10">
        <Seccion id="datos" titulo="Datos" texto="Lo que se ve en el catálogo y lo que usan los filtros.">
          <div className="grid gap-x-8 gap-y-7 sm:grid-cols-[13rem_1fr]">
            <fieldset>
              <legend className="mb-1.5 font-bold">Portada</legend>
              {foto ? (
                // eslint-disable-next-line @next/next/no-img-element -- es una vista previa que solo existe en este navegador
                <img src={foto.vista} alt="" className="aspect-square w-52 rounded-2xl object-cover" />
              ) : (
                <Portada tipo={portada} grande className="w-52 rounded-2xl" />
              )}
              <label className="boton boton-suave mt-3 block w-52 cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-acento">
                Elegir imagen
                <input type="file" accept="image/*" onChange={(e) => elegirFoto(e.target.files?.[0])} className="sr-only" />
              </label>
              <div className="mt-3 flex gap-2">
                {FOTOS_PORTADA.map((opcion, i) => (
                  <button
                    key={opcion}
                    type="button"
                    aria-label={`Usar la foto ${i + 1}`}
                    aria-pressed={!foto && portada === opcion}
                    onClick={() => {
                      setFoto(null);
                      setPortada(opcion);
                    }}
                    className="overflow-hidden rounded-lg aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-acento"
                  >
                    <Portada tipo={opcion} className="w-12" />
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="grid content-start gap-5 sm:grid-cols-2">
              <Campo etiqueta="Nombre" name="nombre" defaultValue={beat?.nombre} maxLength={80} required className="sm:col-span-2" />
              <Campo etiqueta="Género" name="genero" list="generos" defaultValue={beat?.genero} maxLength={40} autoComplete="off" required />
              <datalist id="generos">
                {generos.map((genero) => (
                  <option key={genero} value={genero} />
                ))}
              </datalist>
              <Campo etiqueta="BPM" name="bpm" type="number" min={40} max={250} defaultValue={beat?.bpm} required />
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-bold">Tonalidad</span>
                <select name="tonalidad" defaultValue={beat?.tonalidad ?? ""} required className="campo lista w-full">
                  <option value="" disabled>
                    Elegir
                  </option>
                  {TONALIDADES.map((tonalidad) => (
                    <option key={tonalidad}>{tonalidad}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </Seccion>

        <Seccion
          id="archivos"
          titulo="Archivos"
          texto={
            hayMarca ? (
              "Elige el WAV y el panel crea el MP3 y la muestra con tu marca de voz. También puedes elegirlos tú."
            ) : (
              <>
                Elige el WAV y el panel crea el MP3.{" "}
                <a href="/panel/ajustes#marca" target="_blank" className="text-hueso underline underline-offset-4 hover:text-acento">
                  Sube tu marca de voz
                </a>{" "}
                y también creará la muestra.
              </>
            )
          }
        >
          <div className="grid gap-x-6 gap-y-7 sm:grid-cols-3">
            <CampoArchivo
              etiqueta="WAV completo"
              accept=".wav,audio/wav"
              ayuda="Para la licencia WAV y la exclusiva. Queda privado."
              estado={beat?.archivo_wav && <Descarga id={beat.id} tipo="wav" />}
              maximo={300}
              alElegir={(wav) => preparar({ wav })}
            />
            <CampoArchivo
              etiqueta="MP3 completo"
              accept=".mp3,audio/mpeg"
              ayuda="Sin marca de voz. Queda privado."
              estado={solo.mp3 ? "Creado desde el WAV" : beat?.archivo_mp3 && <Descarga id={beat.id} tipo="mp3" />}
              maximo={50}
              alElegir={(mp3) => preparar({ mp3 })}
            />
            <CampoArchivo
              etiqueta="Muestra"
              accept=".mp3,audio/mpeg"
              ayuda="Con tu marca de voz. Es lo que todos pueden oír."
              estado={solo.muestra ? "Creada con tu marca de voz" : beat && `Subida, dura ${formatoTiempo(Math.round(beat.duracion))}`}
              maximo={20}
              alElegir={(archivo) => {
                setMuestra(archivo && { archivo, vista: URL.createObjectURL(archivo) });
                preparar({ muestra: archivo });
              }}
            />
          </div>
          {beat && (completos.wav || completos.mp3) && (
            <label className="mt-4 flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                role="switch"
                checked={automatico}
                onChange={(e) => {
                  setAutomatico(e.target.checked);
                  preparar({ automatico: e.target.checked });
                }}
                className="interruptor"
              />
              <span className="font-bold">Crear de nuevo lo demás con este archivo</span>
            </label>
          )}
          <p role="status" className="mt-4 tabular-nums text-hueso-suave empty:hidden">
            {solo.avance}
          </p>
          {solo.error && (
            <p role="alert" className="mt-4 text-acento">
              {solo.error}
            </p>
          )}
          {(sonido || beat) && (
            <div className="mt-4">
              {sonido && <p className="mb-2">Escucha la muestra antes de subirla:</p>}
              <audio controls preload="none" aria-label="Escuchar la muestra" src={sonido?.vista ?? beat?.audio} className="h-11 w-full" />
            </div>
          )}
        </Seccion>

        <Seccion id="precios" titulo="Precios" texto="En pesos colombianos. Deja vacía la licencia que no quieras vender.">
          <div className="grid gap-4 sm:grid-cols-3">
            {LICENCIAS.map(({ tipo, campo }) => (
              <CampoPrecio key={campo} etiqueta={tipo} name={campo} inicial={beat ? String(beat[campo] ?? "") : habituales[campo]} />
            ))}
          </div>
        </Seccion>

        <Seccion id="publicar" titulo="Publicar">
          <div className="space-y-5">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                role="switch"
                name="publicado"
                defaultChecked={beat?.publicado ?? true}
                disabled={beat?.vendido}
                className="interruptor"
              />
              <span className="font-bold">{beat?.vendido ? "La exclusiva se vendió, así que no se muestra" : "Mostrar en la tienda"}</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" role="switch" name="gratis" defaultChecked={beat?.gratis ?? false} className="interruptor" />
              <span>
                <span className="block font-bold">Regalar el MP3 completo a cambio del correo</span>
                <span className="block text-[0.9375rem] text-hueso-suave">
                  Cualquiera podrá descargarlo sin marca de voz. Los correos quedan en Contactos.
                </span>
              </span>
            </label>
          </div>
        </Seccion>
      </fieldset>

      <div className="mt-8 flex lg:pl-[18.5rem] flex-wrap items-center gap-x-4 gap-y-3">
        <button disabled={ocupado || solo.avance !== null} className="boton boton-acento px-6 py-2.5">
          {ocupado ? "Guardando" : solo.avance ? "Preparando" : beat ? "Guardar cambios" : "Subir beat"}
        </button>
        <p role="status" className="tabular-nums text-hueso-suave">
          {avance}
        </p>
        {error && (
          <p role="alert" className="text-acento">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}

function Descarga({ id, tipo }: { id: string; tipo: string }) {
  return (
    <a href={`/panel/archivos/${id}/${tipo}`} className="underline underline-offset-4 hover:text-acento">
      Descargar el actual
    </a>
  );
}

type PropsArchivo = {
  etiqueta: string;
  accept: string;
  ayuda: string;
  estado?: React.ReactNode; // lo que ya hay subido
  maximo: number; // en MB
  alElegir?: (archivo: File | null) => void;
};

function CampoArchivo({ etiqueta, accept, ayuda, estado, maximo, alElegir }: PropsArchivo) {
  const [elegido, setElegido] = useState("");
  const [error, setError] = useState("");

  function elegir(e: React.ChangeEvent<HTMLInputElement>) {
    let archivo = e.target.files?.[0] ?? null;
    const extension = accept.split(",")[0];
    let fallo = "";
    if (archivo && !archivo.name.toLowerCase().endsWith(extension)) fallo = `Debe ser un archivo ${extension.slice(1).toUpperCase()}.`;
    else if (archivo && archivo.size > maximo * 1024 * 1024) fallo = `Pesa más de ${maximo} MB.`;
    if (fallo) {
      e.target.value = "";
      archivo = null;
    }
    setError(fallo);
    setElegido(archivo?.name ?? "");
    alElegir?.(archivo);
  }

  return (
    <div className="flex flex-col">
      <p className="font-bold">{etiqueta}</p>
      <p className="mb-4 mt-1 flex-1 text-[0.9375rem] text-hueso-suave">{ayuda}</p>
      <p className={`mb-3 truncate text-[0.9375rem] ${error ? "text-acento" : ""}`}>{error || elegido || estado || "Sin archivo"}</p>
      <label className="boton boton-suave block cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-acento">
        {elegido || estado ? "Cambiar" : "Elegir"}
        <input type="file" accept={accept} aria-label={etiqueta} onChange={elegir} className="sr-only" />
      </label>
    </div>
  );
}
