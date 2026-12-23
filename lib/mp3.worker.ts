import { createMp3Encoder } from "wasm-media-encoders";

// Convierte sonido en MP3 en segundo plano, para que la página no se trabe.
export type PedidoMp3 = { canales: Float32Array<ArrayBuffer>[]; frecuencia: number; kbps: 128 | 192 | 320 };
export type AvisoMp3 = { porcentaje: number } | { mp3: Blob } | { error: string };

const TANDA = 44100 * 2; // dos segundos de sonido a la vez
const avisar = (aviso: AvisoMp3) => postMessage(aviso);

self.onmessage = async ({ data }: MessageEvent<PedidoMp3>) => {
  try {
    const { canales, frecuencia, kbps } = data;
    const codificador = await createMp3Encoder();
    codificador.configure({ sampleRate: frecuencia, channels: canales.length as 1 | 2, bitrate: kbps });
    const largo = canales[0].length;
    const partes: Uint8Array<ArrayBuffer>[] = [];
    for (let i = 0; i < largo; i += TANDA) {
      // new Uint8Array() guarda una copia, porque el codificador reutiliza su memoria.
      partes.push(new Uint8Array(codificador.encode(canales.map((canal) => canal.subarray(i, i + TANDA)))));
      avisar({ porcentaje: Math.round((i / largo) * 100) });
    }
    partes.push(new Uint8Array(codificador.finalize()));
    avisar({ mp3: new Blob(partes, { type: "audio/mpeg" }) });
  } catch (error) {
    avisar({ error: String(error) });
  }
};
