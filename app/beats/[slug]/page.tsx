import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FichaBeat from "@/components/FichaBeat";
import { beats, buscarBeat, rutaDe, slugDe } from "@/lib/beats";
import { nombreTienda } from "@/lib/tienda";

// Crea una página por cada beat del catálogo al compilar.
export function generateStaticParams() {
  return beats.map((beat) => ({ slug: slugDe(beat) }));
}

export async function generateMetadata({ params }: PageProps<"/beats/[slug]">): Promise<Metadata> {
  const beat = buscarBeat((await params).slug);
  if (!beat) return {};
  const descripcion = `Beat de ${beat.genero}, ${beat.bpm} BPM, ${beat.tonalidad}. Escúchalo y elige tu licencia.`;
  return {
    title: `${beat.nombre} | ${nombreTienda}`,
    description: descripcion,
    alternates: { canonical: rutaDe(beat) },
    openGraph: {
      title: beat.nombre,
      description: descripcion,
      siteName: nombreTienda,
      url: rutaDe(beat),
      locale: "es",
      type: "website",
    },
  };
}

export default async function PaginaBeat({ params }: PageProps<"/beats/[slug]">) {
  const beat = buscarBeat((await params).slug);
  if (!beat) notFound();
  return <FichaBeat beat={beat} />;
}
