import type { Portada as TipoPortada } from "@/lib/beats";

// Portadas dibujadas con los colores de la tienda. Cuando haya portadas
// reales, este es el único archivo que hay que cambiar por imágenes.

function Luna() {
  return (
    <>
      <rect width="200" height="200" className="fill-hibisco" />
      <circle cx="112" cy="88" r="58" className="fill-mango" />
      <path d="M0 122q25-14 50 0t50 0 50 0 50 0v78H0Z" className="fill-noche" />
      <path d="M0 146q25-14 50 0t50 0 50 0 50 0" fill="none" strokeWidth="6" className="stroke-hibisco" />
      <path d="M0 170q25-14 50 0t50 0 50 0 50 0v30H0Z" className="fill-mango" />
      <g fill="none" strokeLinecap="round" className="stroke-noche">
        <path d="M44 134q-6-46 12-80" strokeWidth="9" />
        <path d="M56 54q-26-22-46 4M56 54q-14-32-40-30M56 54q4-34 34-34M56 54q30-16 44 12M56 54q18 10 18 34" strokeWidth="10" />
      </g>
    </>
  );
}

function Tambor() {
  return (
    <>
      <rect width="200" height="200" className="fill-selva" />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d="M100 2 116 36H84Z"
          transform={`rotate(${i * 30} 100 100)`}
          className={i % 2 ? "fill-mango" : "fill-hueso"}
        />
      ))}
      <circle cx="100" cy="100" r="60" className="fill-noche" />
      <circle cx="100" cy="100" r="50" className="fill-hibisco" />
      <circle cx="100" cy="100" r="36" className="fill-hueso" />
      <circle cx="100" cy="100" r="22" className="fill-mango" />
      <circle cx="100" cy="100" r="8" className="fill-noche" />
    </>
  );
}

function Bocina() {
  return (
    <>
      <rect width="200" height="200" className="fill-mango" />
      <rect x="58" y="22" width="104" height="164" rx="8" className="fill-hibisco" />
      <rect x="44" y="14" width="104" height="164" rx="8" className="fill-noche" />
      <circle cx="96" cy="52" r="22" className="fill-hueso" />
      <circle cx="96" cy="52" r="10" className="fill-noche" />
      <circle cx="96" cy="122" r="42" className="fill-hibisco" />
      <circle cx="96" cy="122" r="28" className="fill-noche" />
      <circle cx="96" cy="122" r="12" className="fill-mango" />
      <path d="M0 84h34l-10 14H0ZM200 104h-34l10 14h24ZM0 112h24l-8 10H0Z" className="fill-noche" />
    </>
  );
}

// Colores del cartel de la entrada para cada portada: [papel, segunda tinta].
export const tintasCartel: Record<TipoPortada, [string, string]> = {
  luna: ["var(--color-mango)", "var(--color-hibisco)"],
  tambor: ["var(--color-hibisco)", "var(--color-mango)"],
  bocina: ["var(--color-hueso)", "var(--color-hibisco)"],
};

const dibujos = { luna: Luna, tambor: Tambor, bocina: Bocina };

type Props = { tipo: TipoPortada; className?: string };

export default function Portada({ tipo, className = "" }: Props) {
  const Dibujo = dibujos[tipo];
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={`aspect-square shrink-0 ${className}`}>
      <Dibujo />
    </svg>
  );
}
