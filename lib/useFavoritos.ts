"use client";

import { useMemo } from "react";
import { beats } from "./beats";
import { crearGuardado, leerLista } from "./guardado";

const guardado = crearGuardado("favoritos");

export function useFavoritos() {
  const texto = guardado.useTexto();
  // Solo cuentan los beats que siguen en el catálogo.
  const nombres = useMemo(
    () => beats.map((beat) => beat.nombre).filter((nombre) => leerLista(texto).includes(nombre)),
    [texto],
  );

  function alternar(nombre: string) {
    guardado.guardar(nombres.includes(nombre) ? nombres.filter((n) => n !== nombre) : [...nombres, nombre]);
  }

  return { nombres, alternar };
}
