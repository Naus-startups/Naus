import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Imagens e ficheiros publicados no Contentful
    remotePatterns: [new URL("https://images.ctfassets.net/**")],
    // 90 para as capas dos projetos, que mostram a imagem inteira e grande
    qualities: [75, 90],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
