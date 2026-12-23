"use client";

import { useState } from "react";

type Props = { titulo: string; ruta: string };

export default function BotonCompartir({ titulo, ruta }: Props) {
  const [aviso, setAviso] = useState("");

  async function compartir() {
    const url = new URL(ruta, window.location.origin).href;
    try {
      // En celular abre el menú para enviarlo por WhatsApp, Instagram, etc.
      if (navigator.share) {
        await navigator.share({ title: titulo, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setAviso("Enlace copiado");
      setTimeout(() => setAviso(""), 2500);
    } catch (e) {
      // AbortError solo significa que la persona cerró el menú.
      if (e instanceof DOMException && e.name === "AbortError") return;
      setAviso("Copia el enlace de la barra del navegador");
    }
  }

  return (
    <>
      <button onClick={compartir} className="rounded-md bg-tarjeta-clara px-4 py-2.5 font-bold hover:text-acento">
        {aviso || "Compartir"}
      </button>
      <span role="status" className="sr-only">
        {aviso}
      </span>
    </>
  );
}
