import { ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Revelar } from "@/features/vitrine/components/animacao";
import { Contato, type LinhaDeContato } from "@/features/vitrine/components/contato";
import { Filtros } from "@/features/vitrine/components/filtros";
import { JsonLd } from "@/features/vitrine/components/json-ld";
import { ListaImoveis } from "@/features/vitrine/components/lista-imoveis";
import { RolagemSuave } from "@/features/vitrine/components/rolagem-suave";
import { metadadosDaPagina } from "@/features/vitrine/metadata";
import { VITRINE_POR_PAGINA, bairrosDaVitrine, listarVitrine, resumoVitrine } from "@/features/vitrine/queries";
import { infoPorSlug, separarCidade, TIPOS_PUBLICOS } from "@/features/vitrine/tipos";
import { formatarWhatsapp, linkWhatsapp } from "@/features/vitrine/whatsapp";
import { paginaValida } from "@/lib/paginacao";
import { listaJsonLd, trilhaJsonLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

// A lista muda quando um imóvel é publicado, alugado ou tem as fotos trocadas.
export const dynamic = "force-dynamic";

const FILTROS = ["quartos", "preco", "bairro"] as const;
type Parametros = Record<string, string | string[] | undefined>;
const ler = (params: Parametros, nome: string) => (typeof params[nome] === "string" ? params[nome] : undefined);

export async function generateMetadata(props: PageProps<"/alugar/[tipo]">): Promise<Metadata> {
  const { tipo: slug } = await props.params;
  const info = infoPorSlug(slug);
  if (!info) return { title: "Página não encontrada", robots: { index: false, follow: false } };

  const [params, resumo, { locador }] = await Promise.all([props.searchParams, resumoVitrine(), getSettings()]);
  const total = resumo.porTipo[info.tipo] ?? 0;
  const filtrado = FILTROS.some((f) => Boolean(ler(params, f)));
  const pagina = paginaValida(ler(params, "page"));
  const totalDePaginas = Math.max(1, Math.ceil(total / VITRINE_POR_PAGINA));
  const cidade = locador.cidade || "Barretos/SP";

  return metadadosDaPagina({
    titulo: `${info.plural} para alugar em ${cidade}`,
    descricao: `Veja ${info.plural.toLowerCase()} para alugar em ${cidade}: ${info.atrativo}, fotos reais e valor do aluguel à vista. Fale com a Pina's Empreendimentos pelo WhatsApp.`,
    caminho:
      pagina > 1 && pagina <= totalDePaginas && !filtrado ? `/alugar/${info.slug}?page=${pagina}` : `/alugar/${info.slug}`,
    // Lista vazia, filtros combinados e páginas que não existem ficam fora da busca (conteúdo fino ou duplicado).
    indexar: total > 0 && !filtrado && pagina <= totalDePaginas,
  });
}

export default async function TipoPage(props: PageProps<"/alugar/[tipo]">) {
  const { tipo: slug } = await props.params;
  const info = infoPorSlug(slug);
  if (!info) notFound();

  const params = await props.searchParams;
  const [{ itens, total, page, pageCount }, bairros, resumo, { site, locador }] = await Promise.all([
    listarVitrine({
      tipo: info.tipo,
      quartos: Number(ler(params, "quartos")) || undefined,
      precoMax: Number(ler(params, "preco")) || undefined,
      bairro: ler(params, "bairro"),
      page: Number(ler(params, "page") ?? 1),
    }),
    bairrosDaVitrine(info.tipo),
    resumoVitrine(),
    getSettings(),
  ]);

  const textoCidade = locador.cidade || "Barretos/SP";
  const { cidade } = separarCidade(textoCidade);
  const whats = linkWhatsapp(site.whatsapp);
  const comFiltro = FILTROS.some((f) => Boolean(ler(params, f)));
  const totalDoTipo = resumo.porTipo[info.tipo] ?? 0;
  const base = `/alugar/${info.slug}`;
  const outros = TIPOS_PUBLICOS.filter((t) => t.tipo !== info.tipo && (resumo.porTipo[t.tipo] ?? 0) > 0);

  const hrefPagina = (n: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (typeof v === "string" && k !== "page") q.set(k, v);
    if (n > 1) q.set("page", String(n));
    const s = q.toString();
    return `${base}${s ? `?${s}` : ""}#imoveis`;
  };

  const contato: LinhaDeContato[] = [
    ...(site.whatsapp ? [{ rotulo: "WhatsApp", valor: formatarWhatsapp(site.whatsapp), href: whats ?? undefined }] : []),
    { rotulo: "Cidade", valor: textoCidade },
  ];

  return (
    <>
      <RolagemSuave />
      <JsonLd
        dados={trilhaJsonLd([
          { nome: "Início", caminho: "/" },
          { nome: `${info.plural} para alugar`, caminho: base },
        ])}
      />
      {itens.length > 0 && (
        <JsonLd
          dados={listaJsonLd(
            itens.map((i) => ({
              nome: i.titulo,
              caminho: `/imovel/${i.id}`,
              imagem: i.arquivos[0] ? `/api/vitrine/foto/${i.arquivos[0].id}?grande=1` : undefined,
            })),
            `${info.plural} para alugar em ${textoCidade}`,
          )}
        />
      )}

      <main id="conteudo">
        <section className="relative overflow-hidden border-b border-white/10 bg-black pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div aria-hidden className="absolute -top-40 -right-40 size-[34rem] rounded-full bg-primary/10 blur-3xl" />
          <div className="relative mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-14">
            <nav aria-label="Trilha" className="label-mono flex items-center gap-2">
              <Link href="/" className="transition-colors hover:!text-white">
                Início
              </Link>
              <ChevronRightIcon className="size-3.5" aria-hidden />
              <span className="!text-white" aria-current="page">
                {info.plural}
              </span>
            </nav>

            <Revelar y={24} aoCarregar>
              <h1 className="mt-8 max-w-5xl text-6xl font-semibold leading-[0.92] text-white sm:text-8xl lg:text-9xl">
                {info.plural} para alugar em <span className="text-primary">{cidade}</span>
              </h1>
              <p className="body-mono mt-8 max-w-2xl text-sand-200">{info.introducao(textoCidade)}</p>
              <p className="label-mono mt-8 inline-flex items-center gap-3 !text-white/85">
                <span className="relative flex size-2.5" aria-hidden>
                  <span className="absolute inline-flex size-full animate-pulse-dot rounded-full bg-emerald-400 text-emerald-400" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" />
                </span>
                {totalDoTipo > 0
                  ? `${totalDoTipo} ${totalDoTipo === 1 ? "disponível agora" : "disponíveis agora"}`
                  : "Novas vagas em breve"}
              </p>
            </Revelar>
          </div>
        </section>

        <section id="imoveis" aria-label={`${info.plural} disponíveis`} className="bg-ink-950 py-20 lg:py-28">
          <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-14">
            <div className="mb-14">
              <Filtros abas={[]} bairros={bairros} comFiltro={comFiltro} />
            </div>
            <ListaImoveis
              itens={itens}
              total={total}
              page={page}
              pageCount={pageCount}
              comFiltro={comFiltro}
              whatsappNumero={site.whatsapp}
              hrefPagina={hrefPagina}
              hrefTodos={base}
            />
          </div>
        </section>

        {outros.length > 0 && (
          <section aria-labelledby="titulo-outros-tipos" className="border-t border-white/10 bg-black py-20 lg:py-24">
            <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-14">
              <h2 id="titulo-outros-tipos" className="text-4xl font-semibold text-white lg:text-5xl">
                Veja também
              </h2>
              <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                {outros.map((t) => (
                  <li key={t.slug}>
                    <Link
                      href={`/alugar/${t.slug}`}
                      className="font-display text-3xl font-semibold  text-white underline decoration-white/25 decoration-1 underline-offset-8 transition-colors hover:text-primary hover:decoration-primary sm:text-4xl"
                    >
                      {t.plural}
                      <span className="label-mono ml-3 tabular-nums">{resumo.porTipo[t.tipo]}</span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/#imoveis"
                    className="font-display text-3xl font-semibold  text-white underline decoration-white/25 decoration-1 underline-offset-8 transition-colors hover:text-primary hover:decoration-primary sm:text-4xl"
                  >
                    Todos os imóveis
                  </Link>
                </li>
              </ul>
            </div>
          </section>
        )}

        <Contato whats={whats} linhas={contato} />
      </main>
    </>
  );
}
