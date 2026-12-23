// Datos generales de la tienda. Se cambian aquí y se actualizan en todo el sitio.
export const tienda = {
  nombre: "Mosar",
  apellido: "Beats",
  descripcion: "Beats originales de reggaeton, afro y más",
  // Tu número con código de país y sin espacios, por ejemplo "573001234567".
  // Al ponerlo aparece el botón para pedir por WhatsApp en el carrito.
  whatsapp: "",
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

export function enlaceWhatsApp(mensaje: string) {
  return `https://wa.me/${tienda.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}
