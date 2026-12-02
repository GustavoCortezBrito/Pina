/**
 * Dados estruturados (JSON-LD) e endereços absolutos do site público. Funções puras: quem monta a página
 * escolhe o que entra; aqui só ficam o formato do schema.org e o cuidado de nunca deixar texto do
 * cadastro quebrar o `<script>` (ver `jsonLdParaHtml`).
 */

/** Endereço público do site, sem barra no fim (ex.: https://pinasempreendimentos.com.br). */
export function siteUrl(): string {
  return (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/** Transforma um caminho do site ("/imovel/abc") em endereço completo. */
export function urlAbsoluta(caminho: string): string {
  if (/^https?:\/\//i.test(caminho)) return caminho;
  return `${siteUrl()}${caminho.startsWith("/") ? "" : "/"}${caminho}`;
}

// Os caracteres são montados por código (e não escritos no texto) para o arquivo ficar sem escapes ambíguos.
const SEPARADOR_DE_LINHA = String.fromCharCode(0x2028);
const SEPARADOR_DE_PARAGRAFO = String.fromCharCode(0x2029);
const BARRA = String.fromCharCode(92);

/**
 * Serializa o JSON-LD para dentro de um `<script>`. O título e a descrição dos imóveis são digitados por
 * quem cadastra: sem o escape, um "</script>" no texto fecharia a tag e abriria espaço para injeção de HTML.
 */
export function jsonLdParaHtml(dados: unknown): string {
  return JSON.stringify(dados)
    .replace(/</g, `${BARRA}u003c`)
    .split(SEPARADOR_DE_LINHA)
    .join(`${BARRA}u2028`)
    .split(SEPARADOR_DE_PARAGRAFO)
    .join(`${BARRA}u2029`);
}

/** "5517996461102" → "+5517996461102" (formato internacional, como o Google pede). */
export function telefoneInternacional(numero: string): string | null {
  const digitos = numero.replace(/\D/g, "");
  if (digitos.length < 12) return null;
  return `+${digitos}`;
}

export type DadosOrganizacao = {
  nome: string;
  razaoSocial?: string;
  descricao: string;
  cidade: string;
  uf: string;
  logo: string;
  imagem: string;
  whatsapp?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
};

/** A empresa (imobiliária) e o site, ligados entre si pelos @id. */
export function grafoDoSite(d: DadosOrganizacao) {
  const base = siteUrl();
  const whats = d.whatsapp ? telefoneInternacional(d.whatsapp) : null;
  const telefone = d.telefone ? telefoneInternacional(d.telefone.startsWith("+") ? d.telefone : `55${d.telefone}`) : null;
  const contatos = [
    ...(whats ? [{ "@type": "ContactPoint", telephone: whats, contactType: "customer service", availableLanguage: "pt-BR", areaServed: "BR" }] : []),
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateAgent",
        "@id": `${base}/#organizacao`,
        name: d.nome,
        ...(d.razaoSocial ? { legalName: d.razaoSocial } : {}),
        url: `${base}/`,
        description: d.descricao,
        logo: { "@type": "ImageObject", url: urlAbsoluta(d.logo), width: 512, height: 512 },
        image: urlAbsoluta(d.imagem),
        ...(whats || telefone ? { telephone: whats ?? telefone } : {}),
        ...(d.email ? { email: d.email } : {}),
        address: {
          "@type": "PostalAddress",
          ...(d.endereco ? { streetAddress: d.endereco } : {}),
          addressLocality: d.cidade,
          addressRegion: d.uf,
          addressCountry: "BR",
        },
        areaServed: { "@type": "City", name: d.cidade, containedInPlace: { "@type": "AdministrativeArea", name: d.uf } },
        ...(contatos.length > 0 ? { contactPoint: contatos } : {}),
        knowsLanguage: "pt-BR",
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#site`,
        url: `${base}/`,
        name: d.nome,
        description: d.descricao,
        inLanguage: "pt-BR",
        publisher: { "@id": `${base}/#organizacao` },
      },
    ],
  };
}

export type ItemTrilha = { nome: string; caminho: string };

/** Trilha de navegação (Início > Casas > Casa no Jardim...). */
export function trilhaJsonLd(itens: ItemTrilha[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: itens.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.nome,
      item: urlAbsoluta(item.caminho),
    })),
  };
}

export type ItemLista = { nome: string; caminho: string; imagem?: string };

/** Lista de imóveis de uma página (ajuda o Google a entender que a página é uma lista de anúncios). */
export function listaJsonLd(itens: ItemLista[], nome: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: nome,
    numberOfItems: itens.length,
    itemListElement: itens.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: urlAbsoluta(item.caminho),
      name: item.nome,
      ...(item.imagem ? { image: urlAbsoluta(item.imagem) } : {}),
    })),
  };
}

export type Pergunta = { pergunta: string; resposta: string };

export function perguntasJsonLd(perguntas: Pergunta[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: perguntas.map((p) => ({
      "@type": "Question",
      name: p.pergunta,
      acceptedAnswer: { "@type": "Answer", text: p.resposta },
    })),
  };
}

export type DadosAnuncio = {
  id: string;
  titulo: string;
  descricao: string | null;
  schema: "House" | "Apartment" | "Place";
  cidade: string;
  uf: string;
  bairro: string | null;
  quartos: number;
  banheiros: number;
  areaM2: number | null;
  aceitaPet: boolean;
  caracteristicas: string[];
  /** Em centavos. */
  valorAluguel: number | null;
  fotos: string[];
  publicadoEm: Date | null;
};

/**
 * Anúncio de locação. O endereço exato não entra (o site só mostra bairro e cidade, por segurança);
 * o preço vai como valor mensal, em reais.
 */
export function anuncioJsonLd(d: DadosAnuncio) {
  const base = siteUrl();
  const url = `${base}/imovel/${d.id}`;
  const residencia = d.schema !== "Place";
  const imagens = d.fotos.map(urlAbsoluta);

  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "@id": `${url}#anuncio`,
    url,
    name: d.titulo,
    ...(d.descricao ? { description: d.descricao } : {}),
    inLanguage: "pt-BR",
    ...(d.publicadoEm ? { datePosted: d.publicadoEm.toISOString() } : {}),
    ...(imagens.length > 0 ? { image: imagens } : {}),
    isPartOf: { "@id": `${base}/#site` },
    provider: { "@id": `${base}/#organizacao` },
    mainEntity: {
      "@type": d.schema,
      name: d.titulo,
      address: {
        "@type": "PostalAddress",
        ...(d.bairro ? { addressNeighborhood: d.bairro } : {}),
        addressLocality: d.cidade,
        addressRegion: d.uf,
        addressCountry: "BR",
      },
      ...(residencia
        ? { numberOfBedrooms: d.quartos, numberOfBathroomsTotal: d.banheiros, petsAllowed: d.aceitaPet }
        : {}),
      ...(d.areaM2 != null ? { floorSize: { "@type": "QuantitativeValue", value: d.areaM2, unitCode: "MTK" } } : {}),
      ...(d.caracteristicas.length > 0
        ? { amenityFeature: d.caracteristicas.map((nome) => ({ "@type": "LocationFeatureSpecification", name: nome, value: true })) }
        : {}),
      ...(imagens.length > 0 ? { photo: imagens.map((u) => ({ "@type": "ImageObject", url: u })) } : {}),
    },
    ...(d.valorAluguel != null
      ? {
          offers: {
            "@type": "Offer",
            url,
            price: Number((d.valorAluguel / 100).toFixed(2)),
            priceCurrency: "BRL",
            availability: "https://schema.org/InStock",
            businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: Number((d.valorAluguel / 100).toFixed(2)),
              priceCurrency: "BRL",
              unitCode: "MON",
              unitText: "mês",
            },
            seller: { "@id": `${base}/#organizacao` },
          },
        }
      : {}),
  };
}
