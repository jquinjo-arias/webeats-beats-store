const notas = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];

export const TONALIDADES = notas.flatMap((nota) => [`${nota} menor`, `${nota} mayor`]);

// Las fotos que ofrece la tienda como portada: una fiesta, un tambor, palmas de
// noche y el sonido de un carro. Los nombres no se cambian, porque los beats ya
// guardados los usan. Quién tomó cada foto está en lib/creditos.ts.
export const FOTOS_PORTADA = ["luna", "tambor", "bocina", "pads"];
