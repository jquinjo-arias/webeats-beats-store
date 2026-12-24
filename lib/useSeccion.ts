import { useEffect, useState } from "react";

const SECCIONES = ["inicio", "catalogo", "licencias", "comprar"];

// La última sección que ya pasó por el primer quinto de la pantalla. Al llegar
// al final de la página es la última, aunque no alcance a subir tanto.
function seccionActual() {
  if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) return SECCIONES.at(-1)!;
  const arriba = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
  return SECCIONES.findLast((id) => arriba(id) <= window.innerHeight / 5) ?? SECCIONES[0];
}

// Dice en qué parte de la página de inicio está la persona, para marcar su
// botón en el menú. En las demás páginas no hay secciones.
export function useSeccion(ruta: string) {
  const [seccion, setSeccion] = useState(SECCIONES[0]);

  useEffect(() => {
    if (ruta !== "/") return;
    const revisar = () => setSeccion(seccionActual());
    revisar();
    window.addEventListener("scroll", revisar, { passive: true });
    window.addEventListener("resize", revisar);
    return () => {
      window.removeEventListener("scroll", revisar);
      window.removeEventListener("resize", revisar);
    };
  }, [ruta]);

  return ruta === "/" ? seccion : "";
}
