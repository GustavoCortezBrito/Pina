import { CheckIcon, ChevronRightIcon, PawPrintIcon, ShieldCheckIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Revelar } from "@/features/vitrine/components/animacao";
import { BarraContatoMobile } from "@/features/vitrine/components/barra-contato-mobile";
import { CompartilharBotao } from "@/features/vitrine/components/compartilhar";
import { GaleriaVitrine } from "@/features/vitrine/components/galeria";
import { JsonLd } from "@/features/vitrine/components/json-ld";
import { VitrineCard } from "@/features/vitrine/components/vitrine-card";
import { WhatsappIcon } from "@/features/vitrine/components/whatsapp-icon";
import { formatPreco, localDoImovel, resumir } from "@/features/vitrine/formatar";
import { metadadosDaPagina } from "@/features/vitrine/metadata";
import { obterImovelVitrine, outrosImoveis } from "@/features/vitrine/queries";
import { hrefDoTipo, infoPorTipo } from "@/features/vitrine/tipos";
import { formatarWhatsapp, linkWhatsapp } from "@/features/vitrine/whatsapp";
import { TIPO_IMOVEL } from "@/lib/labels";
import { formatBRL } from "@/lib/money";
import { anuncioJsonLd, trilhaJsonLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/imovel/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const imovel = await obterImovelVitrine(id);
  if (!imovel) return { title: "Imóvel não encontrado", robots: { index: false, follow: true } };

  const foto = imovel.arquivos[0]?.id;
  const local = imovel.bairro ?? imovel.cidade;
  const preco = imovel.valorAluguel != null ? ` por ${formatPreco(imovel.valorAluguel)}/mês` : "";
  const descricao =
    resumir(imovel.descricao, 150) ||
    `${TIPO_IMOVEL[imovel.tipo]} para alugar em ${local}, ${imovel.cidade}/${imovel.uf}${preco}. Veja as fotos e fale com a Pina's Empreendimentos pelo WhatsApp.`;

  return metadadosDaPagina({
    titulo: imovel.titulo.toLowerCase().includes(local.toLowerCase()) ? imovel.titulo : `${imovel.titulo} — ${local}`,
    descricao,
    caminho: `/imovel/${id}`,
    imagens: foto
      ? [{ url: `/api/vitrine/foto/${foto}?grande=1`, alt: `${imovel.titulo} — ${local}` }]
      : undefined,
  });
}

export default async function ImovelPage(props: PageProps<"/imovel/[id]">) {
  const { id } = await props.params;
  const [imovel, { site }] = await Promise.all([obterImovelVitrine(id), getSettings()]);
  if (!imovel) notFound();
  const outros = await outrosImoveis(imovel.id, imovel.tipo);

  const info = infoPorTipo(imovel.tipo);
  const whats = linkWhatsapp(site.whatsapp, { titulo: imovel.titulo, codigo: imovel.codigo });
  const condominio = imovel.valorCondominio != null && imovel.valorCondominio > 0 ? imovel.valorCondominio : null;
  const fatos = [
    { rotulo: imovel.quartos === 1 ? "Quarto" : "Quartos", valor: imovel.quartos },
    { rotulo: imovel.banheiros === 1 ? "Banheiro" : "Banheiros", valor: imovel.banheiros },
    { rotulo: imovel.vagas === 1 ? "Vaga" : "Vagas", valor: imovel.vagas },
    ...(imovel.areaM2 != null ? [{ rotulo: "Área (m²)", valor: imovel.areaM2 }] : []),
  ].filter((f) => f.valor > 0 || f.rotulo.startsWith("Área"));
  const local = [imovel.bairro, `${imovel.cidade}/${imovel.uf}`].filter(Boolean).join(" · ");

  const trilha = [
    { nome: "Início", caminho: "/" },
    ...(info ? [{ nome: `${info.plural} para alugar`, caminho: hrefDoTipo(imovel.tipo) }] : []),
    { nome: imovel.titulo, caminho: `/imovel/${imovel.id}` },
  ];

  return (
    <main id="conteudo" className="mx-auto w-full max-w-[1600px] px-5 pt-8 pb-32 sm:px-8 lg:px-14 lg:pb-16">
      <JsonLd dados={trilhaJsonLd(trilha)} />
      <JsonLd
        dados={anuncioJsonLd({
          id: imovel.id,
          titulo: imovel.titulo,
          descricao: imovel.descricao,
          schema: info?.schema ?? "Place",
          cidade: imovel.cidade,
          uf: imovel.uf,
          bairro: imovel.bairro,
          quartos: imovel.quartos,
          banheiros: imovel.banheiros,
          areaM2: imovel.areaM2,
          aceitaPet: imovel.aceitaPet,
          caracteristicas: imovel.caracteristicas,
          valorAluguel: imovel.valorAluguel,
          fotos: imovel.arquivos.slice(0, 8).map((f) => `/api/vitrine/foto/${f.id}?grande=1`),
          publicadoEm: imovel.publicadoEm,
        })}
      />

      {/* Trilha */}
      <nav aria-label="Trilha" className="label-mono flex flex-wrap items-center gap-2">
        <Link href="/" className="transition-colors hover:!text-white">
          Início
        </Link>
        <ChevronRightIcon className="size-3.5" aria-hidden />
        <Link href={hrefDoTipo(imovel.tipo)} className="transition-colors hover:!text-white">
          {info ? info.plural : TIPO_IMOVEL[imovel.tipo]}
        </Link>
        <ChevronRightIcon className="size-3.5" aria-hidden />
        <span className="max-w-[16rem] truncate !text-white" aria-current="page">
          {imovel.titulo}
        </span>
      </nav>

      {/* Título */}
      <Revelar y={24} aoCarregar>
        <header className="mt-8 mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="label-mono flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="!text-primary">{TIPO_IMOVEL[imovel.tipo]}</span>
              <span>Cód. {imovel.codigo}</span>
              {imovel.aceitaPet && (
                <span className="inline-flex items-center gap-1.5">
                  <PawPrintIcon className="size-3.5 text-primary" aria-hidden /> Aceita pet
                </span>
              )}
            </p>
            <h1 className="mt-4 max-w-5xl text-5xl font-semibold leading-[0.95] text-white sm:text-7xl lg:text-8xl">
              {imovel.titulo}
            </h1>
            <p className="body-mono mt-5 text-sand-200">{local}</p>
          </div>
          <div className="shrink-0">
            <CompartilharBotao titulo={imovel.titulo} />
          </div>
        </header>
      </Revelar>

      <GaleriaVitrine fotos={imovel.arquivos} titulo={imovel.titulo} />

      <div className="mt-14 grid gap-14 lg:grid-cols-[1fr_26rem] lg:gap-16">
        <div className="min-w-0 space-y-16">
          {/* Números */}
          {fatos.length > 0 && (
            <Revelar>
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-white/12 bg-white/12 sm:grid-flow-col sm:auto-cols-fr sm:grid-cols-none">
                {fatos.map((fato) => (
                  <div key={fato.rotulo} className="bg-ink-850 px-5 py-6 sm:px-6 max-sm:[&:last-child:nth-child(odd)]:col-span-2">
                    <dt className="label-mono">{fato.rotulo}</dt>
                    <dd className="mt-3 font-display text-6xl font-medium leading-none text-white tabular-nums">{fato.valor}</dd>
                  </div>
                ))}
              </dl>
            </Revelar>
          )}

          {imovel.descricao && (
            <Revelar>
              <section className="space-y-5">
                <h2 className="text-4xl font-semibold text-white sm:text-5xl">Sobre o imóvel</h2>
                <p className="body-mono max-w-3xl whitespace-pre-line text-sand-200">{imovel.descricao}</p>
              </section>
            </Revelar>
          )}

          {imovel.caracteristicas.length > 0 && (
            <section className="space-y-6">
              <Revelar>
                <h2 className="text-4xl font-semibold text-white sm:text-5xl">O que este imóvel oferece</h2>
              </Revelar>
              <Revelar>
                <ul className="grid border-t border-white/12 sm:grid-cols-2 sm:gap-x-12">
                  {imovel.caracteristicas.map((c) => (
                    <li key={c} className="flex items-center gap-4 border-b border-white/12 py-4 text-sand-100">
                      <CheckIcon className="size-5 shrink-0 text-primary" aria-hidden />
                      <span className="first-letter:uppercase">{c}</span>
                    </li>
                  ))}
                </ul>
              </Revelar>
            </section>
          )}

          <Revelar>
            <section className="panel-line flex items-start gap-4 p-6">
              <ShieldCheckIcon className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden />
              <div>
                <h2 className="!text-2xl font-semibold text-white">Localização preservada</h2>
                <p className="body-mono mt-2 text-sm text-sand-300">
                  Por segurança, o endereço exato é informado no atendimento. O imóvel fica em {local}.
                </p>
              </div>
            </section>
          </Revelar>
        </div>

        {/* Painel de preço */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Revelar y={0} x={36} duracao={0.9}>
            <div className="panel-line p-7">
              <p className="label-mono">Aluguel mensal</p>
              {imovel.valorAluguel != null ? (
                <p className="mt-3 font-display text-7xl font-semibold  leading-none text-white tabular-nums">
                  {formatPreco(imovel.valorAluguel)}
                </p>
              ) : (
                <p className="mt-3 font-display text-4xl font-semibold  leading-none text-white">Consulte o valor</p>
              )}

              {condominio != null && (
                <dl className="mt-7 space-y-3 border-t border-white/12 pt-6 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-sand-300">Aluguel</dt>
                    <dd className="font-medium text-white tabular-nums">
                      {imovel.valorAluguel != null ? formatBRL(imovel.valorAluguel) : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sand-300">Condomínio</dt>
                    <dd className="font-medium text-white tabular-nums">{formatBRL(condominio)}</dd>
                  </div>
                  {imovel.valorAluguel != null && (
                    <div className="flex justify-between border-t border-white/12 pt-3 text-base">
                      <dt className="font-semibold text-white">Total</dt>
                      <dd className="font-semibold text-primary tabular-nums">{formatBRL(imovel.valorAluguel + condominio)}</dd>
                    </div>
                  )}
                </dl>
              )}

              {whats && (
                <a
                  href={whats}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="imovel-tenho-interesse"
                  className="btn-brand mt-8 flex h-14 w-full items-center justify-center gap-2.5 rounded-md"
                >
                  <WhatsappIcon className="size-4" /> Tenho interesse
                </a>
              )}
              <p className="body-mono mt-4 text-center text-xs text-sand-300">
                {site.whatsapp ? (
                  <>
                    Atendimento pelo WhatsApp <span className="text-white">{formatarWhatsapp(site.whatsapp)}</span>
                  </>
                ) : (
                  "Fale com a gente"
                )}
              </p>
              <p className="mt-5 border-t border-white/12 pt-5 text-center text-xs leading-relaxed text-sand-400">
                A mensagem já vai pronta com o código <span className="font-semibold text-white">{imovel.codigo}</span>.
              </p>
            </div>
          </Revelar>
        </aside>
      </div>

      {outros.length > 0 && (
        <section className="mt-28" aria-labelledby="titulo-outros">
          <Revelar className="mb-10 flex items-end justify-between gap-4">
            <h2 id="titulo-outros" className="text-4xl font-semibold text-white sm:text-5xl">
              Outros imóveis
            </h2>
            <Link href="/#imoveis" className="label-mono hidden underline decoration-white/35 underline-offset-[6px] transition-colors hover:!text-white sm:inline">
              Ver todos
            </Link>
          </Revelar>
          <div className="grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
            {outros.map((o, i) => (
              <VitrineCard
                key={o.id}
                imovel={o}
                index={i}
                whats={linkWhatsapp(site.whatsapp, { titulo: o.titulo, codigo: o.codigo })}
              />
            ))}
          </div>
        </section>
      )}

      {whats && (
        <BarraContatoMobile whats={whats} preco={imovel.valorAluguel != null ? formatPreco(imovel.valorAluguel) : null} />
      )}
      <p className="sr-only">{localDoImovel(imovel)}</p>
    </main>
  );
}
