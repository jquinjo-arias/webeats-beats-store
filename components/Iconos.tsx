type Props = { className?: string };

function Icono({ className = "h-5 w-5", children }: Props & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

export function IconoPlay(props: Props) {
  return (
    <Icono {...props}>
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
    </Icono>
  );
}

export function IconoPausa(props: Props) {
  return (
    <Icono {...props}>
      <rect x="5" y="4" width="5" height="16" rx="1" />
      <rect x="14" y="4" width="5" height="16" rx="1" />
    </Icono>
  );
}

export function IconoSiguiente(props: Props) {
  return (
    <Icono {...props}>
      <path d="M5 5.5v13a1 1 0 0 0 1.55.83L16 13v6h3V5h-3v6L6.55 4.67A1 1 0 0 0 5 5.5Z" />
    </Icono>
  );
}

export function IconoAnterior({ className = "h-5 w-5" }: Props) {
  return <IconoSiguiente className={`${className} rotate-180`} />;
}

export function IconoVolumen(props: Props) {
  return (
    <Icono {...props}>
      <path d="M3 9v6h4l5 4.5v-15L7 9H3Z" />
      <path
        d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Icono>
  );
}

export function IconoCarrito(props: Props) {
  return (
    <Icono {...props}>
      <path
        d="M2.5 4h2.6l2.4 11h10.6l2.4-8H6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="19.5" r="1.7" />
      <circle cx="17" cy="19.5" r="1.7" />
    </Icono>
  );
}

export function IconoCerrar(props: Props) {
  return (
    <Icono {...props}>
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </Icono>
  );
}
