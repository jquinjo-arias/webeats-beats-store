import { ImageResponse } from "next/og";
import { dibujos, esDibujo } from "@/components/Portada";
import type { Beat } from "@/lib/beats";
import { leerPortada } from "@/lib/archivos";
import { leerBeats } from "@/lib/catalogo";
import { leerPublico } from "@/lib/nube";
import { nombreTienda } from "@/lib/tienda";

// La imagen que sale al compartir la página de un beat.
export const alt = "Portada del beat";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Se dibuja la primera vez que alguien comparte el beat, porque al compilar
// todavía no se puede leer el almacén de portadas.
export function generateStaticParams() {
  return [];
}

async function portada(beat: Beat) {
  if (esDibujo(beat.portada)) {
    return (
      <svg viewBox="0 0 200 200" width={630} height={630}>
        {dibujos[beat.portada]}
      </svg>
    );
  }
  // Si la imagen no carga, se comparte solo el texto en vez de fallar.
  const archivo = await leerPortada(beat.portada).catch(() => null);
  if (!archivo) return null;
  const datos = Buffer.from(archivo).toString("base64");
  return <img src={`data:image/jpeg;base64,${datos}`} alt="" width={630} height={630} style={{ objectFit: "cover" }} />;
}

export default async function Imagen({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const beat = (await leerBeats()).find(({ id }) => id === slug);
  if (!beat) return new Response("No existe", { status: 404 });
  const letra = await leerPublico("/letras/BowlbyOne-Regular.ttf");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#131214", color: "#f5f2ee", fontFamily: "Bowlby One" }}>
        {await portada(beat)}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "52px 44px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: beat.nombre.length > 18 ? 52 : 68, lineHeight: 1.1 }}>{beat.nombre}</div>
            <div style={{ fontSize: 30, marginTop: 24, color: "#aaa5ad" }}>{`${beat.genero}, ${beat.bpm} BPM`}</div>
          </div>
          <div style={{ fontSize: 34, color: "#ffb627" }}>{nombreTienda}</div>
        </div>
      </div>
    ),
    { ...size, fonts: letra ? [{ name: "Bowlby One", data: letra, weight: 400, style: "normal" }] : undefined },
  );
}
