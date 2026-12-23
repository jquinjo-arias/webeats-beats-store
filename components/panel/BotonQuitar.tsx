"use client";

import { useState, useTransition } from "react";
import Dialogo from "../Dialogo";

type Props = { texto: string; titulo: string; explicacion: string; alConfirmar: () => Promise<void> };

// Un botón que pregunta antes de borrar.
export default function BotonQuitar({ texto, titulo, explicacion, alConfirmar }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [borrando, empezar] = useTransition();
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)} className="boton boton-suave shrink-0">
        {texto}
      </button>
      {abierto && (
        <Dialogo titulo="titulo-quitar" alCerrar={() => setAbierto(false)} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl">
          <div className="p-6">
            <h2 id="titulo-quitar" className="text-xl font-bold">
              {titulo}
            </h2>
            <p className="mt-2 text-hueso-suave">{explicacion}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setAbierto(false)} className="boton boton-suave">
                Cancelar
              </button>
              <button
                type="button"
                disabled={borrando}
                onClick={() =>
                  empezar(async () => {
                    await alConfirmar();
                    setAbierto(false);
                  })
                }
                className="boton bg-hibisco"
              >
                {borrando ? "Borrando" : texto}
              </button>
            </div>
          </div>
        </Dialogo>
      )}
    </>
  );
}
