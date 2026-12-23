import { formatoTiempo } from "@/lib/tienda";

// La regla de tiempo de arriba. Con beats más largos, separa más las marcas.
export default function Regla({ largoTotal }: { largoTotal: number }) {
  const paso = [5, 10, 15, 30, 60].find((p) => largoTotal / p <= 7) ?? 120;
  const marcas = Array.from({ length: Math.ceil(largoTotal / paso) }, (_, i) => i * paso)
    // Una marca muy pegada al final saldría cortada.
    .filter((segundo) => segundo < largoTotal * 0.94);
  return (
    <div aria-hidden="true" className="regla bg-panel text-sm tabular-nums">
      <div className="relative h-7 overflow-hidden">
        {marcas.map((segundo) => (
          <span
            key={segundo}
            className="absolute inset-y-0 border-l border-tinta pl-1.5 pt-1"
            style={{ left: `${(segundo / largoTotal) * 100}%` }}
          >
            {formatoTiempo(segundo)}
          </span>
        ))}
      </div>
    </div>
  );
}
