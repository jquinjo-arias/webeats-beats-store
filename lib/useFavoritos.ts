"use client";

import { useMemo } from "react";
import type { Beat } from "./beats";
import { crearGuardado, leerLista } from "./guardado";

const guardado = crearGuardado("favoritos");

export function useFavoritos(beats: Beat[]) {
  const texto = guardado.useTexto();
  // Solo cuentan los beats que siguen en el catálogo.
  const ids = useMemo(
    () => beats.map((beat) => beat.id).filter((id) => leerLista(texto).includes(id)),
    [texto, beats],
  );

  function alternar(id: string) {
    guardado.guardar(ids.includes(id) ? ids.filter((otro) => otro !== id) : [...ids, id]);
  }

  return { ids, alternar };
}
