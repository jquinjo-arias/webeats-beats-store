import datos from "./ondas.json";

type Onda = { duracion: number; picos: number[] };

// ondas.json lo escribe scripts/ondas.mjs a partir de los MP3.
export function ondaDe(audio: string): Onda {
  return (datos as Record<string, Onda>)[audio] ?? { duracion: 0, picos: [] };
}
