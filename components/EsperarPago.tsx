"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Vuelve a mirar el pedido cuando la persona regresa a la página, por ejemplo
// después de pagar.
export default function EsperarPago() {
  const router = useRouter();
  useEffect(() => {
    const mirar = () => document.visibilityState === "visible" && router.refresh();
    document.addEventListener("visibilitychange", mirar);
    const cada = setInterval(mirar, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", mirar);
      clearInterval(cada);
    };
  }, [router]);
  return null;
}
