"use client";

import { ChevronDownIcon } from "lucide-react";
import * as React from "react";
import type { Pergunta } from "@/lib/seo";
import { Revelar } from "./animacao";

/**
 * Perguntas frequentes. As respostas ficam sempre no HTML (só recolhidas por CSS), então buscadores e leitores
 * de tela as enxergam; o mesmo texto vai para o dado estruturado FAQPage da página.
 */
export function Faq({ perguntas }: { perguntas: Pergunta[] }) {
  const [aberta, setAberta] = React.useState<number | null>(0);

  return (
    <section id="perguntas" aria-labelledby="titulo-perguntas" className="bg-black py-24 lg:py-32">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <Revelar>
            <h2 id="titulo-perguntas" className="text-5xl font-semibold text-white lg:text-6xl">
              Perguntas frequentes
            </h2>
            <p className="body-mono mt-6 max-w-md text-sand-300">
              Respostas para as dúvidas mais comuns sobre alugar um imóvel. Se a sua não estiver aqui, chame a gente
              no WhatsApp.
            </p>
          </Revelar>

          <Revelar atraso={0.08}>
            <div className="divide-y divide-white/12 border-y border-white/12">
              {perguntas.map((item, i) => {
                const estaAberta = aberta === i;
                return (
                  <div key={item.pergunta}>
                    <h3 className="!text-base  !leading-snug !tracking-normal">
                      <button
                        type="button"
                        id={`pergunta-${i}`}
                        aria-expanded={estaAberta}
                        aria-controls={`resposta-${i}`}
                        onClick={() => setAberta(estaAberta ? null : i)}
                        className="group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left"
                      >
                        <span
                          className={`font-display text-2xl font-medium  leading-tight transition-colors sm:text-3xl ${
                            estaAberta ? "text-white" : "text-sand-200 group-hover:text-white"
                          }`}
                        >
                          {item.pergunta}
                        </span>
                        <ChevronDownIcon
                          aria-hidden
                          className={`size-5 shrink-0 text-primary transition-transform duration-300 ${estaAberta ? "rotate-180" : ""}`}
                        />
                      </button>
                    </h3>
                    <div
                      id={`resposta-${i}`}
                      role="region"
                      aria-labelledby={`pergunta-${i}`}
                      inert={!estaAberta}
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${estaAberta ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                    >
                      <div className="overflow-hidden">
                        <p className="body-mono max-w-2xl pb-6 text-sand-300">{item.resposta}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Revelar>
        </div>
      </div>
    </section>
  );
}
