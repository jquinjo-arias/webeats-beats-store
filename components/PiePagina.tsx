import { nombreTienda, tienda } from "@/lib/tienda";

export default function PiePagina() {
  return (
    <footer className="pie bg-hibisco px-4 pb-6 pt-8 text-noche sm:px-8">
      <p className="pie-nombre font-display uppercase">{nombreTienda}</p>
      {/* Aquí irán tu WhatsApp, tus redes y tu correo. */}
      <p className="mt-4 text-xl font-bold">{tienda.descripcion}</p>
    </footer>
  );
}
