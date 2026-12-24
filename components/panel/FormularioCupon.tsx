"use client";

import { useActionState } from "react";
import { crearCupon } from "@/app/panel/acciones";
import Campo from "./Campo";
import Mensaje from "./Mensaje";

export default function FormularioCupon() {
  const [resultado, crear, creando] = useActionState(crearCupon, null);
  return (
    <form
      action={crear}
      // Si salió mal, se conserva lo escrito para corregirlo.
      onReset={(e) => !resultado?.bien && e.preventDefault()}
    >
      <h3 className="text-lg font-bold">Crear cupón</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Código" name="codigo" required maxLength={30} autoComplete="off" placeholder="LANZAMIENTO" />
        <Campo etiqueta="Descuento en %" name="porcentaje" type="number" required min={1} max={90} inputMode="numeric" />
        <Campo etiqueta="Último día" name="vence" type="date" ayuda="Vacío: no vence." />
        <Campo
          etiqueta="Cuántas veces se puede usar"
          name="maximo"
          type="number"
          min={1}
          max={100000}
          inputMode="numeric"
          ayuda="Vacío: sin límite. Cuenta los pedidos pagados."
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button disabled={creando} className="boton boton-acento">
          {creando ? "Creando" : "Crear cupón"}
        </button>
        <Mensaje resultado={creando ? null : resultado} />
      </div>
    </form>
  );
}
