import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FichaBeat from "@/components/FichaBeat";
import { rutaDe } from "@/lib/beats";
import { leerBeats } from "@/lib/catalogo";
import { nombreTienda } from "@/lib/tienda";

async function buscarBeat(slug: string) {
  return (await leerBeats()).find((beat) => beat.id === slug);
}

// Crea una página por beat al compilar. Las de beats nuevos se crean en la
// primera visita.
export async function generateStaticParams() {
  return (await leerBeats()).map((beat) => ({ slug: beat.id }));
}

export async function generateMetadata({ params }: PageProps<"/beats/[slug]">): Promise<Metadata> {
  const beat = await buscarBeat((await params).slug);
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
  const beat = await buscarBeat((await params).slug);
  if (!beat) notFound();
  return <FichaBeat beat={beat} />;
}
