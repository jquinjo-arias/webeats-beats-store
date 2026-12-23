import "server-only";
import { PDFDocument, rgb, StandardFonts, type PDFFont } from "pdf-lib";
import type { Item, Pedido } from "./pedidos";
import { formatoPrecio, nombreTienda } from "./tienda";

const ANCHO = 595; // una hoja A4, en puntos
const ALTO = 842;
const MARGEN = 64;

// Las letras que trae un PDF no conocen emojis ni otros alfabetos. Lo que no
// se pueda escribir sale como "?" en vez de dañar el contrato.
function escribible(fuente: PDFFont, texto: string) {
  const conocidas = new Set(fuente.getCharacterSet());
  return Array.from(texto.normalize("NFC"), (letra) => (conocidas.has(letra.codePointAt(0)!) ? letra : /\s/.test(letra) ? " " : "?")).join("");
}

function partir(fuente: PDFFont, tamano: number, texto: string, ancho: number) {
  const lineas = [""];
  for (let palabra of texto.split(" ")) {
    const cabe = (t: string) => fuente.widthOfTextAtSize(t, tamano) <= ancho;
    const junto = `${lineas.at(-1)} ${palabra}`.trim();
    if (cabe(junto)) {
      lineas[lineas.length - 1] = junto;
      continue;
    }
    if (lineas.at(-1)) lineas.push("");
    // Una palabra más larga que la hoja se corta.
    while (!cabe(palabra)) {
      let corte = palabra.length;
      while (corte > 1 && !cabe(palabra.slice(0, corte))) corte--;
      lineas[lineas.length - 1] = palabra.slice(0, corte);
      lineas.push("");
      palabra = palabra.slice(corte);
    }
    lineas[lineas.length - 1] = palabra;
  }
  return lineas;
}

const fecha = (cuando: Date) =>
  cuando.toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "long", year: "numeric" });

export async function crearContrato(pedido: Pedido, item: Item) {
  const { vendedor, condiciones, revisado } = item.contrato!;
  const pdf = await PDFDocument.create();
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const negrita = await pdf.embedFont(StandardFonts.HelveticaBold);
  pdf.setTitle(`Licencia ${item.licencia} de ${item.nombre}`);
  pdf.setAuthor(vendedor || nombreTienda);
  pdf.setLanguage("es");

  let hoja = pdf.addPage([ANCHO, ALTO]);
  let y = ALTO - MARGEN;
  function escribir(texto: string, { fuente = normal, tamano = 11, sangria = 0, antes = 0 } = {}) {
    y -= antes;
    for (const linea of partir(fuente, tamano, escribible(fuente, texto), ANCHO - MARGEN * 2 - sangria)) {
      if (y < MARGEN + 40) {
        hoja = pdf.addPage([ANCHO, ALTO]);
        y = ALTO - MARGEN;
      }
      y -= tamano * 1.45;
      hoja.drawText(linea, { x: MARGEN + sangria, y, size: tamano, font: fuente, color: rgb(0.07, 0.07, 0.08) });
    }
  }
  function dato(nombre: string, valor: string) {
    escribir(nombre, { fuente: negrita, tamano: 9, antes: 9 });
    escribir(valor);
  }

  escribir(`Contrato de licencia ${item.licencia}`, { fuente: negrita, tamano: 20 });
  escribir(item.nombre, { tamano: 15, antes: 2 });
  dato("Productor", vendedor || nombreTienda);
  dato("Comprador", `${pedido.nombre} (${pedido.correo})`);
  dato("Fecha", fecha(pedido.pagado!));
  dato("Precio de lista", `${formatoPrecio(item.precio)} COP`);
  dato("Pedido", `${pedido.numero}, total pagado ${formatoPrecio(pedido.total)} COP`);

  escribir("Condiciones", { fuente: negrita, tamano: 14, antes: 22 });
  const puntos = condiciones.split("\n").map((punto) => punto.trim()).filter(Boolean);
  puntos.forEach((punto, i) => {
    escribir(`${i + 1}. ${punto}`, { antes: 7 });
  });

  if (!revisado) {
    pdf.getPages().forEach((pagina) => {
      pagina.drawText("BORRADOR. Un abogado todavía no ha revisado estas condiciones.", {
        x: MARGEN, y: 40, size: 9, font: negrita, color: rgb(0.75, 0.1, 0.2),
      });
    });
  }
  return pdf.save();
}
