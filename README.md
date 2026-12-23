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
- `components`: las piezas de la tienda. Las del panel están en `components/panel`.
- `lib`: los datos, las cuentas y los archivos.
- `scripts/base.mjs`: prepara las tablas de la base de datos antes de cada publicación.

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
