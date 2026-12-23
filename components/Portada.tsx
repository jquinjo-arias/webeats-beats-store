import Image from "next/image";
import type { Portada as TipoPortada } from "@/lib/beats";

// Portadas dibujadas con los colores de la tienda, para los beats que
// todavía no tienen una imagen propia.

const luna = (
    <>
      <rect width="200" height="200" fill="#ff3d69" />
      <circle cx="112" cy="88" r="58" fill="#ffb627" />
      <path d="M0 122q25-14 50 0t50 0 50 0 50 0v78H0Z" fill="#131214" />
      <path d="M0 146q25-14 50 0t50 0 50 0 50 0" fill="none" strokeWidth="6" stroke="#ff3d69" />
      <path d="M0 170q25-14 50 0t50 0 50 0 50 0v30H0Z" fill="#ffb627" />
      <g fill="none" strokeLinecap="round" stroke="#131214">
        <path d="M44 134q-6-46 12-80" strokeWidth="9" />
        <path d="M56 54q-26-22-46 4M56 54q-14-32-40-30M56 54q4-34 34-34M56 54q30-16 44 12M56 54q18 10 18 34" strokeWidth="10" />
      </g>
    </>
);

const tambor = (
    <>
      <rect width="200" height="200" fill="#0f6e56" />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d="M100 2 116 36H84Z"
          transform={`rotate(${i * 30} 100 100)`}
          fill={i % 2 ? "#ffb627" : "#f5f2ee"}
        />
      ))}
      <circle cx="100" cy="100" r="60" fill="#131214" />
      <circle cx="100" cy="100" r="50" fill="#ff3d69" />
      <circle cx="100" cy="100" r="36" fill="#f5f2ee" />
      <circle cx="100" cy="100" r="22" fill="#ffb627" />
      <circle cx="100" cy="100" r="8" fill="#131214" />
    </>
);

const bocina = (
    <>
      <rect width="200" height="200" fill="#ffb627" />
      <rect x="58" y="22" width="104" height="164" rx="8" fill="#ff3d69" />
      <rect x="44" y="14" width="104" height="164" rx="8" fill="#131214" />
      <circle cx="96" cy="52" r="22" fill="#f5f2ee" />
      <circle cx="96" cy="52" r="10" fill="#131214" />
      <circle cx="96" cy="122" r="42" fill="#ff3d69" />
      <circle cx="96" cy="122" r="28" fill="#131214" />
      <circle cx="96" cy="122" r="12" fill="#ffb627" />
      <path d="M0 84h34l-10 14H0ZM200 104h-34l10 14h24ZM0 112h24l-8 10H0Z" fill="#131214" />
    </>
);

export const dibujos = { luna, tambor, bocina };

export function esDibujo(tipo: TipoPortada): tipo is keyof typeof dibujos {
  return Object.hasOwn(dibujos, tipo);
}

type Props = { tipo: TipoPortada; className?: string };

export default function Portada({ tipo, className = "" }: Props) {
  if (!esDibujo(tipo)) {
    return <Image src={tipo} alt="" width={960} height={960} sizes={className.includes("max-w") ? "(min-width: 768px) 30rem, 18rem" : "5rem"} className={`aspect-square shrink-0 object-cover ${className}`} />;
  }
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={`aspect-square shrink-0 ${className}`}>
      {dibujos[tipo]}
    </svg>
  );
}
