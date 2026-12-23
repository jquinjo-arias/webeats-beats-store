import datos from "./ondas.json";

type Onda = { duracion: number; picos: number[] };

// ondas.json lo escribe scripts/ondas.mjs a partir de los MP3.
export function ondaDe(audio: string): Onda {
  return (datos as Record<string, Onda>)[audio] ?? { duracion: 0, picos: [] };
}

// Qué tan fuerte suena (de 0 a 1) en un segundo dado.
export function nivelEn({ duracion, picos }: Onda, segundo: number) {
  const posicion = (segundo / duracion) * picos.length;
  return (picos[Math.min(Math.floor(posicion), picos.length - 1)] ?? 0) / 100;
}
