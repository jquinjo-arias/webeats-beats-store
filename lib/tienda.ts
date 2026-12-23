// Datos generales de la tienda. Se cambian aquí y se actualizan en todo el sitio.
export const tienda = {
  nombre: "Mosar",
  apellido: "Beats",
  descripcion: "Beats originales de reggaeton, afro y más",
  url: "https://mosar-beats.vercel.app", // cámbiala cuando tengas tu dominio
};

export const nombreTienda = `${tienda.nombre} ${tienda.apellido}`;

export function formatoPrecio(precio: number) {
  return `$${precio.toLocaleString("es-CO", { maximumFractionDigits: 0 })}`;
}

export function formatoTiempo(segundos: number) {
  const total = Number.isFinite(segundos) ? Math.floor(segundos) : 0;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function enlaceWhatsApp(numero: string, mensaje: string) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

export const formatoFecha = (cuando: Date) =>
  cuando.toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "short", year: "numeric" });
