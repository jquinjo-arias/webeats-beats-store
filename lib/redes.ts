// Las redes que se pueden poner en el pie de página.
export const REDES = [
  { clave: "instagram", nombre: "Instagram", base: "https://www.instagram.com/" },
  { clave: "tiktok", nombre: "TikTok", base: "https://www.tiktok.com/@" },
  { clave: "youtube", nombre: "YouTube", base: "https://www.youtube.com/@" },
] as const;

export type Red = (typeof REDES)[number]["clave"];

// Lo que se muestra al final de la tienda. Lo que esté vacío no aparece.
export type Contacto = Record<Red | "whatsapp" | "correo", string>;

// Saca el usuario de lo que escriban: "@mosar", "mosar" o el enlace completo.
// Devuelve null si no se entiende.
export function usuarioDe(valor: string) {
  const usuario = valor
    .trim()
    .replace(/^(https?:\/\/)?(www\.|m\.)?(instagram|tiktok|youtube)\.com\//i, "")
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "")
    .replace(/^@/, "");
  return usuario === "" || /^[\p{L}\p{N}._-]{2,60}$/u.test(usuario) ? usuario : null;
}
