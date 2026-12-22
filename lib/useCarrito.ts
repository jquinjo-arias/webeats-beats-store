"use client";

import { useMemo, useSyncExternalStore } from "react";
import { beats } from "./beats";

// En el navegador solo guardamos qué eligió el cliente. El precio siempre
// se busca en el catálogo, así nunca queda un precio viejo en el carrito.
type Seleccion = { nombre: string; tipo: string };
export type ItemCarrito = Seleccion & { precio: number };

const CLAVE = "carrito";
const EVENTO = "carrito-cambio";

// Copia de respaldo por si el navegador no deja usar localStorage.
let respaldo = "[]";

function leerTexto() {
  try {
    return localStorage.getItem(CLAVE) ?? "[]";
  } catch {
    return respaldo;
  }
}

function suscribir(avisar: () => void) {
  window.addEventListener(EVENTO, avisar); // cambios en esta pestaña
  window.addEventListener("storage", avisar); // cambios en otras pestañas
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

function convertir(texto: string): ItemCarrito[] {
  let guardado: unknown;
  try {
    guardado = JSON.parse(texto);
  } catch {
    return [];
  }
  if (!Array.isArray(guardado)) return [];

  // Si un beat o licencia ya no existe en el catálogo, se descarta.
  return guardado.flatMap((item: Partial<Seleccion> | null) => {
    const beat = beats.find((b) => b.nombre === item?.nombre);
    const licencia = beat?.licencias.find((l) => l.tipo === item?.tipo);
    return beat && licencia
      ? [{ nombre: beat.nombre, tipo: licencia.tipo, precio: licencia.precio }]
      : [];
  });
}

function guardar(items: Seleccion[]) {
  respaldo = JSON.stringify(items.map(({ nombre, tipo }) => ({ nombre, tipo })));
  try {
    localStorage.setItem(CLAVE, respaldo);
  } catch {
    // Sin localStorage el carrito funciona igual, pero se pierde al recargar.
  }
  window.dispatchEvent(new Event(EVENTO));
}

export function useCarrito() {
  // El servidor no tiene localStorage, por eso ahí el carrito empieza vacío.
  const texto = useSyncExternalStore(suscribir, leerTexto, () => "[]");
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
