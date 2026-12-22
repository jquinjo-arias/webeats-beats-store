"use client";

import { useRef, useState } from "react";
import { beats, type Beat } from "./beats";

export function useReproductor() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [beatActual, setBeatActual] = useState<Beat | null>(null);
  const [sonando, setSonando] = useState(false);
  const [tiempo, setTiempo] = useState(0);
  const [duracion, setDuracion] = useState(0);
  const [volumen, setVolumen] = useState(1);
  const [error, setError] = useState<string | null>(null);

  // Reproduce un beat, o lo pausa si ya está sonando.
  async function alternar(beat: Beat) {
    const audio = audioRef.current;
    if (!audio) return;

    if (beatActual?.nombre === beat.nombre && sonando) {
      audio.pause();
      return;
    }

    setError(null);
    // Solo cargamos el audio si es otro beat; así, al pausar, sigue donde iba.
    if (audio.getAttribute("src") !== beat.audio) {
      audio.src = beat.audio;
      setBeatActual(beat);
      setTiempo(0);
      setDuracion(0);
    }
    try {
      await audio.play();
    } catch (e) {
      // AbortError solo significa que se pausó o se cambió de beat antes de cargar.
      if (e instanceof DOMException && e.name === "AbortError") return;
      setSonando(false);
      setError(`No se pudo reproducir "${beat.nombre}". Intenta de nuevo.`);
      audio.removeAttribute("src");
    }
  }

  // paso = 1 va al siguiente y paso = -1 al anterior, dando la vuelta a la lista.
  function saltar(paso: 1 | -1) {
    const actual = beats.findIndex((b) => b.nombre === beatActual?.nombre);
    alternar(beats[(actual + paso + beats.length) % beats.length]);
  }

  function irA(segundos: number) {
    if (audioRef.current) audioRef.current.currentTime = segundos;
    setTiempo(segundos);
  }

  function cambiarVolumen(nuevo: number) {
    if (audioRef.current) audioRef.current.volume = nuevo;
    setVolumen(nuevo);
  }

  // Escuchamos al propio <audio> para que la página siempre diga la verdad,
  // aunque se pause desde los audífonos o el teclado.
  const eventosAudio = {
    onPlay: () => setSonando(true),
    onPause: () => setSonando(false),
    onEnded: () => irA(0),
    onTimeUpdate: (e: React.SyntheticEvent<HTMLAudioElement>) =>
      setTiempo(e.currentTarget.currentTime),
    onDurationChange: (e: React.SyntheticEvent<HTMLAudioElement>) => {
      const total = e.currentTarget.duration;
      setDuracion(Number.isFinite(total) ? total : 0);
    },
  };

  return {
    audioRef,
    eventosAudio,
    beatActual,
    sonando,
    tiempo,
    duracion,
    volumen,
    error,
    alternar,
    saltar,
    irA,
    cambiarVolumen,
  };
}
