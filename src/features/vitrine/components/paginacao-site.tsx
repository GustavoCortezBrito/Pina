import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import Link from "next/link";

/** Páginas a mostrar: primeira, última e uma janela ao redor da atual, com reticências. */
function janela(atual: number, total: number): Array<number | "…"> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const paginas = new Set([1, total, atual - 1, atual, atual + 1]);
  if (atual <= 3) [2, 3, 4].forEach((p) => paginas.add(p));
  if (atual >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => paginas.add(p));
  const ordenadas = [...paginas].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const resultado: Array<number | "…"> = [];
  ordenadas.forEach((p, i) => {
    if (i > 0 && p - ordenadas[i - 1] > 1) resultado.push("…");
    resultado.push(p);
  });
  return resultado;
}

const botao =
  "label-mono inline-flex h-11 items-center gap-2 rounded-md border border-white/15 px-4 transition-colors";

/** Paginação da lista do site: links comuns (funcionam sem JavaScript e podem ser seguidos por buscadores). */
export function PaginacaoSite({
  page,
  pageCount,
  total,
  rotulo,
  hrefPagina,
}: {
  page: number;
  pageCount: number;
  total: number;
  /** "imóveis" */
  rotulo: string;
  hrefPagina: (pagina: number) => string;
}) {
  return (
    <div className="flex flex-col items-center gap-5 border-t border-white/12 pt-8">
      <p className="label-mono  !tracking-[0.06em]">
        {total} {total === 1 ? rotulo.replace(/s$/, "") : rotulo}
        {pageCount > 1 && ` · página ${page} de ${pageCount}`}
      </p>

      {pageCount > 1 && (
        <nav aria-label="Paginação" className="flex flex-wrap items-center justify-center gap-2">
          {page > 1 ? (
            <Link href={hrefPagina(page - 1)} rel="prev" scroll={false} className={`${botao} hover:border-white/50 hover:!text-white`}>
              <ArrowLeftIcon className="size-4" aria-hidden /> Anterior
            </Link>
          ) : (
            <span className={`${botao} opacity-35`}>
              <ArrowLeftIcon className="size-4" aria-hidden /> Anterior
            </span>
          )}

          {janela(page, pageCount).map((item, i) =>
            item === "…" ? (
              <span key={`e${i}`} className="label-mono px-1" aria-hidden>
                …
              </span>
            ) : (
              <Link
                key={item}
                href={hrefPagina(item)}
                scroll={false}
                aria-label={`Página ${item}`}
                aria-current={item === page ? "page" : undefined}
                className={`label-mono inline-flex size-11 items-center justify-center rounded-md border tabular-nums transition-colors ${
                  item === page
                    ? "border-primary !text-white"
                    : "border-white/15 hover:border-white/50 hover:!text-white"
                }`}
              >
                {item}
              </Link>
            ),
          )}

          {page < pageCount ? (
            <Link href={hrefPagina(page + 1)} rel="next" scroll={false} className={`${botao} hover:border-white/50 hover:!text-white`}>
              Próxima <ArrowRightIcon className="size-4" aria-hidden />
            </Link>
          ) : (
            <span className={`${botao} opacity-35`}>
              Próxima <ArrowRightIcon className="size-4" aria-hidden />
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
