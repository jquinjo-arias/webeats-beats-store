// Condiciones de fábrica de cada licencia. Son un BORRADOR para empezar: el
// vendedor las cambia en el panel y un abogado debe revisarlas.
const comunes = [
  "La licencia no es exclusiva: el productor puede seguir vendiendo este beat a otras personas.",
  "La canción debe dar crédito al productor en su título o en su descripción.",
  "El comprador no puede revender, regalar ni registrar el beat por separado, ni activar con él sistemas que reclamen canciones de otros, como Content ID.",
];

export const CONDICIONES = {
  MP3: [
    "El comprador puede usar el beat para grabar una canción, publicarla y ganar dinero con ella, hasta 1.000.000 de reproducciones sumando todas las plataformas.",
    "Recibe el beat en MP3, sin marca de voz.",
    ...comunes,
  ].join("\n"),
  WAV: [
    "El comprador puede usar el beat para grabar una canción, publicarla y ganar dinero con ella, hasta 5.000.000 de reproducciones sumando todas las plataformas.",
    "Recibe el beat en WAV y en MP3, sin marca de voz.",
    ...comunes,
  ].join("\n"),
  Exclusiva: [
    "El comprador puede usar el beat para grabar canciones, publicarlas y ganar dinero con ellas, sin límite de reproducciones.",
    "Recibe el beat en WAV y en MP3, sin marca de voz.",
    "El productor retira el beat de la venta y no lo vende a nadie más desde la fecha de este contrato.",
    "Las licencias vendidas antes de esta fecha siguen siendo válidas en sus propias condiciones.",
    "El productor sigue siendo reconocido como autor del beat y debe aparecer en los créditos.",
  ].join("\n"),
};

export type TipoLicencia = keyof typeof CONDICIONES;

// Lo que queda guardado con cada venta. Si después cambian las condiciones,
// los contratos ya entregados no cambian.
export type Contrato = { vendedor: string; condiciones: string; revisado: boolean };
