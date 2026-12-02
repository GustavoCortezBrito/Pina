import type { Metadata } from "next";

export const NOME_DO_SITE = "Pina's Empreendimentos";
export const IMAGEM_PADRAO = { url: "/site/og.jpg", width: 1200, height: 630, alt: "Pina's Empreendimentos — imóveis para alugar em Barretos/SP" };

/**
 * Metadados de uma página do site, sempre completos. No Next, uma página que define `openGraph` ou `twitter`
 * substitui o objeto inteiro do layout (não mescla), então cada página precisa trazer todos os campos.
 */
export function metadadosDaPagina({
  titulo,
  descricao,
  caminho,
  imagens,
  absoluto = false,
  indexar = true,
}: {
  titulo: string;
  descricao: string;
  /** Caminho canônico, ex.: "/alugar/casas". */
  caminho: string;
  imagens?: Array<{ url: string; width?: number; height?: number; alt?: string }>;
  /** Usa o título como está, sem o "| Pina's Empreendimentos" do modelo. */
  absoluto?: boolean;
  /** `false` para páginas que não devem aparecer na busca (filtros combinados, listas vazias). */
  indexar?: boolean;
}): Metadata {
  const fotos = imagens && imagens.length > 0 ? imagens : [IMAGEM_PADRAO];
  const tituloCompleto = absoluto ? titulo : `${titulo} | ${NOME_DO_SITE}`;
  return {
    title: absoluto ? { absolute: titulo } : titulo,
    description: descricao,
    alternates: { canonical: caminho },
    ...(indexar ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: NOME_DO_SITE,
      url: caminho,
      title: tituloCompleto,
      description: descricao,
      images: fotos,
    },
    twitter: {
      card: "summary_large_image",
      title: tituloCompleto,
      description: descricao,
      images: fotos.map((f) => f.url),
    },
  };
}
