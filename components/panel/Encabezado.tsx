type Props = { titulo: string; texto?: string; children?: React.ReactNode };

// El título de cada página del panel, con sus botones a la derecha.
export default function Encabezado({ titulo, texto, children }: Props) {
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-balance font-display text-3xl leading-tight sm:text-[2.6rem]">{titulo}</h1>
        {texto && <p className="mt-2 max-w-2xl text-hueso-suave">{texto}</p>}
      </div>
      {children}
    </div>
  );
}
