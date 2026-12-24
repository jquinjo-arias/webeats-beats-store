import BotonConfirmar from "@/components/panel/BotonConfirmar";
import Encabezado from "@/components/panel/Encabezado";
import FormularioCombo from "@/components/panel/FormularioCombo";
import FormularioCupon from "@/components/panel/FormularioCupon";
import Seccion from "@/components/panel/Seccion";
import { consultar } from "@/lib/base";
import { leerAjustes } from "@/lib/catalogo";
import { exigirSesion } from "@/lib/cuentas";
import { quitarCupon } from "../../acciones";

type Fila = { codigo: string; porcentaje: number; vence: string | null; vencido: boolean; maximo: number | null; usos: number };

function detalle({ porcentaje, vence, vencido, maximo, usos }: Fila) {
  const partes = [`${porcentaje} % menos`, maximo ? `usado ${usos} de ${maximo} veces` : usos === 1 ? "usado 1 vez" : `usado ${usos} veces`];
  if (vence) partes.push(`${vencido ? "venció" : "vence"} el ${vence}`);
  return partes.join(", ");
}

export default async function PaginaOfertas() {
  await exigirSesion();
  const [{ combo }, cupones] = await Promise.all([
    leerAjustes(),
    consultar<Fila>(
      `select codigo, porcentaje, to_char(vence, 'DD/MM/YYYY') vence, coalesce(vence < (now() at time zone 'America/Bogota')::date, false) vencido, maximo,
         (select count(*)::int from pedidos p where p.cupon = c.codigo and p.estado = 'pagado') usos
       from cupones c where activo order by creado desc`,
    ),
  ]);
  return (
    <>
      <Encabezado
        titulo="Ofertas"
        texto="Valen para licencias MP3 y WAV, no para exclusivas. Si alguien tiene combo y cupón, se aplica solo el que más descuento le dé."
      />
      <div className="space-y-8 lg:space-y-10">
        <Seccion id="combo" titulo="Combo" texto="Se aplica solo cuando el carrito llega a esa cantidad.">
          <FormularioCombo inicial={combo} />
        </Seccion>
        <Seccion id="cupones" titulo="Cupones" texto="Códigos que el comprador escribe al hacer su pedido.">
          {cupones.length > 0 && (
            <ul className="mb-5">
              {cupones.map((cupon) => (
                <li key={cupon.codigo} className="flex items-center justify-between gap-4 py-2.5">
                  <div className="min-w-0">
                    <p className="break-all font-bold">{cupon.codigo}</p>
                    <p className="text-[0.9375rem] text-hueso-suave">{detalle(cupon)}</p>
                  </div>
                  <BotonConfirmar
                    texto="Quitar"
                    ocupado="Quitando"
                    titulo={`¿Quitar ${cupon.codigo}?`}
                    explicacion="Nadie más podrá usarlo. Los pedidos que ya lo tienen conservan su descuento."
                    alConfirmar={quitarCupon.bind(null, cupon.codigo)}
                  />
                </li>
              ))}
            </ul>
          )}
          <FormularioCupon />
        </Seccion>
      </div>
    </>
  );
}
