"use client";

import { useActionState } from "react";
import { guardarAjustes } from "@/app/panel/acciones";
import { LICENCIAS } from "@/lib/beats";
import type { Ajustes } from "@/lib/catalogo";
import Campo from "./Campo";
import CampoPrecio from "./CampoPrecio";

export default function FormularioAjustes({ ajustes }: { ajustes: Ajustes }) {
  const [resultado, guardar, guardando] = useActionState(guardarAjustes, null);
  return (
    <form
      action={guardar}
      onReset={(e) => e.preventDefault()}
      className="space-y-9"
    >
      <Campo
        etiqueta="WhatsApp para los pedidos"
        name="whatsapp"
        type="tel"
        defaultValue={ajustes.whatsapp && `+${ajustes.whatsapp}`}
        placeholder="+57 300 123 4567"
        ayuda="Se verá en la tienda. Sin número, el carrito no tiene botón para pedir."
        className="max-w-sm"
      />
      <fieldset>
        <legend className="text-xl font-bold">Precios de siempre</legend>
        <p className="mb-4 mt-1 text-hueso-suave">Aparecen ya escritos al subir un beat. Los beats que ya existen no cambian.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {LICENCIAS.map(({ tipo, campo }) => (
            <CampoPrecio key={campo} etiqueta={tipo} name={campo} inicial={ajustes[campo]} />
          ))}
        </div>
      </fieldset>
      <div className="flex items-center gap-4">
        <button disabled={guardando} className="boton boton-acento">
          {guardando ? "Guardando" : "Guardar"}
        </button>
        <p role="status" className={resultado?.bien ? "" : "text-acento"}>
          {!guardando && resultado?.mensaje}
        </p>
      </div>
    </form>
  );
}
