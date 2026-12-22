export type Licencia = {
  tipo: string;
  detalle: string;
  precio: number;
};

export type Beat = {
  nombre: string;
  genero: string;
  bpm: number;
  duracion: string;
  audio: string;
  licencias: Licencia[];
};

// Los audios son de prueba: hay que cambiarlos por los beats reales.
export const beats: Beat[] = [
  {
    nombre: "Perreo Nocturno",
    genero: "Reggaeton",
    bpm: 96,
    duracion: "01:25",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 29.99 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 79.99 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 499.99 },
    ],
  },
  {
    nombre: "Tambó",
    genero: "Afrobeat",
    bpm: 104,
    duracion: "02:08",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 24.99 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 69.99 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 449.99 },
    ],
  },
  {
    nombre: "Dembow Sucio",
    genero: "Dembow",
    bpm: 110,
    duracion: "01:48",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 34.99 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 89.99 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 599.99 },
    ],
  },
];
