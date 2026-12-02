import type { Metadata } from "next";
import { Carregando } from "@/features/vitrine/components/carregando";
import { ComoFunciona } from "@/features/vitrine/components/como-funciona";
import { Contato, type LinhaDeContato } from "@/features/vitrine/components/contato";
import { ExplorarTipos } from "@/features/vitrine/components/explorar-tipos";
import { Faq } from "@/features/vitrine/components/faq";
import { Filtros, type AbaTipo } from "@/features/vitrine/components/filtros";
import { Hero } from "@/features/vitrine/components/hero";
import { JsonLd } from "@/features/vitrine/components/json-ld";
import { ListaImoveis } from "@/features/vitrine/components/lista-imoveis";
import { Pilula } from "@/features/vitrine/components/pilula";
import { RolagemSuave } from "@/features/vitrine/components/rolagem-suave";
import { Sobre } from "@/features/vitrine/components/sobre";
import { Revelar } from "@/features/vitrine/components/animacao";
import { HERO } from "@/features/vitrine/media";
import { metadadosDaPagina, NOME_DO_SITE } from "@/features/vitrine/metadata";
import { perguntasDoSite } from "@/features/vitrine/perguntas";
import {
  VITRINE_POR_PAGINA,
  bairrosDaVitrine,
  capasPorTipo,
  listarVitrine,
  resumoVitrine,
} from "@/features/vitrine/queries";
import { separarCidade } from "@/features/vitrine/tipos";
import { formatarWhatsapp, linkWhatsapp } from "@/features/vitrine/whatsapp";
import { TipoImovel } from "@/generated/prisma/enums";
import { TIPO_IMOVEL } from "@/lib/labels";
import { paginaValida } from "@/lib/paginacao";
import { listaJsonLd, perguntasJsonLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

// O site muda quando um imóvel é publicado, alugado ou tem as fotos trocadas.
export const dynamic = "force-dynamic";

const FILTROS = ["tipo", "quartos", "preco", "bairro"] as const;
const TITULO = "Imóveis para alugar em Barretos/SP";
const DESCRICAO =
  "Casas, apartamentos, kitnets e salas comerciais para alugar em Barretos/SP. Fotos reais, valor do aluguel à vista e atendimento direto pelo WhatsApp.";

type Parametros = Record<string, string | string[] | undefined>;
const ler = (params: Parametros, nome: string) => (typeof params[nome] === "string" ? params[nome] : undefined);

export async function generateMetadata(props: PageProps<"/">): Promise<Metadata> {
  const params = await props.searchParams;
  const filtrado = FILTROS.some((f) => Boolean(ler(params, f)));
  const pagina = paginaValida(ler(params, "page"));
  const { total } = await resumoVitrine();
  const totalDePaginas = Math.max(1, Math.ceil(total / VITRINE_POR_PAGINA));
  // Combinações de filtro e páginas que não existem não entram na busca (cada tipo tem a sua página);
  // a paginação simples entra, cada página com o seu endereço.
  return metadadosDaPagina({
    titulo: `${TITULO} | ${NOME_DO_SITE}`,
    descricao: DESCRICAO,
    caminho: pagina > 1 && pagina <= totalDePaginas && !filtrado ? `/?page=${pagina}` : "/",
    absoluto: true,
    indexar: !filtrado && pagina <= totalDePaginas,
  });
}

export default async function SitePage(props: PageProps<"/">) {
  const params = await props.searchParams;
  const tipo = Object.values(TipoImovel).includes(ler(params, "tipo") as TipoImovel)
    ? (ler(params, "tipo") as TipoImovel)
    : undefined;

  const [{ itens, total, page, pageCount }, bairros, resumo, capas, { site, locador }] =
    await Promise.all([
      listarVitrine({
        tipo,
        quartos: Number(ler(params, "quartos")) || undefined,
        precoMax: Number(ler(params, "preco")) || undefined,
        bairro: ler(params, "bairro"),
        page: Number(ler(params, "page") ?? 1),
      }),
      bairrosDaVitrine(),
      resumoVitrine(),
      capasPorTipo(),
      getSettings(),
    ]);

  const whats = linkWhatsapp(site.whatsapp);
  const textoCidade = locador.cidade || "Barretos/SP";
  const { cidade } = separarCidade(textoCidade);
  const comFiltro = FILTROS.some((f) => Boolean(ler(params, f)));
  const perguntas = perguntasDoSite(textoCidade);

  // Endereço da lista com os filtros atuais, trocando só o que muda (tipo ou página).
  const montarHref = (troca: { tipo?: TipoImovel | null; page?: number }) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (typeof v === "string" && k !== "page" && !(k === "tipo" && "tipo" in troca)) q.set(k, v);
    if (troca.tipo) q.set("tipo", troca.tipo);
    if (troca.page && troca.page > 1) q.set("page", String(troca.page));
    const s = q.toString();
    return `/${s ? `?${s}` : ""}`;
  };

  const tiposComImovel = (Object.keys(TIPO_IMOVEL) as TipoImovel[]).filter((t) => (resumo.porTipo[t] ?? 0) > 0);
  const abas: AbaTipo[] = [undefined, ...tiposComImovel].map((t) => ({
    chave: t ?? "todos",
    rotulo: t ? TIPO_IMOVEL[t] : "Todos",
    total: t ? (resumo.porTipo[t] ?? 0) : resumo.total,
    href: montarHref({ tipo: t ?? null }),
    ativo: tipo === t,
  }));

  const fotoDoSobre = [...itens].reverse().find((i) => i.arquivos[0])?.arquivos[0]?.id ?? null;
  const contato: LinhaDeContato[] = [
    ...(site.whatsapp ? [{ rotulo: "WhatsApp", valor: formatarWhatsapp(site.whatsapp), href: whats ?? undefined }] : []),
    { rotulo: "Cidade", valor: textoCidade },
  ];

  const secoes = [
    { id: "imoveis", rotulo: "Imóveis" },
    { id: "sobre", rotulo: "Sobre" },
    { id: "como-funciona", rotulo: "Como funciona" },
    { id: "perguntas", rotulo: "Perguntas" },
    { id: "contato", rotulo: "Contato" },
  ];

  return (
    <>
      <Carregando nome={NOME_DO_SITE} />
      <RolagemSuave />
      <Pilula secoes={secoes} nome="Pina's" />

      {itens.length > 0 && (
        <JsonLd
          dados={listaJsonLd(
            itens.map((i) => ({
              nome: i.titulo,
              caminho: `/imovel/${i.id}`,
              imagem: i.arquivos[0] ? `/api/vitrine/foto/${i.arquivos[0].id}?grande=1` : undefined,
            })),
            "Imóveis para alugar em Barretos/SP",
          )}
        />
      )}
      <JsonLd dados={perguntasJsonLd(perguntas)} />

      <main id="conteudo">
        <Hero
          total={resumo.total}
          cidade={textoCidade}
          chamada={site.chamada}
          whats={whats}
          poster={HERO.poster}
          video={HERO.video}
        />

        <section id="imoveis" aria-labelledby="titulo-imoveis" className="bg-ink-950 pt-14 pb-16 lg:pt-16 lg:pb-20">
          <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-14">
            <Revelar className="mb-10 max-w-3xl">
              <h2 id="titulo-imoveis" className="text-4xl font-semibold text-white lg:text-5xl">
                {comFiltro ? "Resultado da busca" : "Imóveis disponíveis"}
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-sand-300">
                Casas, apartamentos e salas comerciais para alugar em {cidade}, com fotos reais e o valor do aluguel à
                vista. Filtre por tipo, quartos, valor ou bairro.
              </p>
            </Revelar>

            <div className="mb-12">
              <Filtros abas={abas} bairros={bairros} comFiltro={comFiltro} />
            </div>

            <ListaImoveis
              itens={itens}
              total={total}
              page={page}
              pageCount={pageCount}
              comFiltro={comFiltro}
              whatsappNumero={site.whatsapp}
              hrefPagina={(n) => `${montarHref({ page: n })}#imoveis`}
              hrefTodos="/"
            />
          </div>
        </section>

        {!comFiltro && <ExplorarTipos capas={capas} />}

        <Sobre cidade={cidade} foto={fotoDoSobre} whats={whats} />
        <ComoFunciona />
        <Faq perguntas={perguntas} />
        <Contato whats={whats} linhas={contato} />
      </main>
    </>
  );
}
