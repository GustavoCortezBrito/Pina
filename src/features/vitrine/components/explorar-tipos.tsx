import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import type { TipoImovel } from "@/generated/prisma/enums";
import { infoPorTipo } from "../tipos";
import { Revelar } from "./animacao";

export type CapaDoTipo = { tipo: TipoImovel; total: number; foto: string | null };

/**
 * "Explore por tipo": duas colunas de fotos grandes (o bloco "Interior design" da referência). Cada cartão leva
 * à página própria do tipo (/alugar/casas, /alugar/apartamentos...), que tem endereço, título e texto de busca.
 */
export function ExplorarTipos({ capas }: { capas: CapaDoTipo[] }) {
  const itens = capas.flatMap((capa) => {
    const info = infoPorTipo(capa.tipo);
    return info ? [{ ...capa, info }] : [];
  });
  if (itens.length < 2) return null;

  return (
    <section aria-labelledby="titulo-tipos" className="border-t border-white/10 bg-ink-950 py-24 lg:py-32">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <Revelar>
          <h2 id="titulo-tipos" className="mb-10 max-w-3xl text-5xl font-semibold text-white lg:text-6xl">
            Escolha pelo tipo de imóvel
          </h2>
        </Revelar>

        <ul className="grid gap-6 md:grid-cols-2">
          {itens.map(({ info, total, foto }, i) => (
            <li key={info.slug}>
              <Revelar atraso={(i % 2) * 0.1} y={32}>
                <Link
                  href={`/alugar/${info.slug}`}
                  className="group relative isolate flex aspect-[16/10] flex-col justify-end overflow-hidden rounded-md bg-ink-900 p-6 sm:p-8"
                >
                  {foto ? (
                    <img
                      src={`/api/vitrine/foto/${foto}?grande=1`}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <span aria-hidden className="absolute inset-0 -z-10 bg-ink-850" />
                  )}
                  <span
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/20 to-black/10"
                  />
                  <span className="label-mono !text-white/80">
                    {total} {total === 1 ? "disponível" : "disponíveis"}
                  </span>
                  <span className="mt-2 flex items-end justify-between gap-4">
                    <span className="font-display text-5xl font-semibold  leading-none text-white sm:text-6xl">
                      {info.plural}
                    </span>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-500 group-hover:rotate-45">
                      <ArrowUpRightIcon className="size-5" aria-hidden />
                    </span>
                  </span>
                  <span className="sr-only">Ver {info.plural.toLowerCase()} para alugar</span>
                </Link>
              </Revelar>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
