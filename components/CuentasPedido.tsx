import { formatoPrecio } from "@/lib/tienda";

type Props = { subtotal: number; descuento: number; motivo: string | null; total: number; className?: string };

export default function CuentasPedido({ subtotal, descuento, motivo, total, className = "" }: Props) {
  return (
    <dl className={`space-y-1 tabular-nums ${className}`}>
      {descuento > 0 && (
        <>
          <div className="flex justify-between text-hueso-suave">
            <dt>Subtotal</dt>
            <dd>{formatoPrecio(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-acento">
            <dt>{motivo}</dt>
            <dd>-{formatoPrecio(descuento)}</dd>
          </div>
        </>
      )}
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-hueso-suave">Total en pesos colombianos</dt>
        <dd className="text-2xl font-bold">{formatoPrecio(total)}</dd>
      </div>
    </dl>
  );
}
