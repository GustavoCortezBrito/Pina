import { HouseIcon, SearchXIcon } from "lucide-react";
import Link from "next/link";
import type { ImovelVitrine } from "../queries";
import { linkWhatsapp } from "../whatsapp";
import { Revelar } from "./animacao";
import { PaginacaoSite } from "./paginacao-site";
import { VitrineCard } from "./vitrine-card";
import { WhatsappIcon } from "./whatsapp-icon";

/** Grade de imóveis (3 colunas), com estado vazio e paginação. Usada na página inicial e nas páginas por tipo. */
export function ListaImoveis({
  itens,
  total,
  page,
  pageCount,
  comFiltro,
  whatsappNumero,
  hrefPagina,
  hrefTodos,
}: {
  itens: ImovelVitrine[];
  total: number;
  page: number;
  pageCount: number;
  comFiltro: boolean;
  /** Número do WhatsApp (só dígitos), das configurações. */
  whatsappNumero: string;
  hrefPagina: (pagina: number) => string;
  /** Para onde "Ver todos" leva quando o filtro não encontrou nada. */
  hrefTodos: string;
}) {
  if (itens.length === 0) {
    const whats = linkWhatsapp(whatsappNumero);
    return (
      <Revelar y={24}>
        <div className="panel-line px-6 py-16 text-center sm:py-20">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-white/15 text-primary">
            {comFiltro ? <SearchXIcon className="size-6" /> : <HouseIcon className="size-6" />}
          </span>
          <h3 className="mt-6 text-3xl font-semibold text-white sm:text-4xl">
            {comFiltro ? "Nenhum imóvel com esses filtros" : "Em breve, novos imóveis"}
          </h3>
          <p className="body-mono mx-auto mt-4 max-w-md text-sand-300">
            {comFiltro
              ? "Tente mudar ou limpar os filtros para ver mais opções."
              : "No momento não há imóveis disponíveis aqui. Fale com a gente pelo WhatsApp para saber das próximas vagas."}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {comFiltro && (
              <Link href={hrefTodos} scroll={false} className="btn-line rounded-md px-6 py-4">
                Ver todos os imóveis
              </Link>
            )}
            {whats && (
              <a
                href={whats}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-brand inline-flex items-center gap-2.5 rounded-md px-6 py-4"
              >
                <WhatsappIcon className="size-4" /> Perguntar pelo WhatsApp
              </a>
            )}
          </div>
        </div>
      </Revelar>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
        {itens.map((imovel, i) => (
          <VitrineCard
            key={imovel.id}
            imovel={imovel}
            index={i}
            whats={linkWhatsapp(whatsappNumero, { titulo: imovel.titulo, codigo: imovel.codigo })}
          />
        ))}
      </div>
      <div className="mt-16">
        <PaginacaoSite page={page} pageCount={pageCount} total={total} rotulo="imóveis" hrefPagina={hrefPagina} />
      </div>
    </>
  );
}
