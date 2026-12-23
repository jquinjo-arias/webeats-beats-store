import type { AvisoMp3, PedidoMp3 } from "./mp3.worker";

// Todo esto pasa en el navegador de quien usa el panel: el servidor no toca
// los audios, y nada se sube hasta guardar.

const FRECUENCIA = 44100;

// Lee cualquier audio que el navegador entienda: MP3, WAV, notas de voz...
export async function leerAudio(datos: Blob) {
  return new OfflineAudioContext(2, 1, FRECUENCIA).decodeAudioData(await datos.arrayBuffer());
}

const canalesDe = (audio: AudioBuffer) =>
  Array.from({ length: Math.min(audio.numberOfChannels, 2) }, (_, i) => audio.getChannelData(i));

function masFuerte(audio: AudioBuffer) {
  let pico = 0;
  for (const canal of canalesDe(audio)) for (const valor of canal) pico = Math.max(pico, Math.abs(valor));
  return pico;
}

export function crearMp3(
  audio: AudioBuffer,
  kbps: PedidoMp3["kbps"],
  nombre: string,
  alAvanzar: (porcentaje: number) => void,
  cancelar?: AbortSignal,
) {
  return new Promise<File>((listo, fallar) => {
    const ayudante = new Worker(new URL("./mp3.worker.ts", import.meta.url), { type: "module" });
    const parar = (error: Error) => {
      ayudante.terminate();
      fallar(error);
    };
    if (cancelar?.aborted) return parar(new Error("Cancelado"));
    cancelar?.addEventListener("abort", () => parar(new Error("Cancelado")), { once: true });
    ayudante.onerror = () => parar(new Error("No se pudo crear el MP3."));
    ayudante.onmessage = ({ data }: MessageEvent<AvisoMp3>) => {
      if ("porcentaje" in data) return alAvanzar(data.porcentaje);
      if ("error" in data) return parar(new Error(data.error));
      ayudante.terminate();
      listo(new File([data.mp3], nombre, { type: "audio/mpeg" }));
    };
    const canales = canalesDe(audio).map((canal) => canal.slice());
    const pedido: PedidoMp3 = { canales, frecuencia: audio.sampleRate, kbps };
    // El segundo dato pasa la memoria al ayudante en vez de copiarla.
    ayudante.postMessage(pedido, canales.map((canal) => canal.buffer));
  });
}

// En qué segundos suena la marca: la primera casi al empezar, y sigue hasta el final.
export function momentos(duracion: number, cada: number, marca: number) {
  const paso = Math.max(cada, marca + 3); // que nunca se pise con la siguiente
  const lista = [];
  for (let t = Math.min(2, duracion / 4); t < duracion - 1 || lista.length === 0; t += paso) lista.push(t);
  return lista;
}

// Pone la marca de voz encima del beat. Mientras suena la voz, baja la música.
export async function ponerMarca(beat: AudioBuffer, marca: AudioBuffer, cada: number) {
  const mezcla = new OfflineAudioContext(2, beat.length, FRECUENCIA);
  const musica = new AudioBufferSourceNode(mezcla, { buffer: beat });
  const volumen = new GainNode(mezcla);
  musica.connect(volumen).connect(mezcla.destination);
  const voz = new GainNode(mezcla, { gain: 0.7 / (masFuerte(marca) || 1) });
  voz.connect(mezcla.destination);

  for (const t of momentos(beat.duration, cada, marca.duration)) {
    const fin = t + marca.duration;
    volumen.gain.setValueAtTime(1, Math.max(0, t - 0.15));
    volumen.gain.linearRampToValueAtTime(0.3, t);
    volumen.gain.setValueAtTime(0.3, fin);
    volumen.gain.linearRampToValueAtTime(1, fin + 0.25);
    const vez = new AudioBufferSourceNode(mezcla, { buffer: marca });
    vez.connect(voz);
    vez.start(t);
  }
  musica.start();
  return mezcla.startRendering();
}

// Prepara la grabación de la marca: quita el silencio de las puntas.
export function quitarSilencio(audio: AudioBuffer) {
  const limite = masFuerte(audio) * 0.03;
  if (limite === 0) throw new Error("silencio");
  const canales = canalesDe(audio);
  const suena = (i: number) => canales.some((canal) => Math.abs(canal[i]) > limite);
  let inicio = 0;
  let fin = audio.length - 1;
  while (!suena(inicio)) inicio++;
  while (!suena(fin)) fin--;
  const margen = Math.round(audio.sampleRate * 0.05);
  inicio = Math.max(0, inicio - margen);
  fin = Math.min(audio.length, fin + margen);
  const limpio = new AudioBuffer({ length: fin - inicio, numberOfChannels: canales.length, sampleRate: audio.sampleRate });
  canales.forEach((canal, i) => limpio.copyToChannel(canal.slice(inicio, fin), i));
  return limpio;
}
