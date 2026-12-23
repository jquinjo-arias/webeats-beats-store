import { precioDesde, type Beat } from "./beats";
import { simplificar } from "./texto";

export type Filtros = {
  texto: string;
  genero: string; // vacío = todos
  tonalidad: string; // vacío = todas
  bpmMin: string; // texto, porque es lo que se está escribiendo
  bpmMax: string;
  soloFavoritos: boolean;
  orden: "tienda" | "precio" | "bpm" | "nombre";
};

export const sinFiltros: Filtros = {
  texto: "",
  genero: "",
  tonalidad: "",
  bpmMin: "",
  bpmMax: "",
  soloFavoritos: false,
  orden: "tienda",
};

export function filtrar(beats: Beat[], filtros: Filtros, favoritos: string[]) {
  const palabras = simplificar(filtros.texto).split(/\s+/);
  const minimo = Number(filtros.bpmMin) || 0;
  const maximo = Number(filtros.bpmMax) || Infinity;

  const encontrados = beats.filter((beat) => {
    const datos = simplificar(`${beat.nombre} ${beat.genero} ${beat.tonalidad} ${beat.bpm}`);
    return (
      palabras.every((palabra) => datos.includes(palabra)) &&
      (!filtros.genero || beat.genero === filtros.genero) &&
      (!filtros.tonalidad || beat.tonalidad === filtros.tonalidad) &&
      beat.bpm >= minimo &&
      beat.bpm <= maximo &&
      (!filtros.soloFavoritos || favoritos.includes(beat.nombre))
    );
  });

  switch (filtros.orden) {
    case "precio":
      return encontrados.sort((a, b) => precioDesde(a) - precioDesde(b));
    case "bpm":
      return encontrados.sort((a, b) => a.bpm - b.bpm);
    case "nombre":
      return encontrados.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    default:
      return encontrados;
  }
}
