type Props = React.ComponentProps<"input"> & { etiqueta: string; ayuda?: string };

export default function Campo({ etiqueta, ayuda, className = "", ...resto }: Props) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block font-bold">{etiqueta}</span>
      <input {...resto} className="campo w-full" />
      {ayuda && <span className="mt-1.5 block text-sm text-hueso-suave">{ayuda}</span>}
    </label>
  );
}
