// Los archivos de un beat. Lo usan el panel, para subirlos, y el servidor,
// para revisar lo que llega.
const MB = 1024 * 1024;

export const TIPOS = {
  muestra: { carpeta: "muestras", fin: "mp3", contenido: "audio/mpeg", maximo: 20 * MB, texto: "la muestra" },
  portada: { carpeta: "portadas", fin: "jpg", contenido: "image/jpeg", maximo: 5 * MB, texto: "la portada" },
  mp3: { carpeta: "completos", fin: "mp3", contenido: "audio/mpeg", maximo: 50 * MB, texto: "el MP3 completo" },
  wav: { carpeta: "completos", fin: "wav", contenido: "audio/wav", maximo: 300 * MB, texto: "el WAV" },
  marca: { carpeta: "completos", fin: "mp3", contenido: "audio/mpeg", maximo: 2 * MB, texto: "la marca de voz" },
} as const;

export type TipoArchivo = keyof typeof TIPOS;

// Los archivos se suben en pedazos de este tamaño, el mínimo que acepta el
// almacén. Si falla uno, se repite ese y no todo el archivo.
export const PEDAZO = 5 * MB;
