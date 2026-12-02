"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";
import { EASE } from "./animacao";

/**
 * Pílula clara flutuante (como a sub-navegação da referência). Aparece depois do Hero, sublinha a seção que
 * está na tela e tem "Topo" para voltar ao início.
 */
export function Pilula({ secoes, nome }: { secoes: Array<{ id: string; rotulo: string }>; nome: string }) {
  const [visivel, setVisivel] = React.useState(false);
  const [ativa, setAtiva] = React.useState("");

  React.useEffect(() => {
    const aoRolar = () => setVisivel(window.scrollY > window.innerHeight * 0.8);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  React.useEffect(() => {
    const alvos = secoes
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) if (entrada.isIntersecting) setAtiva(entrada.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    alvos.forEach((alvo) => observador.observe(alvo));
    return () => observador.disconnect();
  }, [secoes]);

  const item =
    "whitespace-nowrap px-3 py-2  text-[11px] font-medium   text-ink-950 transition-opacity hover:opacity-60";

  return (
    <AnimatePresence>
      {visivel && (
        <m.nav
          aria-label="Seções da página"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.22, ease: EASE }}
          className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-3"
        >
          <div className="no-scrollbar pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-paper p-2 text-ink-950 shadow-[0_10px_40px_-10px_rgb(0_0_0/0.7)]">
            <span className="hidden px-3 py-2  text-[11px] font-medium   md:block">
              {nome}
            </span>
            {secoes.map((secao) => (
              <a
                key={secao.id}
                href={`#${secao.id}`}
                aria-current={ativa === secao.id ? "true" : undefined}
                className={`${item} ${
                  ativa === secao.id ? "underline decoration-brand-deep decoration-2 underline-offset-[6px]" : ""
                }`}
              >
                {secao.rotulo}
              </a>
            ))}
            <a
              href="#hero"
              className="whitespace-nowrap rounded bg-sand-100 px-3 py-2  text-[11px] font-medium   text-ink-950 transition-colors hover:bg-sand-200"
            >
              Topo
            </a>
          </div>
        </m.nav>
      )}
    </AnimatePresence>
  );
}
