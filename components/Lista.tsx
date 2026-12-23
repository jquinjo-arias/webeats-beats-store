type Props = {
  etiqueta: string;
  vacio: string; // la opción que no filtra nada
  valor: string;
  opciones: (string | [valor: string, texto: string])[];
  alCambiar: (valor: string) => void;
};

// Lista desplegable. Es un <select> de verdad, así funciona con teclado y
// lector de pantalla; su aspecto está en app/globals.css, en "Desplegables".
export default function Lista({ etiqueta, vacio, valor, opciones, alCambiar }: Props) {
  return (
    <select
      value={valor}
      onChange={(e) => alCambiar(e.target.value)}
      aria-label={etiqueta}
      data-etiqueta={etiqueta}
      className={`campo lista ${valor ? "campo-puesto" : "lista-vacia"}`}
    >
      <option value="">{vacio}</option>
      {opciones.map((opcion) => {
        const [clave, texto] = typeof opcion === "string" ? [opcion, opcion] : opcion;
        return (
          <option key={clave} value={clave}>
            {texto}
          </option>
        );
      })}
    </select>
  );
}
