import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // Las portadas ya se suben recortadas y livianas.
  images: { unoptimized: true },
};

// Con una base conectada, "npm run dev" imita también el almacén de archivos,
// para poder probar el panel en tu computador.
if (process.env.DATABASE_URL) initOpenNextCloudflareForDev();

export default nextConfig;
