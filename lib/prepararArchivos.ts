// Trabajo que hace el navegador antes de subir un archivo.

const BARRAS = 90;

// Escucha el MP3 de muestra para saber cuánto dura y qué forma tiene su onda.
export async function leerOnda(archivo: File) {
  const contexto = new AudioContext();
  try {
    const audio = await contexto.decodeAudioData(await archivo.arrayBuffer());
    const muestras = audio.getChannelData(0);
    const paso = muestras.length / BARRAS;
    const picos = Array.from({ length: BARRAS }, (_, i) => {
      let pico = 0;
      for (let j = Math.floor(i * paso); j < Math.floor((i + 1) * paso); j++) pico = Math.max(pico, Math.abs(muestras[j]));
      return pico;
    });
    const maximo = Math.max(...picos) || 1;
    return {
      duracion: Number(audio.duration.toFixed(2)),
      picos: picos.map((pico) => Math.max(6, Math.round((pico / maximo) * 100))),
    };
  } finally {
    contexto.close();
  }
}

// Recorta la imagen al centro, cuadrada, y la deja en un tamaño liviano.
export async function recortarPortada(archivo: File) {
  const imagen = await createImageBitmap(archivo);
  const lado = Math.min(imagen.width, imagen.height);
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = Math.min(lado, 1200);
  lienzo
    .getContext("2d")!
    .drawImage(imagen, (imagen.width - lado) / 2, (imagen.height - lado) / 2, lado, lado, 0, 0, lienzo.width, lienzo.width);
  const blob = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", 0.88));
  if (!blob) throw new Error("No se pudo leer la imagen.");
  return new File([blob], "portada.jpg", { type: "image/jpeg" });
}
