"use client";

import { useRef, useState } from "react";
import type { Beat } from "./beats";

export function useReproductor() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [beatActual, setBeatActual] = useState<Beat | null>(null);
  const [sonando, setSonando] = useState(false);
  const [tiempo, setTiempo] = useState(0);
  const [volumen, setVolumen] = useState(1);
  const [cola, setCola] = useState<Beat[]>([]); // en qué orden saltar
  const oido = useRef({ id: "", segundos: 0, ultimo: 0 }); // cuánto se ha oído del beat puesto
  const contados = useRef(new Set<string>());
  const [error, setError] = useState<string | null>(null);

  // Reproduce un beat, o lo pausa si ya está sonando. "lista" son los beats
  // que se ven en pantalla, para que "siguiente" respete los filtros.
  async function alternar(beat: Beat, lista = cola) {
    const audio = audioRef.current;
    if (!audio) return;
    setCola(lista);

    if (beatActual?.id === beat.id && sonando) {
      audio.pause();
      return;
    }

    setError(null);
    // Solo cargamos el audio si es otro beat; así, al pausar, sigue donde iba.
    if (beatActual?.id !== beat.id || !audio.getAttribute("src")) {
      audio.src = beat.audio;
      setBeatActual(beat);
      setTiempo(0);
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
    const actual = cola.findIndex((b) => b.id === beatActual?.id);
    alternar(cola[(actual + paso + cola.length) % cola.length]);
  }

  // Mueve un beat a otro punto. Si no era el que estaba puesto, lo reproduce.
  function irA(beat: Beat, segundos: number, lista = cola) {
    const audio = audioRef.current;
    if (!audio) return;
    if (beatActual?.id !== beat.id || !audio.getAttribute("src")) alternar(beat, lista);
    audio.currentTime = segundos;
    setTiempo(segundos);
  }

  function cambiarVolumen(nuevo: number) {
    if (audioRef.current) audioRef.current.volume = nuevo;
    setVolumen(nuevo);
  }

  // Avisa al servidor cuando alguien oye 10 segundos de un beat, una vez por
  // visita. Los saltos no cuentan: solo suma lo que de verdad sonó.
  function contarEscucha(segundo: number) {
    if (!beatActual) return;
    const { id } = beatActual;
    if (oido.current.id !== id) oido.current = { id, segundos: 0, ultimo: segundo };
    const paso = segundo - oido.current.ultimo;
    oido.current.ultimo = segundo;
    if (paso > 0 && paso < 2) oido.current.segundos += paso;
    if (oido.current.segundos < 10 || contados.current.has(id)) return;
    contados.current.add(id);
    navigator.sendBeacon("/api/escucha", id);
  }

  // Escuchamos al propio <audio> para que la página siempre diga la verdad,
  // aunque se pause desde los audífonos o el teclado.
  const eventosAudio = {
    onPlay: () => setSonando(true),
    onPause: () => setSonando(false),
    onEnded: () => {
      if (audioRef.current) audioRef.current.currentTime = 0;
      setTiempo(0);
    },
    onTimeUpdate: (e: React.SyntheticEvent<HTMLAudioElement>) => {
      setTiempo(e.currentTarget.currentTime);
      contarEscucha(e.currentTarget.currentTime);
    },
  };

  return {
    audioRef,
    eventosAudio,
    beatActual,
    sonando,
    tiempo,
    volumen,
    error,
    alternar,
    saltar,
    irA,
    cambiarVolumen,
  };
}
