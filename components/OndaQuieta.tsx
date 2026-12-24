// La forma de un beat, solo para verla. La que se puede tocar para adelantar
// está en OndaReproductor.tsx.
export default function OndaQuieta({ picos, className = "" }: { picos: number[]; className?: string }) {
  return (
    <svg viewBox={`0 0 ${picos.length * 4 - 1} 100`} preserveAspectRatio="none" aria-hidden="true" className={className}>
      <path d={picos.map((alto, i) => `M${i * 4 + 1.5} ${50 - alto / 2}v${alto}`).join("")} stroke="currentColor" strokeWidth="2.4" />
    </svg>
  );
}
