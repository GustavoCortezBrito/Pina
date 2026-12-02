import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

// Lê BETTER_AUTH_URL na hora do pedido (e não na hora do build), para o sitemap apontar para o domínio atual.
export const dynamic = "force-dynamic";

/**
 * O site público (início, tipos e imóveis) pode ser indexado, inclusive as fotos dos anúncios (a rota de fotos é
 * liberada de propósito, para a busca por imagens). O painel, o login e as APIs ficam de fora.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/imovel/", "/alugar/", "/api/vitrine/foto/"],
        disallow: [
          "/api/",
          "/login",
          "/painel",
          "/imoveis",
          "/empreendimentos",
          "/pessoas",
          "/contratos",
          "/financeiro",
          "/relatorios",
          "/historico",
          "/configuracoes",
          "/perfil",
        ],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
