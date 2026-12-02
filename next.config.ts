import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=(), interest-cohort=()",
  },
  // Impede que uma janela aberta por outro site mantenha ligação com o sistema.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    agentUpgrade: "security",
  },
  // Endereços antigos da vitrine (agora o site é a página inicial).
  async redirects() {
    return [
      { source: "/vitrine", destination: "/", permanent: true },
      { source: "/vitrine/:id", destination: "/imovel/:id", permanent: true },
    ];
  },
  async headers() {
    return [
      // Nenhuma página pode ser embutida em outro site; só os arquivos do sistema (PDF do contrato) podem
      // aparecer dentro de uma página do próprio sistema.
      { source: "/:path((?!api/arquivos).*)", headers: [{ key: "X-Frame-Options", value: "DENY" }, ...securityHeaders] },
      { source: "/api/arquivos/:path*", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }, ...securityHeaders] },
      // Vídeo e imagens do site (Hero, compartilhamento, ícones): o nome não muda quando o arquivo é trocado,
      // então ficam em cache por 1 dia e o navegador revalida depois. Sem isso o vídeo é baixado a cada visita.
      {
        source: "/site/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
