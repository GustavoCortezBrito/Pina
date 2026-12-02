import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pina's Empreendimentos",
    short_name: "Pina's",
    description: "Imóveis para alugar em Barretos/SP: casas, apartamentos, kitnets e salas comerciais.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0908",
    theme_color: "#0b0908",
    lang: "pt-BR",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/site/logo-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
