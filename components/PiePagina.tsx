import { nombreTienda } from "@/lib/tienda";

export default function PiePagina() {
  return (
    <footer className="contenedor py-8 xl:py-5 text-hueso-suave">
      {/* Aquí irán tu WhatsApp, tus redes y tu correo. */}
      <p>{nombreTienda}</p>
    </footer>
  );
}
