"use client";

import { useState, useTransition } from "react";
import { invitar } from "@/app/panel/acciones";

export default function Invitar() {
  const [enlace, setEnlace] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [creando, empezar] = useTransition();

  function crear() {
    empezar(async () => {
      setEnlace(`${window.location.origin}/panel/invitacion/${await invitar()}`);
      setCopiado(false);
    });
  }

  return (
    <section className="rounded-2xl bg-tarjeta p-5 sm:p-6">
      <h2 className="text-xl font-bold">Invitar a alguien</h2>
      <p className="mt-1 text-hueso-suave">
        Crea un enlace y envíaselo solo a esa persona. Sirve una vez y vence en 7 días.
      </p>
      {enlace ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <input readOnly value={enlace} aria-label="Enlace de invitación" onFocus={(e) => e.target.select()} className="campo flex-1 basis-52" />
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(enlace);
              setCopiado(true);
            }}
            className="boton"
          >
            {copiado ? "Copiado" : "Copiar"}
          </button>
        </div>
      ) : (
        <button onClick={crear} disabled={creando} className="boton mt-4">
          Crear enlace
        </button>
      )}
    </section>
  );
}
