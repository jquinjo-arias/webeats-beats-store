# Mosar Beats

Tienda de beats hecha con Next.js. Se publica sola en Vercel al subir cambios a `main`.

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

## Lo que necesita el panel

Se configura en Vercel, en las variables del proyecto:

- `DATABASE_URL`: base de datos Postgres.
- `BLOB_READ_WRITE_TOKEN`: almacén público, para muestras y portadas.
- `COMPLETOS_STORE_ID`: almacén privado, para los MP3 y WAV completos.
- `BETTER_AUTH_SECRET`: texto largo al azar que protege las sesiones.
- `PANEL_CODIGO`: código para crear la primera cuenta en `/panel/invitacion/<código>`. Después deja de servir.

Nunca subas archivos completos a este repositorio: es público.
