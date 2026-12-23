import { nombreTienda } from "@/lib/tienda";

export default function PiePagina() {
  return (
    <footer className="mx-auto max-w-5xl px-5 py-8 text-hueso-suave sm:px-8">
      {/* Aquí irán tu WhatsApp, tus redes y tu correo. */}
      <p>{nombreTienda}</p>
    </footer>
  );
}
