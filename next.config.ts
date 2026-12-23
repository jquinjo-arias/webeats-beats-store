import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // Las portadas ya se suben recortadas y livianas.
  images: { unoptimized: true },
  // Protecciones para todas las páginas: que nadie las meta dentro de otra
  // web, y que los enlaces de los pedidos no se filtren a otros sitios.
  headers: async () => [
    {
      source: "/:ruta*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

// Con una base conectada, "npm run dev" imita también el almacén de archivos,
// para poder probar el panel en tu computador.
if (process.env.DATABASE_URL) initOpenNextCloudflareForDev();

export default nextConfig;
