import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Las portadas que se suben desde el panel.
    remotePatterns: [new URL("https://*.public.blob.vercel-storage.com/portadas/**")],
  },
};

export default nextConfig;
