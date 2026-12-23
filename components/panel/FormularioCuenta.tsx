"use client";

import { useState } from "react";
import { crearCuenta } from "@/app/panel/acciones";
import { entrar } from "@/lib/entrar";
import Campo from "./Campo";

export default function FormularioCuenta({ codigo }: { codigo: string }) {
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const [nombre, correo, clave] = ["nombre", "correo", "clave"].map((campo) => String(datos.get(campo)));
    setEnviando(true);
    try {
      const fallo = await crearCuenta(codigo, nombre, correo, clave);
      if (!fallo) {
        // Si no entra solo, la cuenta ya existe y puede entrar a mano.
        window.location.assign((await entrar(correo.trim(), clave)) ? "/panel/entrar" : "/panel");
        return;
      }
      setError(fallo);
    } catch {
      setError("No hay conexión. Prueba otra vez.");
    }
    setEnviando(false);
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      <Campo etiqueta="Nombre" name="nombre" autoComplete="name" required />
      <Campo etiqueta="Correo" name="correo" type="email" autoComplete="username" required />
      <Campo etiqueta="Contraseña" name="clave" type="password" autoComplete="new-password" minLength={10} required ayuda="Mínimo 10 caracteres." />
      {error && <p role="alert" className="text-acento">{error}</p>}
      <button disabled={enviando} className="boton boton-acento w-full py-2.5">
        {enviando ? "Creando" : "Crear cuenta"}
      </button>
    </form>
  );
}
