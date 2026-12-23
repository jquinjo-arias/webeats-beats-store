# Mosar Beats

Tienda de beats hecha con Next.js. Preparada para publicarse en Cloudflare.

## Probarla en tu computador

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:3000. Sin base de datos, la tienda muestra los beats de ejemplo de `lib/ejemplos.json`
y el panel avisa que no está conectado.

## Dónde está cada cosa

- `app/(tienda)`: lo que ven los clientes.
- `app/panel`: el panel para subir beats, cambiar precios e invitar personas.
- `app/(tienda)/pedido`: la página donde el comprador sigue su pedido y descarga.
- `components`: las piezas de la tienda. Las del panel están en `components/panel`.
- `lib`: los datos, las cuentas y los archivos.
- `scripts/base.mjs`: prepara las tablas de la base de datos antes de cada publicación.

## Cómo funciona una venta

1. El comprador llena sus datos en el carrito y se crea un pedido (`lib/pedidos.ts`). Los precios y descuentos
   los calcula el servidor (`lib/descuentos.ts`).
2. Le escribe al vendedor por WhatsApp y le paga por fuera de la tienda.
3. El vendedor revisa que el dinero llegó y toca "Marcar como pagado" en el panel.
4. La página del pedido muestra los archivos y el contrato (`lib/pdfContrato.ts`). Si era una exclusiva,
   el beat sale del catálogo.

Las condiciones de `lib/contrato.ts` son un borrador. Un abogado debe revisarlas antes de vender.

## Las muestras

Al subir un WAV, el navegador crea el MP3 y la muestra con la marca de voz (`lib/audio.ts`). El MP3 se hace con LAME,
que tiene licencia LGPL, a través de `wasm-media-encoders`.

## Cloudflare

- `wrangler.jsonc`: lo que la tienda tiene conectado. El almacén de archivos es un bucket de R2 llamado `mosar-beats`.
- `open-next.config.ts`: cómo se guardan las páginas ya armadas.
- Comando para compilar: `npx opennextjs-cloudflare build`
- Comando para publicar: `npx opennextjs-cloudflare deploy`

La dirección de la tienda está en `lib/tienda.ts`. Tiene que ser la real, porque el panel solo deja entrar desde ella.

## Lo que necesita el panel

Se guarda en Cloudflare como secretos, nunca en este repositorio:

- `DATABASE_URL`: base de datos Postgres. También hace falta al compilar.
- `BETTER_AUTH_SECRET`: texto largo al azar que protege las sesiones.
- `PANEL_CODIGO`: código para crear la primera cuenta en `/panel/invitacion/<código>`. Después deja de servir.

Nunca subas archivos completos a este repositorio: es público.
