"use client";

import { useState } from "react";
import Campo from "./Campo";

type Props = { etiqueta: string; name: string; inicial: string };

// Pone los puntos de miles mientras se escribe: 90000 se ve 90.000.
export default function CampoPrecio({ etiqueta, name, inicial }: Props) {
  const [valor, setValor] = useState(inicial);
  return (
    <Campo
      etiqueta={etiqueta}
      name={name}
      inputMode="numeric"
      autoComplete="off"
      placeholder="No se vende"
      value={valor && Number(valor).toLocaleString("es-CO")}
      onChange={(e) => setValor(e.target.value.replace(/\D/g, "").slice(0, 9))}
    />
  );
}
