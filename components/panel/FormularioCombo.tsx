"use client";

import { useActionState } from "react";
import { guardarCombo } from "@/app/panel/acciones";
import { textoCombo } from "@/lib/descuentos";
import Mensaje from "./Mensaje";

export default function FormularioCombo({ inicial }: { inicial: string }) {
  const [resultado, guardar, guardando] = useActionState(guardarCombo, null);
  return (
    <form action={guardar} onReset={(e) => e.preventDefault()} className="flex flex-wrap items-center gap-3">
      <select name="combo" defaultValue={inicial} aria-label="Combo" className="campo lista min-w-40 max-w-56 flex-1">
        <option value="">Sin combo</option>
        {[2, 3, 4, 5].map((n) => (
          <option key={n} value={n}>
            {textoCombo(n)}
          </option>
        ))}
      </select>
      <button disabled={guardando} className="boton h-11">Guardar</button>
      <Mensaje resultado={guardando ? null : resultado} />
    </form>
  );
}
