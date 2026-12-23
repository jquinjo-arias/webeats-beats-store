"use client";

import { useMemo } from "react";
import { beats } from "./beats";
import { crearGuardado, leerLista } from "./guardado";

// En el navegador solo guardamos qué eligió el cliente. El precio siempre
// se busca en el catálogo, así nunca queda un precio viejo en el carrito.
type Seleccion = { nombre: string; tipo: string };
export type ItemCarrito = Seleccion & { precio: number };

const guardado = crearGuardado("carrito");

function convertir(texto: string): ItemCarrito[] {
  // Si un beat o licencia ya no existe en el catálogo, se descarta.
  return (leerLista(texto) as (Partial<Seleccion> | null)[]).flatMap((item) => {
    const beat = beats.find((b) => b.nombre === item?.nombre);
    const licencia = beat?.licencias.find((l) => l.tipo === item?.tipo);
    return beat && licencia
      ? [{ nombre: beat.nombre, tipo: licencia.tipo, precio: licencia.precio }]
      : [];
  });
}

function guardar(items: Seleccion[]) {
  guardado.guardar(items.map(({ nombre, tipo }) => ({ nombre, tipo })));
}

export function useCarrito() {
  const texto = guardado.useTexto();
  const items = useMemo(() => convertir(texto), [texto]);

  function contiene(nombre: string, tipo: string) {
    return items.some((item) => item.nombre === nombre && item.tipo === tipo);
  }

  function agregar(nombre: string, tipo: string) {
    if (!contiene(nombre, tipo)) guardar([...items, { nombre, tipo }]);
  }

  function quitar(nombre: string, tipo: string) {
    guardar(items.filter((i) => i.nombre !== nombre || i.tipo !== tipo));
  }

  const total = items.reduce((suma, item) => suma + item.precio, 0);

  return { items, total, contiene, agregar, quitar };
}
