const notas = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];

export const TONALIDADES = notas.flatMap((nota) => [`${nota} menor`, `${nota} mayor`]);

// Las portadas dibujadas de components/Portada.tsx.
export const DIBUJOS = ["luna", "tambor", "bocina"];
