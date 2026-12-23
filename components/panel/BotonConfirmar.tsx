"use client";

import { useState, useTransition } from "react";
import Dialogo from "../Dialogo";

type Props = {
  texto: string;
  titulo: string;
  explicacion: string;
  alConfirmar: () => Promise<string | null | void>; // un texto es un error
  ocupado?: string; // lo que dice el botón mientras trabaja
  bueno?: boolean; // para acciones que no quitan nada
};

// Un botón que pregunta antes de hacer algo que cuesta deshacer.
export default function BotonConfirmar({ texto, titulo, explicacion, alConfirmar, ocupado = "Borrando", bueno = false }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState("");
  const [trabajando, empezar] = useTransition();
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setAbierto(true);
        }}
        className={`boton shrink-0 ${bueno ? "boton-acento" : "boton-suave"}`}
      >
        {texto}
      </button>
      {abierto && (
        <Dialogo titulo="titulo-confirmar" alCerrar={() => setAbierto(false)} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl">
          <div className="p-6">
            <h2 id="titulo-confirmar" className="text-xl font-bold">
              {titulo}
            </h2>
            <p className="mt-2 text-hueso-suave">{explicacion}</p>
            {error && <p role="alert" className="mt-3 text-acento">{error}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setAbierto(false)} className="boton boton-suave">
                Cancelar
              </button>
              <button
                type="button"
                disabled={trabajando}
                onClick={() =>
                  empezar(async () => {
                    const fallo = await alConfirmar();
                    if (fallo) setError(fallo);
                    else setAbierto(false);
                  })
                }
                className={`boton ${bueno ? "boton-acento" : "bg-hibisco"}`}
              >
                {trabajando ? ocupado : texto}
              </button>
            </div>
          </div>
        </Dialogo>
      )}
    </>
  );
}
