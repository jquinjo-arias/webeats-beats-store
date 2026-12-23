"use client";

import { useState } from "react";

// Copia la dirección de esta página, o la que se le indique.
export default function CopiarEnlace({ ruta, texto = "Copiar enlace", className = "boton" }: { ruta?: string; texto?: string; className?: string }) {
  const [aviso, setAviso] = useState("");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(new URL(ruta ?? window.location.pathname, window.location.origin).href);
      setAviso("Copiado");
    } catch {
      setAviso("No se pudo copiar");
    }
    setTimeout(() => setAviso(""), 2500);
  }

  return (
    <button type="button" onClick={copiar} className={className}>
      <span role="status">{aviso || texto}</span>
    </button>
  );
}
