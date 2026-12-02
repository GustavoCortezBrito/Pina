"use client";

import { ImageIcon, PawPrintIcon } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import * as React from "react";
import { TIPO_IMOVEL } from "@/lib/labels";
import { fatosDoImovel, formatPreco, localDoImovel } from "../formatar";
import type { ImovelVitrine } from "../queries";
import { Revelar } from "./animacao";

const sublinhado =
  "label-mono cursor-pointer !text-white underline decoration-white/35 decoration-1 underline-offset-[6px] transition-colors hover:decoration-primary";

/**
 * Cartão do imóvel, no formato da grade de modelos da referência: foto, rótulo em mono, nome condensado, valor
 * grande e dois links sublinhados. Ao passar o mouse na foto, as outras fotos se alternam como prévia (só são
 * baixadas nesse momento).
 */
export function VitrineCard({
  imovel,
  index = 0,
  whats,
}: {
  imovel: ImovelVitrine;
  index?: number;
  /** Link do WhatsApp já com a mensagem do imóvel. */
  whats: string | null;
}) {
  const fotos = imovel.arquivos.map((a) => a.id);
  const [ativo, setAtivo] = React.useState(false);
  const [i, setI] = React.useState(0);
  const atual = ativo ? i : 0;

  React.useEffect(() => {
    if (!ativo || fotos.length < 2) return;
    const timer = setInterval(() => setI((v) => (v + 1) % fotos.length), 1400);
    return () => clearInterval(timer);
  }, [ativo, fotos.length]);

  const href = `/imovel/${imovel.id}`;
  const fatos = fatosDoImovel(imovel);

  return (
    <Revelar atraso={(index % 3) * 0.08} y={32} className="h-full">
      <article className="group flex h-full flex-col" id={`imovel-${imovel.codigo}`}>
        <Link
          href={href}
          aria-hidden="true"
          tabIndex={-1}
          onPointerEnter={() => {
            setI(0);
            setAtivo(true);
          }}
          onPointerLeave={() => setAtivo(false)}
          className="relative block aspect-[4/3] w-full overflow-hidden rounded-md bg-ink-900"
        >
          {fotos.length > 0 ? (
            <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.03]">
              <AnimatePresence initial={false}>
                <m.img
                  key={fotos[atual]}
                  src={`/api/vitrine/foto/${fotos[atual]}`}
                  alt=""
                  loading="lazy"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7 }}
                  className="absolute inset-0 size-full object-cover"
                />
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex size-full items-center justify-center text-sand-500">
              <ImageIcon className="size-10" />
            </div>
          )}
          <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

          {fotos.length > 1 && (
            <span aria-hidden className="absolute inset-x-4 bottom-3 flex gap-1">
              {fotos.map((f, n) => (
                <span
                  key={f}
                  className={`h-px flex-1 transition-colors duration-500 ${ativo && n === atual ? "bg-primary" : "bg-white/30"}`}
                />
              ))}
            </span>
          )}
        </Link>

        <p className="label-mono mt-6 flex items-center justify-between gap-3">
          <span>
            {TIPO_IMOVEL[imovel.tipo]}
            {imovel.bairro ? ` · ${imovel.bairro}` : ""}
          </span>
          {imovel.aceitaPet && (
            <span className="inline-flex items-center gap-1.5" title="Aceita pet">
              <PawPrintIcon className="size-3.5 text-primary" aria-hidden />
              <span className="sr-only">Aceita pet</span>
            </span>
          )}
        </p>

        <h3 className="mt-2 text-3xl font-semibold leading-[1.02] text-white">
          <Link href={href} className="transition-colors hover:text-primary">
            {imovel.titulo}
          </Link>
        </h3>

        <p className="mt-4 flex items-baseline gap-2 font-display text-4xl font-semibold  leading-none text-white">
          {imovel.valorAluguel != null ? (
            <>
              {formatPreco(imovel.valorAluguel)}
              <span className="label-mono">/ mês</span>
            </>
          ) : (
            <span className="text-2xl">Consulte o valor</span>
          )}
        </p>

        {fatos.length > 0 && <p className="body-mono mt-3 text-[0.82rem] text-sand-300">{fatos.join(" · ")}</p>}
        <p className="sr-only">{localDoImovel(imovel)}</p>

        <div className="mt-6 flex items-center gap-6 pt-1">
          <Link href={href} className={sublinhado}>
            Detalhes
          </Link>
          {whats && (
            <a href={whats} target="_blank" rel="noopener noreferrer" className={sublinhado}>
              Tenho interesse
            </a>
          )}
        </div>
      </article>
    </Revelar>
  );
}
