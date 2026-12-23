"use client";

import { uploadPresigned } from "@vercel/blob/client";
import { useEffect, useState } from "react";
import { eliminarBeat, guardarBeat } from "@/app/panel/acciones";
import { LICENCIAS } from "@/lib/beats";
import type { Ajustes } from "@/lib/catalogo";
import { DIBUJOS, TONALIDADES } from "@/lib/opciones";
import type { BeatPanel } from "@/lib/panel";
import { leerOnda, recortarPortada } from "@/lib/prepararArchivos";
import { formatoTiempo } from "@/lib/tienda";
import Portada from "../Portada";
import BotonQuitar from "./BotonQuitar";
import Campo from "./Campo";
import CampoPrecio from "./CampoPrecio";

type Props = {
  beat?: BeatPanel; // sin beat, es uno nuevo
  generos: string[];
  habituales: Ajustes;
};

type Tipo = "muestra" | "portada" | "mp3" | "wav";

const DESTINOS = {
  muestra: { carpeta: "muestras", fin: "mp3", acceso: "public", contenido: "audio/mpeg", texto: "la muestra" },
  portada: { carpeta: "portadas", fin: "jpg", acceso: "public", contenido: "image/jpeg", texto: "la portada" },
  mp3: { carpeta: "completos", fin: "mp3", acceso: "private", contenido: "audio/mpeg", texto: "el MP3 completo" },
  wav: { carpeta: "completos", fin: "wav", acceso: "private", contenido: "audio/wav", texto: "el WAV" },
} as const;

// Un error que ya viene explicado para quien usa el panel.
class Aviso extends Error {}

export default function FormularioBeat({ beat, generos, habituales }: Props) {
  const [portada, setPortada] = useState(beat?.portada ?? DIBUJOS[0]);
  const [foto, setFoto] = useState<{ archivo: File; vista: string } | null>(null);
  const [muestra, setMuestra] = useState<{ archivo: File; vista: string } | null>(null);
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

  async function subir(tipo: Tipo, archivo: File) {
    const { carpeta, fin, acceso, contenido, texto } = DESTINOS[tipo];
    setAvance(`Subiendo ${texto}`);
    try {
      // Un nombre al azar, para que nadie lo adivine ni se repita.
      return await uploadPresigned(`${carpeta}/${crypto.randomUUID()}.${fin}`, archivo, {
        access: acceso,
        contentType: contenido,
        handleUploadUrl: "/api/subir",
        clientPayload: tipo,
        onUploadProgress: ({ percentage }) => setAvance(`Subiendo ${texto}: ${Math.round(percentage)} %`),
      });
    } catch (e) {
      console.error(e);
      throw new Aviso(`No se pudo subir ${texto}. Revisa tu conexión y vuelve a guardar.`);
    }
  }

  async function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const campo = (nombre: string) => String(datos.get(nombre) ?? "");
    const archivo = (nombre: string) => {
      const elegido = datos.get(nombre);
      return elegido instanceof File && elegido.size > 0 ? elegido : null;
    };
    const precio = (nombre: string) => (campo(nombre) ? Number(campo(nombre).replace(/\D/g, "")) : null);

    setError(null);
    try {
      if (!muestra && !beat) throw new Aviso("Falta el MP3 de muestra.");
      if (LICENCIAS.every((licencia) => precio(licencia.campo) === null)) throw new Aviso("Pon el precio de al menos una licencia.");

      let onda = { duracion: beat?.duracion ?? 0, picos: beat?.picos ?? [] };
      let audio = beat?.audio ?? "";
      if (muestra) {
        setAvance("Leyendo la muestra");
        onda = await leerOnda(muestra.archivo).catch(() => {
          throw new Aviso("No se pudo leer el MP3 de muestra. Prueba con otro archivo.");
        });
        audio = (await subir("muestra", muestra.archivo)).url;
      }
      const mp3 = archivo("completo-mp3");
      const wav = archivo("completo-wav");
      const nuevos = {
        portada: foto ? (await subir("portada", foto.archivo)).url : portada,
        archivo_mp3: mp3 ? (await subir("mp3", mp3)).pathname : (beat?.archivo_mp3 ?? null),
        archivo_wav: wav ? (await subir("wav", wav)).pathname : (beat?.archivo_wav ?? null),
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
      });
      if (fallo) throw new Aviso(fallo);
    } catch (e) {
      setAvance(null);
      setError(e instanceof Aviso ? e.message : "No se pudo guardar. Prueba otra vez.");
    }
  }

  return (
    <form onSubmit={guardar}>
      <div className="mb-7 flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl">{beat ? beat.nombre : "Subir beat"}</h1>
        {beat && (
          <BotonQuitar
            texto="Borrar"
            titulo={`¿Borrar ${beat.nombre}?`}
            explicacion="Se borran también sus archivos y no se pueden recuperar. Si solo quieres sacarlo de la tienda, ocúltalo."
            alConfirmar={() => eliminarBeat(beat.id)}
          />
        )}
      </div>

      <fieldset disabled={ocupado} className="space-y-10 disabled:opacity-60">
        <div className="grid gap-x-8 gap-y-7 sm:grid-cols-[13rem_1fr]">
          <fieldset>
            <legend className="mb-1.5 font-bold">Portada</legend>
            {foto ? (
              // eslint-disable-next-line @next/next/no-img-element -- es una vista previa que solo existe en este navegador
              <img src={foto.vista} alt="" className="aspect-square w-52 rounded-2xl object-cover" />
            ) : (
              <Portada tipo={portada} className="w-52 rounded-2xl" />
            )}
            <label className="boton boton-suave mt-3 block w-52 cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-acento">
              Elegir imagen
              <input type="file" accept="image/*" onChange={(e) => elegirFoto(e.target.files?.[0])} className="sr-only" />
            </label>
            <div className="mt-3 flex gap-2">
              {DIBUJOS.map((dibujo, i) => (
                <button
                  key={dibujo}
                  type="button"
                  aria-label={`Usar el dibujo ${i + 1}`}
                  aria-pressed={!foto && portada === dibujo}
                  onClick={() => {
                    setFoto(null);
                    setPortada(dibujo);
                  }}
                  className="overflow-hidden rounded-lg aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-acento"
                >
                  <Portada tipo={dibujo} className="w-12" />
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

        <section aria-labelledby="titulo-archivos">
          <h2 id="titulo-archivos" className="mb-4 text-xl font-bold">
            Archivos
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <CampoArchivo
              etiqueta="Muestra"
              name="muestra"
              accept=".mp3,audio/mpeg"
              ayuda="MP3 con tu marca de voz. Es lo que todos pueden oír."
              estado={beat && `Subida, dura ${formatoTiempo(Math.round(beat.duracion))}`}
              maximo={20}
              alElegir={(archivo) => setMuestra(archivo && { archivo, vista: URL.createObjectURL(archivo) })}
            />
            <CampoArchivo
              etiqueta="MP3 completo"
              name="completo-mp3"
              accept=".mp3,audio/mpeg"
              ayuda="Sin marca de voz. Queda privado."
              estado={beat?.archivo_mp3 && <Descarga id={beat.id} tipo="mp3" />}
              maximo={50}
            />
            <CampoArchivo
              etiqueta="WAV completo"
              name="completo-wav"
              accept=".wav,audio/wav"
              ayuda="Para la licencia WAV y la exclusiva. Queda privado."
              estado={beat?.archivo_wav && <Descarga id={beat.id} tipo="wav" />}
              maximo={300}
            />
          </div>
          {(muestra || beat) && <audio controls preload="none" src={muestra?.vista ?? beat?.audio} className="mt-4 h-11 w-full" />}
        </section>

        <fieldset>
          <legend className="text-xl font-bold">Precios</legend>
          <p className="mb-4 mt-1 text-hueso-suave">En pesos colombianos. Deja vacía la licencia que no quieras vender.</p>
          <div className="grid gap-4 sm:grid-cols-3">
            {LICENCIAS.map(({ tipo, campo }) => (
              <CampoPrecio key={campo} etiqueta={tipo} name={campo} inicial={beat ? String(beat[campo] ?? "") : habituales[campo]} />
            ))}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" role="switch" name="publicado" defaultChecked={beat?.publicado ?? true} className="interruptor" />
          <span className="font-bold">Mostrar en la tienda</span>
        </label>
      </fieldset>

      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
        <button disabled={ocupado} className="boton boton-acento px-6 py-2.5">
          {ocupado ? "Guardando" : beat ? "Guardar cambios" : "Subir beat"}
        </button>
        <p role="status" className="tabular-nums text-hueso-suave">
          {avance}
        </p>
        {error && <p role="alert" className="text-acento">{error}</p>}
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
  name: string;
  accept: string;
  ayuda: string;
  estado?: React.ReactNode; // lo que ya hay subido
  maximo: number; // en MB
  alElegir?: (archivo: File | null) => void;
};

function CampoArchivo({ etiqueta, name, accept, ayuda, estado, maximo, alElegir }: PropsArchivo) {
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
    <div className="flex flex-col rounded-2xl bg-tarjeta p-4">
      <p className="font-bold">{etiqueta}</p>
      <p className="mb-4 mt-1 flex-1 text-[0.9375rem] text-hueso-suave">{ayuda}</p>
      <p className={`mb-3 truncate text-[0.9375rem] ${error ? "text-acento" : ""}`}>{error || elegido || estado || "Sin archivo"}</p>
      <label className="boton boton-suave block cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-acento">
        {elegido || estado ? "Cambiar" : "Elegir"}
        <input type="file" name={name} accept={accept} aria-label={etiqueta} onChange={elegir} className="sr-only" />
      </label>
    </div>
  );
}
