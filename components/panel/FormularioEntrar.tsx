"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { entrar } from "@/lib/entrar";
import Campo from "./Campo";

export default function FormularioEntrar() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    setEnviando(true);
    const fallo = await entrar(String(datos.get("correo")), String(datos.get("clave"))).catch(() => "No hay conexión.");
    if (!fallo) return router.replace("/panel");
    setError(fallo);
    setEnviando(false);
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      <Campo etiqueta="Correo" name="correo" type="email" autoComplete="username" required />
      <Campo etiqueta="Contraseña" name="clave" type="password" autoComplete="current-password" required />
      {error && <p role="alert" className="text-acento">{error}</p>}
      <button disabled={enviando} className="boton boton-acento w-full py-2.5">
        {enviando ? "Entrando" : "Entrar"}
      </button>
      <p className="text-sm text-hueso-suave">
        ¿Olvidaste la contraseña? Pídele a alguien del panel que te quite y te envíe otra invitación.
      </p>
    </form>
  );
}
