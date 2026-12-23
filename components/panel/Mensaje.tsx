import type { Resultado } from "@/app/panel/acciones";

export default function Mensaje({ resultado }: { resultado: Resultado }) {
  return (
    <p role="status" className={resultado?.bien ? "" : "text-acento"}>
      {resultado?.mensaje}
    </p>
  );
}
