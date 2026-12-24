type Props = { id: string; titulo: string; texto?: React.ReactNode; children: React.ReactNode };

// Un grupo de ajustes: a un lado qué es, al otro los campos.
export default function Seccion({ id, titulo, texto, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <div className="lg:pt-5">
        <h2 id={`${id}-titulo`} className="text-xl font-bold">
          {titulo}
        </h2>
        {texto && <div className="mt-1.5 text-[0.9375rem] text-hueso-suave">{texto}</div>}
      </div>
      <div className="min-w-0 rounded-2xl bg-tarjeta p-5 sm:p-6">{children}</div>
    </section>
  );
}
