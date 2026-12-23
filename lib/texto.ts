// Quita tildes y mayúsculas, para que "tambo" encuentre "Tambó".
export function simplificar(texto: string) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}
