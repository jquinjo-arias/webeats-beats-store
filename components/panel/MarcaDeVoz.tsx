"use client";

import { useState, useTransition } from "react";
import { guardarMarca } from "@/app/panel/acciones";
import { crearMp3, leerAudio, quitarSilencio } from "@/lib/audio";
import { subirArchivo } from "@/lib/subir";
import BotonConfirmar from "./BotonConfirmar";
import Seccion from "./Seccion";

const MAXIMO = 12; // segundos

export default function MarcaDeVoz({ marca, cada }: { marca: string; cada: string }) {
  const [mensaje, setMensaje] = useState("");
  const [trabajando, empezar] = useTransition();

  function elegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = ""; // permite elegir el mismo archivo otra vez
    if (!archivo) return;
    setMensaje("");
    empezar(async () => {
      try {
        const audio = await leerAudio(archivo)
          .then(quitarSilencio)
          .catch(() => null);
        if (!audio) return setMensaje("No se pudo oír nada en ese archivo. Prueba con otro.");
        if (audio.duration > MAXIMO) return setMensaje(`Dura ${Math.round(audio.duration)} segundos. Debe durar ${MAXIMO} o menos.`);
        const mp3 = await crearMp3(audio, 192, "marca.mp3", () => {});
        const fallo = await guardarMarca(await subirArchivo("marca", mp3, () => {}), cada);
        setMensaje(fallo ?? "Lista. Los próximos beats la llevarán en su muestra.");
      } catch (error) {
        console.error(error);
        setMensaje("No se pudo subir. Prueba otra vez.");
      }
    });
  }

  return (
    <div className="mt-12">
      <Seccion
        id="marca"
        titulo="Marca de voz"
        texto={`Es la voz que suena encima de las muestras, por ejemplo tu nombre. Con ella, el panel crea la muestra de cada beat. Puede ser una nota de voz de tu celular, de hasta ${MAXIMO} segundos.`}
      >
        {marca && <audio key={marca} controls preload="none" src={`/panel/marca?v=${marca.slice(-12, -4)}`} className="mb-4 h-11 w-full" />}
        <div className="flex flex-wrap items-center gap-2">
          <label className={`boton cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-acento ${trabajando ? "opacity-60" : ""}`}>
            {trabajando ? "Un momento" : marca ? "Cambiar audio" : "Elegir audio"}
            <input
              type="file"
              accept="audio/*,.mp3,.wav,.m4a,.ogg,.opus"
              disabled={trabajando}
              onChange={elegir}
              aria-label="Audio de la marca de voz"
              className="sr-only"
            />
          </label>
          {marca && (
            <BotonConfirmar
              texto="Quitar"
              ocupado="Quitando"
              titulo="¿Quitar la marca de voz?"
              explicacion="Los beats que ya subiste no cambian. En los próximos tendrás que elegir tú la muestra."
              alConfirmar={() => guardarMarca("", cada)}
            />
          )}
        </div>
        {marca && (
          <label className="mt-5 flex flex-wrap items-center gap-3">
            <span className="font-bold">Suena cada</span>
            <select
              defaultValue={cada}
              onChange={(e) => {
                const nuevo = e.target.value;
                empezar(async () => setMensaje((await guardarMarca(marca, nuevo)) ?? "Guardado."));
              }}
              className="campo lista w-44"
            >
              {["10", "15", "20", "30"].map((n) => (
                <option key={n} value={n}>
                  {n} segundos
                </option>
              ))}
            </select>
          </label>
        )}
        <p role="status" className="mt-3 empty:hidden">
          {mensaje}
        </p>
      </Seccion>
    </div>
  );
}
