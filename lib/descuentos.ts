import type { TipoLicencia } from "./contrato";

export type Cupon = { codigo: string; porcentaje: number };

const EXCLUSIVA: TipoLicencia = "Exclusiva";

export const textoCombo = (combo: number) => `Lleva ${combo} y paga ${combo - 1}`;

// Las cuentas de un pedido. Las usa el carrito para mostrarlas y el servidor
// para cobrarlas. Las exclusivas no tienen descuento, y el cupón y el combo no
// se suman: vale el que más le sirva al comprador.
export function calcular(items: { tipo: string; precio: number }[], combo: number, cupon: Cupon | null) {
  const sumar = (precios: number[]) => precios.reduce((suma, precio) => suma + precio, 0);
  const subtotal = sumar(items.map(({ precio }) => precio));
  const conDescuento = items.filter(({ tipo }) => tipo !== EXCLUSIVA).map(({ precio }) => precio).sort((a, b) => b - a);

  // De cada grupo sale gratis la más barata.
  const porCombo = combo >= 2 ? sumar(conDescuento.filter((_, i) => (i + 1) % combo === 0)) : 0;
  const porCupon = cupon ? Math.round((sumar(conDescuento) * cupon.porcentaje) / 100) : 0;
  const descuento = Math.max(porCombo, porCupon);
  const motivo = descuento === 0 ? null : porCupon > porCombo ? `Cupón ${cupon!.codigo}` : textoCombo(combo);
  return { subtotal, descuento, motivo, total: subtotal - descuento };
}
