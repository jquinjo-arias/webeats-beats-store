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
  audio: string;
  licencias: Licencia[];
};

// Los audios son de prueba y están en public/muestras. Para usar los reales,
// pon ahí el MP3 de muestra (nunca el archivo completo) y cambia la ruta.
// La onda y la duración se calculan solas al correr npm run dev.
export const beats: Beat[] = [
  {
    nombre: "Perreo Nocturno",
    portada: "luna",
    genero: "Reggaeton",
    bpm: 96,
    audio: "/muestras/perreo-nocturno.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 29.99 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 79.99 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 499.99 },
    ],
  },
  {
    nombre: "Tambó",
    portada: "tambor",
    genero: "Afrobeat",
    bpm: 104,
    audio: "/muestras/tambo.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 24.99 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 69.99 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 449.99 },
    ],
  },
  {
    nombre: "Dembow Sucio",
    portada: "bocina",
    genero: "Dembow",
    bpm: 110,
    audio: "/muestras/dembow-sucio.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 34.99 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 89.99 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 599.99 },
    ],
  },
];

export function precioDesde(beat: Beat) {
  return Math.min(...beat.licencias.map((licencia) => licencia.precio));
}
