// Datos generales de la tienda. Se cambian aquí y se actualizan en todo el sitio.
export const tienda = {
  nombre: "Mosar",
  apellido: "Beats",
  descripcion: "Beats originales de reggaeton, afro y más",
};

export const nombreTienda = `${tienda.nombre} ${tienda.apellido}`;

export function formatoPrecio(precio: number) {
  return `$${precio.toFixed(2)}`;
}
