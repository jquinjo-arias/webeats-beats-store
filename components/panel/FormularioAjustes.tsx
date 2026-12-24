"use client";

import { useActionState } from "react";
import { guardarAjustes } from "@/app/panel/acciones";
import { LICENCIAS } from "@/lib/beats";
import type { Ajustes } from "@/lib/catalogo";
import Campo from "./Campo";
import CampoPrecio from "./CampoPrecio";
import Mensaje from "./Mensaje";
import Seccion from "./Seccion";

export default function FormularioAjustes({ ajustes }: { ajustes: Ajustes }) {
  const [resultado, guardar, guardando] = useActionState(guardarAjustes, null);
  return (
    <form action={guardar} onReset={(e) => e.preventDefault()} className="space-y-8 lg:space-y-10">
      <Seccion id="whatsapp" titulo="WhatsApp" texto="A dónde llegan los pedidos de la tienda.">
        <Campo
          etiqueta="WhatsApp para los pedidos"
          name="whatsapp"
          type="tel"
          defaultValue={ajustes.whatsapp && `+${ajustes.whatsapp}`}
          placeholder="+57 300 123 4567"
          ayuda="Se verá en la tienda. Sin número, el carrito no tiene botón para pedir."
          className="max-w-sm"
        />
      </Seccion>
      <Seccion id="precios" titulo="Precios de siempre" texto="Aparecen ya escritos al subir un beat. Los beats que ya existen no cambian.">
        <div className="grid gap-4 sm:grid-cols-3">
          {LICENCIAS.map(({ tipo, campo }) => (
            <CampoPrecio key={campo} etiqueta={tipo} name={campo} inicial={ajustes[campo]} />
          ))}
        </div>
      </Seccion>
      <Seccion
        id="contratos"
        titulo="Contratos"
        texto="Cada venta genera un contrato con estas condiciones, una por renglón. Las que vienen escritas son un borrador: pídele a un abogado que las revise. Los contratos ya entregados no cambian."
      >
        <div className="space-y-5">
          <Campo
            etiqueta="Tu nombre o el de tu empresa"
            name="vendedor"
            defaultValue={ajustes.vendedor}
            maxLength={100}
            ayuda="Sale como productor en los contratos."
            className="max-w-sm"
          />
          {LICENCIAS.map(({ tipo }) => {
            const clave = `condiciones_${tipo.toLowerCase()}` as "condiciones_mp3";
            return (
              <label key={clave} className="block">
                <span className="mb-1.5 block font-bold">Condiciones de la licencia {tipo}</span>
                <textarea name={clave} defaultValue={ajustes[clave]} rows={7} maxLength={10000} className="campo h-auto w-full py-2.5" />
              </label>
            );
          })}
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              role="switch"
              name="contrato_revisado"
              defaultChecked={ajustes.contrato_revisado === "si"}
              className="interruptor"
            />
            <span>
              <span className="block font-bold">Un abogado ya revisó estas condiciones</span>
              <span className="block text-[0.9375rem] text-hueso-suave">Mientras esté apagado, los contratos dicen que son un borrador.</span>
            </span>
          </label>
        </div>
      </Seccion>
      <div className="flex items-center gap-4 lg:pl-[18.5rem]">
        <button disabled={guardando} className="boton boton-acento">
          {guardando ? "Guardando" : "Guardar"}
        </button>
        <Mensaje resultado={guardando ? null : resultado} />
      </div>
    </form>
  );
}
