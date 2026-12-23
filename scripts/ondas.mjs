// Lee los MP3 de public/muestras y guarda en lib/ondas.json cuánto dura cada
// uno y la forma de su onda. Se ejecuta solo con "npm run dev" y "npm run build".
import { readFile, readdir, writeFile } from "node:fs/promises";
import { MPEGDecoder } from "mpg123-decoder";

const CARPETA = "public/muestras";
const POR_SEGUNDO = 20; // puntos de la onda por cada segundo de audio

const decodificador = new MPEGDecoder();
await decodificador.ready;

const ondas = {};
const archivos = (await readdir(CARPETA)).filter((nombre) => nombre.toLowerCase().endsWith(".mp3")).sort();

for (const archivo of archivos) {
  const { channelData, samplesDecoded, sampleRate } = decodificador.decode(await readFile(`${CARPETA}/${archivo}`));
  await decodificador.reset();
  if (!samplesDecoded) throw new Error(`No se pudo leer ${CARPETA}/${archivo}. ¿Es un MP3 de verdad?`);

  // De cada pedacito de audio guardamos solo el punto más fuerte.
  const paso = Math.floor(sampleRate / POR_SEGUNDO);
  const picos = [];
  for (let i = 0; i < samplesDecoded; i += paso) {
    let pico = 0;
    for (let j = i; j < Math.min(i + paso, samplesDecoded); j++) pico = Math.max(pico, Math.abs(channelData[0][j]));
    picos.push(pico);
  }
  const maximo = Math.max(...picos) || 1;
  ondas[`/muestras/${archivo}`] = {
    duracion: Number((samplesDecoded / sampleRate).toFixed(2)),
    picos: picos.map((pico) => Math.round((pico / maximo) * 100)),
  };
}

decodificador.free();
await writeFile("lib/ondas.json", JSON.stringify(ondas) + "\n");
console.log(`Ondas listas: ${archivos.length} beats`);
