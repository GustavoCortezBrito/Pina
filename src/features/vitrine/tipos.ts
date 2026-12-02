import type { TipoImovel } from "@/generated/prisma/enums";

/**
 * Tipos de imóvel que têm página própria no site (`/alugar/<slug>`), com os textos de SEO de cada um.
 * "Outro" não tem página: só aparece na lista geral.
 */
export type InfoTipo = {
  tipo: TipoImovel;
  slug: string;
  singular: string;
  plural: string;
  /** Tipo do schema.org usado no dado estruturado do anúncio. */
  schema: "House" | "Apartment" | "Place";
  /** Frase de apresentação da página do tipo (fica visível, acima da lista). */
  introducao: (cidade: string) => string;
  /** Texto de apoio para a descrição (meta description). */
  atrativo: string;
};

export const TIPOS_PUBLICOS: InfoTipo[] = [
  {
    tipo: "CASA",
    slug: "casas",
    singular: "Casa",
    plural: "Casas",
    schema: "House",
    atrativo: "quartos, vagas e quintal",
    introducao: (cidade) =>
      `Casas para quem quer espaço e privacidade. Estas são as casas disponíveis agora em ${cidade}, com fotos reais, valor do aluguel e as características de cada uma. Escolha a sua e chame a gente no WhatsApp para agendar a visita.`,
  },
  {
    tipo: "APARTAMENTO",
    slug: "apartamentos",
    singular: "Apartamento",
    plural: "Apartamentos",
    schema: "Apartment",
    atrativo: "quartos, vagas e condomínio",
    introducao: (cidade) =>
      `Apartamentos para morar com praticidade. Veja os apartamentos disponíveis agora em ${cidade}, com fotos reais, valor do aluguel e do condomínio. Gostou de algum? Chame a gente no WhatsApp e agende a visita.`,
  },
  {
    tipo: "KITNET",
    slug: "kitnets",
    singular: "Kitnet",
    plural: "Kitnets",
    schema: "Apartment",
    atrativo: "opções compactas e econômicas",
    introducao: (cidade) =>
      `Kitnets são uma opção compacta e econômica para morar sozinho ou em casal. Veja as kitnets disponíveis agora em ${cidade}, com fotos reais e o valor do aluguel à vista.`,
  },
  {
    tipo: "SALA_COMERCIAL",
    slug: "salas-comerciais",
    singular: "Sala comercial",
    plural: "Salas comerciais",
    schema: "Place",
    atrativo: "espaços para consultório, escritório e comércio",
    introducao: (cidade) =>
      `Salas comerciais para consultórios, escritórios e pequenos negócios. Estas são as salas disponíveis agora em ${cidade}, com fotos reais e o valor do aluguel. Fale com a gente pelo WhatsApp para conhecer o espaço.`,
  },
  {
    tipo: "GALPAO",
    slug: "galpoes",
    singular: "Galpão",
    plural: "Galpões",
    schema: "Place",
    atrativo: "espaço amplo para estoque e operação",
    introducao: (cidade) =>
      `Galpões para estoque, oficinas e operações que precisam de espaço. Veja os galpões disponíveis agora em ${cidade}, com fotos reais e o valor do aluguel.`,
  },
  {
    tipo: "TERRENO",
    slug: "terrenos",
    singular: "Terreno",
    plural: "Terrenos",
    schema: "Place",
    atrativo: "terrenos para uso comercial ou depósito",
    introducao: (cidade) =>
      `Terrenos para locação em ${cidade}. Veja os terrenos disponíveis agora, com fotos reais e o valor do aluguel, e fale com a gente pelo WhatsApp.`,
  },
];

const POR_SLUG = new Map(TIPOS_PUBLICOS.map((t) => [t.slug, t]));
const POR_TIPO = new Map(TIPOS_PUBLICOS.map((t) => [t.tipo, t]));

export function infoPorSlug(slug: string): InfoTipo | undefined {
  return POR_SLUG.get(slug);
}

export function infoPorTipo(tipo: TipoImovel): InfoTipo | undefined {
  return POR_TIPO.get(tipo);
}

/** Endereço da página do tipo (ou da lista geral, se o tipo não tiver página). */
export function hrefDoTipo(tipo: TipoImovel): string {
  const info = infoPorTipo(tipo);
  return info ? `/alugar/${info.slug}` : "/#imoveis";
}

/** "Barretos/SP" → { cidade: "Barretos", uf: "SP" } */
export function separarCidade(texto: string): { cidade: string; uf: string } {
  const [cidade, uf] = texto.split("/").map((p) => p.trim());
  return { cidade: cidade || "Barretos", uf: (uf || "SP").toUpperCase() };
}
