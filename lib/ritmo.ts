// Convierte un audio en "cuánta fuerza hay en cada instante". Lo analizamos
// aparte, sin tocar el reproductor, así un fallo aquí nunca deja sin sonido.
export type Ritmo = {
  graves: Float32Array; // bombo y bajo
  agudos: Float32Array; // caja y platillos
};

const MUESTRAS = 22050; // muestras de audio por segundo
const CUADROS = 60; // valores de fuerza por segundo
const analizados = new Map<string, Promise<Ritmo | null>>();

export function analizarRitmo(url: string) {
  let resultado = analizados.get(url);
  if (!resultado) {
    resultado = analizar(url).catch(() => {
      // Sin conexión, o el sitio del audio no permite leerlo: ondas quietas.
      analizados.delete(url);
      return null;
    });
    analizados.set(url, resultado);
  }
  return resultado;
}

async function analizar(url: string): Promise<Ritmo> {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`No se pudo leer ${url}`);
  const contexto = new OfflineAudioContext(1, 1, MUESTRAS);
  const audio = await contexto.decodeAudioData(await respuesta.arrayBuffer());
  const datos = audio.getChannelData(0);

  const porCuadro = MUESTRAS / CUADROS;
  const total = Math.ceil(datos.length / porCuadro);
  const graves = new Float32Array(total);
  const agudos = new Float32Array(total);

  // Dos filtros sencillos: uno deja pasar solo lo grave, el otro solo lo agudo.
  const pasoGrave = 1 - Math.exp((-2 * Math.PI * 110) / MUESTRAS);
  const pasoMedio = 1 - Math.exp((-2 * Math.PI * 2500) / MUESTRAS);
  let grave = 0;
  let medio = 0;
  for (let i = 0; i < datos.length; i++) {
    grave += pasoGrave * (datos[i] - grave);
    medio += pasoMedio * (datos[i] - medio);
    const cuadro = Math.floor(i / porCuadro);
    graves[cuadro] += grave * grave;
    agudos[cuadro] += (datos[i] - medio) ** 2;
  }
  return { graves: suavizar(graves), agudos: suavizar(agudos) };
}

// Deja los valores entre 0 y 1: suben de golpe y bajan poco a poco.
function suavizar(energia: Float32Array) {
  const fuerza = energia.map(Math.sqrt);
  const maximo = fuerza.slice().sort()[Math.floor(fuerza.length * 0.98)] || 1;
  let anterior = 0;
  let curva = fuerza.map((valor) => {
    anterior = Math.max(Math.min(1, valor / maximo) ** 1.6, anterior * 0.88);
    return anterior;
  });
  // Redondea los picos promediando cada valor con sus vecinos, varias veces.
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    curva = curva.map((v, i) => ((curva[i - 1] ?? v) + v + (curva[i + 1] ?? v)) / 3);
  }
  return curva;
}

// Fuerza en un segundo exacto, mezclando los dos cuadros más cercanos.
export function fuerzaEn(valores: Float32Array, segundo: number) {
  const posicion = segundo * CUADROS;
  const i = Math.floor(posicion);
  if (i < 0 || i + 1 >= valores.length) return 0;
  return valores[i] + (valores[i + 1] - valores[i]) * (posicion - i);
}
