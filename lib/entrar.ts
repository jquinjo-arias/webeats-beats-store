// Entra al panel. Devuelve un mensaje si no se pudo, o null si entró.
export async function entrar(email: string, password: string) {
  const respuesta = await fetch("/api/auth/sign-in/email", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (respuesta.ok) return null;
  if (respuesta.status === 429) return "Demasiados intentos. Espera un momento y prueba otra vez.";
  if (respuesta.status === 401) return "El correo o la contraseña no coinciden.";
  return "No se pudo entrar. Prueba otra vez.";
}
