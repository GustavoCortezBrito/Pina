import { beforeAll, describe, expect, it } from "vitest";
import { fatosDoImovel, formatPreco, resumir } from "@/features/vitrine/formatar";
import { hrefDoTipo, infoPorSlug, infoPorTipo, separarCidade, TIPOS_PUBLICOS } from "@/features/vitrine/tipos";
import {
  anuncioJsonLd,
  grafoDoSite,
  jsonLdParaHtml,
  listaJsonLd,
  perguntasJsonLd,
  telefoneInternacional,
  trilhaJsonLd,
  urlAbsoluta,
} from "@/lib/seo";

const BARRA = String.fromCharCode(92);
// O dado estruturado é um JSON solto: nos testes lemos só os campos que interessam.
type Dados = { [campo: string]: any }; // eslint-disable-line @typescript-eslint/no-explicit-any

beforeAll(() => {
  process.env.BETTER_AUTH_URL = "https://exemplo.com.br/";
});

describe("jsonLdParaHtml", () => {
  it("não deixa um </script> digitado no cadastro fechar a tag", () => {
    const html = jsonLdParaHtml({ nome: 'Casa </script><script>alert(1)</script>' });
    expect(html).not.toContain("<");
    expect(html).toContain(`${BARRA}u003c/script`);
  });

  it("escapa os separadores de linha e de parágrafo do Unicode", () => {
    const ls = String.fromCharCode(0x2028);
    const ps = String.fromCharCode(0x2029);
    const html = jsonLdParaHtml({ texto: `a${ls}b${ps}c` });
    expect(html).not.toContain(ls);
    expect(html).not.toContain(ps);
    expect(html).toContain(`${BARRA}u2028`);
    expect(html).toContain(`${BARRA}u2029`);
  });

  it("continua sendo JSON válido e devolve o mesmo conteúdo", () => {
    const dados = { a: "x < y", b: [1, 2, { c: "</div>" }] };
    expect(JSON.parse(jsonLdParaHtml(dados))).toEqual(dados);
  });
});

describe("endereços do site", () => {
  it("monta o endereço completo a partir de um caminho e ignora a barra final do domínio", () => {
    expect(urlAbsoluta("/imovel/abc")).toBe("https://exemplo.com.br/imovel/abc");
    expect(urlAbsoluta("imovel/abc")).toBe("https://exemplo.com.br/imovel/abc");
    expect(urlAbsoluta("https://outro.com/x")).toBe("https://outro.com/x");
  });

  it("converte o WhatsApp para o formato internacional", () => {
    expect(telefoneInternacional("5517996461102")).toBe("+5517996461102");
    expect(telefoneInternacional("(17) 9 9646-1102")).toBeNull(); // sem o 55 não dá para garantir o país
    expect(telefoneInternacional("")).toBeNull();
  });
});

describe("dados estruturados da página", () => {
  it("o grafo do site liga a empresa e o site pelos @id e usa o WhatsApp como telefone", () => {
    const grafo = grafoDoSite({
      nome: "Pina's Empreendimentos",
      descricao: "Imóveis para alugar",
      cidade: "Barretos",
      uf: "SP",
      logo: "/site/logo-512.png",
      imagem: "/site/og.jpg",
      whatsapp: "5517996461102",
    });
    const [empresa, site] = grafo["@graph"] as Array<Dados>;
    expect(empresa["@type"]).toBe("RealEstateAgent");
    expect(empresa["@id"]).toBe("https://exemplo.com.br/#organizacao");
    expect(empresa.telephone).toBe("+5517996461102");
    expect(empresa.logo.url).toBe("https://exemplo.com.br/site/logo-512.png");
    expect(empresa.address).toMatchObject({ addressLocality: "Barretos", addressRegion: "SP", addressCountry: "BR" });
    expect(empresa.address.streetAddress).toBeUndefined(); // endereço do cadastro não é publicado
    expect(site.publisher).toEqual({ "@id": empresa["@id"] });
  });

  it("a trilha numera as posições e usa endereços completos", () => {
    const trilha = trilhaJsonLd([
      { nome: "Início", caminho: "/" },
      { nome: "Casas", caminho: "/alugar/casas" },
    ]);
    expect(trilha.itemListElement.map((i) => i.position)).toEqual([1, 2]);
    expect(trilha.itemListElement[1].item).toBe("https://exemplo.com.br/alugar/casas");
  });

  it("a lista de imóveis traz a imagem só quando existe", () => {
    const lista = listaJsonLd(
      [
        { nome: "A", caminho: "/imovel/a", imagem: "/api/vitrine/foto/1" },
        { nome: "B", caminho: "/imovel/b" },
      ],
      "Imóveis",
    );
    expect(lista.numberOfItems).toBe(2);
    expect(lista.itemListElement[0].image).toBe("https://exemplo.com.br/api/vitrine/foto/1");
    expect(lista.itemListElement[1]).not.toHaveProperty("image");
  });

  it("o FAQ vira perguntas e respostas do schema.org", () => {
    const faq = perguntasJsonLd([{ pergunta: "P?", resposta: "R." }]);
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity[0].acceptedAnswer.text).toBe("R.");
  });

  const base = {
    id: "abc",
    titulo: "Casa no Centro",
    descricao: "Casa ampla",
    schema: "House" as const,
    cidade: "Barretos",
    uf: "SP",
    bairro: "Centro",
    quartos: 3,
    banheiros: 2,
    areaM2: 120,
    aceitaPet: true,
    caracteristicas: ["Piscina"],
    valorAluguel: 320_050,
    fotos: ["/api/vitrine/foto/1"],
    publicadoEm: new Date("2026-11-01T12:00:00Z"),
  };

  it("o anúncio converte o aluguel de centavos para reais, como valor mensal, e não publica o endereço exato", () => {
    const a = anuncioJsonLd(base) as Dados;
    expect(a["@type"]).toBe("RealEstateListing");
    expect(a.offers.price).toBe(3200.5);
    expect(a.offers.priceCurrency).toBe("BRL");
    expect(a.offers.priceSpecification).toMatchObject({ unitCode: "MON", price: 3200.5 });
    expect(a.offers.businessFunction).toContain("LeaseOut");
    expect(a.mainEntity["@type"]).toBe("House");
    expect(a.mainEntity.numberOfBedrooms).toBe(3);
    expect(a.mainEntity.floorSize).toEqual({ "@type": "QuantitativeValue", value: 120, unitCode: "MTK" });
    expect(a.mainEntity.address.streetAddress).toBeUndefined();
    expect(a.datePosted).toBe("2026-11-01T12:00:00.000Z");
    expect(a.url).toBe("https://exemplo.com.br/imovel/abc");
  });

  it("sem valor de aluguel não inventa oferta; sala comercial não leva quartos", () => {
    const a = anuncioJsonLd({ ...base, valorAluguel: null, schema: "Place", quartos: 0 }) as Dados;
    expect(a).not.toHaveProperty("offers");
    expect(a.mainEntity["@type"]).toBe("Place");
    expect(a.mainEntity).not.toHaveProperty("numberOfBedrooms");
  });
});

describe("tipos de imóvel com página própria", () => {
  it("cada tipo tem um endereço único e o caminho de volta", () => {
    const slugs = TIPOS_PUBLICOS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const t of TIPOS_PUBLICOS) {
      expect(infoPorSlug(t.slug)?.tipo).toBe(t.tipo);
      expect(infoPorTipo(t.tipo)?.slug).toBe(t.slug);
      expect(hrefDoTipo(t.tipo)).toBe(`/alugar/${t.slug}`);
    }
  });

  it("'Outro' não tem página e cai na lista geral; slug desconhecido não existe", () => {
    expect(infoPorTipo("OUTRO")).toBeUndefined();
    expect(hrefDoTipo("OUTRO")).toBe("/#imoveis");
    expect(infoPorSlug("nao-existe")).toBeUndefined();
  });

  it("o texto de apresentação cita a cidade", () => {
    for (const t of TIPOS_PUBLICOS) expect(t.introducao("Barretos/SP")).toContain("Barretos/SP");
  });

  it("separa cidade e estado", () => {
    expect(separarCidade("Barretos/SP")).toEqual({ cidade: "Barretos", uf: "SP" });
    expect(separarCidade("Franca / sp")).toEqual({ cidade: "Franca", uf: "SP" });
    expect(separarCidade("")).toEqual({ cidade: "Barretos", uf: "SP" });
  });
});

describe("textos do cartão do imóvel", () => {
  it("mostra só o que o imóvel tem", () => {
    expect(fatosDoImovel({ quartos: 3, banheiros: 1, vagas: 2, areaM2: 175 })).toEqual(["3 quartos", "1 banheiro", "2 vagas", "175 m²"]);
    expect(fatosDoImovel({ quartos: 0, banheiros: 1, vagas: 0, areaM2: null })).toEqual(["1 banheiro"]);
    expect(fatosDoImovel({ quartos: 1, banheiros: 0, vagas: 1, areaM2: 40 })).toEqual(["1 quarto", "1 vaga", "40 m²"]);
  });

  it("o preço grande não mostra ,00", () => {
    expect(formatPreco(320_000).replace(/\s/g, " ")).toBe("R$ 3.200");
    expect(formatPreco(320_050).replace(/\s/g, " ")).toBe("R$ 3.200,50");
  });

  it("resume o texto numa palavra inteira", () => {
    expect(resumir("curto")).toBe("curto");
    expect(resumir(null)).toBe("");
    const longo = "palavra ".repeat(40);
    const r = resumir(longo, 50);
    expect(r.length).toBeLessThanOrEqual(51);
    expect(r.endsWith("…")).toBe(true);
    expect(r).not.toMatch(/palav…$/);
  });
});
