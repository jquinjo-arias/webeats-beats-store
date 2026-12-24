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

export function IconoCorazon({ lleno, className = "h-5 w-5" }: Props & { lleno: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={lleno ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 20.5S3 15.2 3 8.9A4.9 4.9 0 0 1 12 6.2a4.9 4.9 0 0 1 9 2.7c0 6.3-9 11.6-9 11.6Z" />
    </svg>
  );
}

export function IconoBuscar(props: Props) {
  return (
    <Icono {...props}>
      <path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm5 11.5L20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </Icono>
  );
}

export function IconoFlecha(props: Props) {
  return (
    <Icono {...props}>
      <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </Icono>
  );
}

// Los del menú son de línea. Cada uno es un solo trazo dentro de 24 x 24.
function Linea({ className = "h-6 w-6", d }: Props & { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

const linea = (d: string) =>
  function IconoLinea(props: Props) {
    return <Linea {...props} d={d} />;
  };

const circulo = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

export const IconoMenu = linea("M4 7h16M4 12h16M4 17h16");
export const IconoNota = linea(`M9.5 17.5V5.5L20 3.5v12M9.5 9.5 20 7.5${circulo(6.75, 17.5, 2.75)}${circulo(17.25, 15.5, 2.75)}`);
export const IconoCorazonLinea = linea("M12 20S3.5 15 3.5 9A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9c0 6-8.5 11-8.5 11Z");
export const IconoLicencia = linea("M6 3.5h8.5L19 8v11.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1ZM14 3.8V8.5h4.7M8.5 12.5h7M8.5 16h5");
export const IconoAyuda = linea(`${circulo(12, 12, 8.5)}M9.6 9.6a2.45 2.45 0 1 1 3.6 2.15c-.8.45-1.2.95-1.2 1.85M12 16.6v.05`);
export const IconoPedidos = linea("M5.5 8h13l1 11.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1ZM8.5 10.5V7.2a3.5 3.5 0 0 1 7 0v3.3");
export const IconoOfertas = linea(`M3.8 12.2V5a1.2 1.2 0 0 1 1.2-1.2h7.2l8.1 8.1a1.2 1.2 0 0 1 0 1.7l-6.7 6.7a1.2 1.2 0 0 1-1.7 0Z${circulo(8.3, 8.3, 0.9)}`);
export const IconoContactos = linea("M4.5 5.5h15a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1ZM4 7l8 6 8-6");
export const IconoEstadisticas = linea("M5 20v-6.5M12 20V4M19 20V9.5");
export const IconoAjustes = linea(`M4 7.5h7.6M16.4 7.5H20M4 16.5h3.6M12.4 16.5H20${circulo(14, 7.5, 2.4)}${circulo(10, 16.5, 2.4)}`);
export const IconoPersonas = linea(`${circulo(9, 8, 3.5)}M2.8 20c.3-3.8 2.8-6 6.2-6s5.9 2.2 6.2 6M15.5 4.8a3.5 3.5 0 0 1 0 6.4M17.5 14.3c2.2.7 3.5 2.7 3.7 5.7`);
export const IconoTienda = linea("M4.5 9.5V19a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V9.5M3.5 9 5 4h14l1.5 5a2.8 2.8 0 0 1-5.6 0 2.9 2.9 0 0 1-5.8 0A2.8 2.8 0 0 1 3.5 9Z");
export const IconoSalir = linea("M14 4.5H6a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h8M10.5 12H20M16.5 8.5 20 12l-3.5 3.5");
