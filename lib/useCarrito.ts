"use client";

import { useMemo } from "react";
import type { Beat } from "./beats";
import { crearGuardado, leerLista } from "./guardado";

// En el navegador solo guardamos qué eligió el cliente. El precio siempre
// se busca en el catálogo, así nunca queda un precio viejo en el carrito.
type Seleccion = { id: string; tipo: string };
export type ItemCarrito = Seleccion & { nombre: string; portada: string; precio: number };

const guardado = crearGuardado("carrito");

function convertir(texto: string, beats: Beat[]): ItemCarrito[] {
  // Si un beat o licencia ya no existe en el catálogo, se descarta.
  return (leerLista(texto) as (Partial<Seleccion> | null)[]).flatMap((item) => {
    const beat = beats.find((b) => b.id === item?.id);
    const licencia = beat?.licencias.find((l) => l.tipo === item?.tipo);
    return beat && licencia
      ? [{ id: beat.id, nombre: beat.nombre, portada: beat.portada, tipo: licencia.tipo, precio: licencia.precio }]
      : [];
  });
}

function guardar(items: Seleccion[]) {
  guardado.guardar(items.map(({ id, tipo }) => ({ id, tipo })));
}

export function useCarrito(beats: Beat[]) {
  const texto = guardado.useTexto();
  const items = useMemo(() => convertir(texto, beats), [texto, beats]);

  function contiene(id: string, tipo: string) {
    return items.some((item) => item.id === id && item.tipo === tipo);
  }

  function agregar(id: string, tipo: string) {
    if (!contiene(id, tipo)) guardar([...items, { id, tipo }]);
  }

  function quitar(id: string, tipo: string) {
    guardar(items.filter((i) => i.id !== id || i.tipo !== tipo));
  }

  const total = items.reduce((suma, item) => suma + item.precio, 0);

  return { items, total, contiene, agregar, quitar };
}
