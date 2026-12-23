import { useSyncExternalStore } from "react";

// Guarda un texto en el navegador y avisa a toda la página cuando cambia.
// Lo usan el carrito y los favoritos.
export function crearGuardado(clave: string) {
  const evento = `${clave}-cambio`;
  // Copia de respaldo por si el navegador no deja usar localStorage.
  let respaldo = "[]";

  function leer() {
    try {
      return localStorage.getItem(clave) ?? "[]";
    } catch {
      return respaldo;
    }
  }

  function suscribir(avisar: () => void) {
    window.addEventListener(evento, avisar); // cambios en esta pestaña
    window.addEventListener("storage", avisar); // cambios en otras pestañas
    return () => {
      window.removeEventListener(evento, avisar);
      window.removeEventListener("storage", avisar);
    };
  }

  function guardar(lista: unknown[]) {
    respaldo = JSON.stringify(lista);
    try {
      localStorage.setItem(clave, respaldo);
    } catch {
      // Sin localStorage todo funciona igual, pero se pierde al recargar.
    }
    window.dispatchEvent(new Event(evento));
  }

  // El servidor no tiene localStorage, por eso ahí la lista empieza vacía.
  function useTexto() {
    return useSyncExternalStore(suscribir, leer, () => "[]");
  }

  return { useTexto, guardar };
}

// Convierte el texto guardado en una lista. Si está dañado, devuelve una vacía.
export function leerLista(texto: string): unknown[] {
  try {
    const lista: unknown = JSON.parse(texto);
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}
