import type { MetadataRoute } from "next";
import { imoveisParaSitemap, resumoVitrine } from "@/features/vitrine/queries";
import { TIPOS_PUBLICOS } from "@/features/vitrine/tipos";
import { siteUrl } from "@/lib/seo";

// Lê os imóveis publicados na hora do pedido (não no build).
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [imoveis, resumo] = await Promise.all([imoveisParaSitemap(), resumoVitrine()]);
  const ultimaMudanca = imoveis.reduce<Date | undefined>(
    (maior, i) => (!maior || i.atualizadoEm > maior ? i.atualizadoEm : maior),
    undefined,
  );

  return [
    { url: `${base}/`, lastModified: ultimaMudanca, changeFrequency: "daily", priority: 1 },
    // Só as páginas de tipo que têm imóvel disponível (página vazia não entra).
    ...TIPOS_PUBLICOS.filter((t) => (resumo.porTipo[t.tipo] ?? 0) > 0).map((t) => ({
      url: `${base}/alugar/${t.slug}`,
      lastModified: ultimaMudanca,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...imoveis.map((i) => ({
      url: `${base}/imovel/${i.id}`,
      lastModified: i.atualizadoEm,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: i.arquivos.map((f) => `${base}/api/vitrine/foto/${f.id}?grande=1`),
    })),
  ];
}
