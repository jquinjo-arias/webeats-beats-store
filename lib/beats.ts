// Una portada dibujada, o la dirección de una imagen subida desde el panel.
export type Portada = string;

export type Licencia = { tipo: string; detalle: string; precio: number };

// Lo que la tienda muestra de cada beat.
export type Beat = {
  id: string; // también es su dirección: /beats/perreo-nocturno
  nombre: string;
  portada: Portada;
  genero: string;
  bpm: number;
  tonalidad: string;
  audio: string; // la muestra, nunca el archivo completo
  duracion: number;
  picos: number[]; // 90 alturas de 0 a 100 para dibujar la onda
  licencias: Licencia[];
  gratis: boolean; // el MP3 se regala a cambio del correo
};

// Así se guarda un beat en la base de datos (ver scripts/base.mjs).
export type FilaBase = Omit<Beat, "licencias" | "gratis"> & {
  gratis?: boolean; // los beats de ejemplo no lo traen
  precio_mp3: number | null;
  precio_wav: number | null;
  precio_exclusiva: number | null;
};

// Las licencias que se venden. Sin precio, ese beat no ofrece esa licencia.
export const LICENCIAS = [
  { tipo: "MP3", detalle: "Hasta 1M streams", archivos: "MP3", campo: "precio_mp3" },
  { tipo: "WAV", detalle: "Hasta 5M streams", archivos: "WAV y MP3", campo: "precio_wav" },
  { tipo: "Exclusiva", detalle: "Derechos completos", archivos: "WAV y MP3", campo: "precio_exclusiva" },
] as const;

export function aBeat(fila: FilaBase): Beat {
  const { id, nombre, portada, genero, bpm, tonalidad, audio, duracion, picos } = fila;
  const licencias = LICENCIAS.flatMap(({ tipo, detalle, campo }) => {
    const precio = fila[campo];
    return precio === null ? [] : [{ tipo, detalle, precio }];
  });
  return { id, nombre, portada, genero, bpm, tonalidad, audio, duracion, picos, licencias, gratis: fila.gratis ?? false };
}

export function precioDesde(beat: Beat) {
  return Math.min(...beat.licencias.map((licencia) => licencia.precio));
}

export function rutaDe(beat: Beat) {
  return `/beats/${beat.id}`;
}
