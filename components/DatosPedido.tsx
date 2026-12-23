"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { hacerPedido, revisarCupon } from "@/app/(tienda)/acciones";
import { calcular, type Cupon } from "@/lib/descuentos";
import type { ItemCarrito } from "@/lib/useCarrito";
import CuentasPedido from "./CuentasPedido";
import Campo from "./panel/Campo";

type Props = { items: ItemCarrito[]; combo: number; alVolver: () => void; alTerminar: () => void };

// El último paso del carrito: quién compra y si tiene un cupón.
export default function DatosPedido({ items, combo, alVolver, alTerminar }: Props) {
  const router = useRouter();
  const [cupon, setCupon] = useState<Cupon | null>(null);
  const [codigo, setCodigo] = useState("");
  const [avisoCupon, setAvisoCupon] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const cuentas = calcular(items, combo, cupon);

  async function aplicar() {
    setOcupado(true);
    const respuesta = await revisarCupon(codigo).catch(() => ({ error: "No hay conexión. Prueba otra vez.", cupon: undefined }));
    setCupon(respuesta.cupon ?? null);
    const sirve = respuesta.cupon && calcular(items, combo, respuesta.cupon).motivo?.startsWith("Cupón");
    setAvisoCupon(respuesta.error ?? (sirve ? `Listo: ${respuesta.cupon!.porcentaje} % menos.` : "Ya tienes un descuento igual o mejor."));
    setOcupado(false);
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Escribió un cupón y no tocó "Aplicar": primero que vea el nuevo total.
    if (codigo && !cupon) {
      await aplicar();
      setError("Revisa el cupón y el total antes de seguir.");
      return;
    }
    const datos = new FormData(e.currentTarget);
    setOcupado(true);
    setError("");
    try {
      const respuesta = await hacerPedido({
        seleccion: items.map(({ id, tipo }) => ({ id, tipo })),
        nombre: String(datos.get("nombre")),
        correo: String(datos.get("correo")),
        cupon: cupon?.codigo ?? "",
        total: cuentas.total,
      });
      if (respuesta.codigo) {
        router.push(`/pedido/${respuesta.codigo}`);
        alTerminar();
        return;
      }
      setError(respuesta.error ?? "");
    } catch {
      setError("No hay conexión. Prueba otra vez.");
    }
    setOcupado(false);
  }

  return (
    <form onSubmit={enviar} className="flex flex-1 flex-col overflow-y-auto px-6">
      <div className="flex-1 space-y-5 pb-6">
        <Campo etiqueta="Nombre completo" name="nombre" autoComplete="name" minLength={3} maxLength={100} required ayuda="Sale en tu contrato de licencia." />
        <Campo etiqueta="Correo" name="correo" type="email" autoComplete="email" maxLength={200} required />
        <div>
          <div className="flex items-end gap-2">
            <Campo
              etiqueta="Cupón, si tienes"
              name="cupon"
              value={codigo}
              onChange={(e) => {
                setCodigo(e.target.value.toUpperCase());
                setCupon(null);
                setAvisoCupon("");
                setError("");
              }}
              onKeyDown={(e) => {
                // Enter aquí aplica el cupón, no envía el pedido.
                if (e.key !== "Enter") return;
                e.preventDefault();
                if (codigo) aplicar();
              }}
              maxLength={30}
              autoComplete="off"
              className="min-w-0 flex-1"
            />
            <button type="button" onClick={aplicar} disabled={!codigo || ocupado} className="boton boton-suave h-11 disabled:opacity-60">
              Aplicar
            </button>
          </div>
          <p role="status" className="mt-1.5 text-sm text-hueso-suave">{avisoCupon}</p>
        </div>
      </div>
      <div className="py-5">
        <CuentasPedido {...cuentas} />
        {error && <p role="alert" className="mt-3 text-acento">{error}</p>}
        <button disabled={ocupado} className="boton boton-acento mt-4 w-full py-3">
          {ocupado ? "Un momento" : "Hacer pedido"}
        </button>
        <button type="button" onClick={alVolver} className="mt-2 w-full py-2 text-hueso-suave hover:text-hueso">
          Volver al carrito
        </button>
      </div>
    </form>
  );
}
