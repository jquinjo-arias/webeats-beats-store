import { useEffect, useRef } from "react";

type Props = {
  titulo: string; // id del título, para los lectores de pantalla
  alCerrar: () => void;
  className: string;
  children: React.ReactNode;
};

// Ventana que se abre encima de la página. La usan las licencias y el carrito.
export default function Dialogo({ titulo, alCerrar, className, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  // <dialog> ya trae el fondo oscuro y se cierra con la tecla Escape.
  useEffect(() => {
    const dialogo = ref.current;
    dialogo?.showModal();
    return () => dialogo?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={alCerrar}
      onClick={(e) => {
        // El clic cae en el propio <dialog> solo cuando es en el fondo.
        if (e.target === e.currentTarget) alCerrar();
      }}
      aria-labelledby={titulo}
      className={`bg-tarjeta text-hueso backdrop:bg-black/70 ${className}`}
    >
      {children}
    </dialog>
  );
}
