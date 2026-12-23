import { simplificar } from "./texto";

export type Licencia = {
  tipo: string;
  detalle: string;
  precio: number;
};

// Una portada dibujada, o una imagen tuya guardada en public/portadas.
export type Portada = "luna" | "tambor" | "bocina" | `/portadas/${string}`;

export type Beat = {
  nombre: string;
  portada: Portada;
  genero: string;
  bpm: number;
  tonalidad: string;
  audio: string;
  licencias: Licencia[];
};

// Los audios son de prueba y están en public/muestras. Para usar los reales,
// pon ahí el MP3 de muestra (nunca el archivo completo) y cambia la ruta.
// La onda y la duración se calculan solas al correr npm run dev.
//
// OJO: los precios son de ejemplo, en pesos colombianos y sin puntos.
export const beats: Beat[] = [
  {
    nombre: "Perreo Nocturno",
    portada: "luna",
    genero: "Reggaeton",
    bpm: 96,
    tonalidad: "La menor",
    audio: "/muestras/perreo-nocturno.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 90000 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 220000 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 1500000 },
    ],
  },
  {
    nombre: "Tambó",
    portada: "tambor",
    genero: "Afrobeat",
    bpm: 104,
    tonalidad: "Re menor",
    audio: "/muestras/tambo.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 80000 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 200000 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 1400000 },
    ],
  },
  {
    nombre: "Dembow Sucio",
    portada: "bocina",
    genero: "Dembow",
    bpm: 110,
    tonalidad: "Mi menor",
    audio: "/muestras/dembow-sucio.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 100000 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 250000 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 1800000 },
    ],
  },
];

export function precioDesde(beat: Beat) {
  return Math.min(...beat.licencias.map((licencia) => licencia.precio));
}

// La dirección de cada beat sale de su nombre: "Perreo Nocturno" queda en
// /beats/perreo-nocturno. Por eso dos beats no pueden llamarse igual.
export function slugDe(beat: Beat) {
  return simplificar(beat.nombre).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function rutaDe(beat: Beat) {
  return `/beats/${slugDe(beat)}`;
}

export function buscarBeat(slug: string) {
  return beats.find((beat) => slugDe(beat) === slug);
}
