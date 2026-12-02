"use client";

import * as React from "react";
import { LOGO_P, LOGO_P_INTERNO, LOGO_VIEWBOX } from "@/components/brand/logo";

// Vale para a aba toda: a tela de marca só aparece quando o site abre (ou recarrega), não a cada volta à
// página inicial. Só o navegador muda este valor (no servidor ele fica sempre falso).
let jaMostrado = false;

/** Esta abertura do site vai mostrar a tela de marca? O Hero usa para começar a entrada quando ela sobe. */
export function haveraCarregamento() {
  return !jaMostrado;
}

/**
 * Tela de marca (~1,6 s) sobre a página já renderizada: o símbolo é desenhado em traço, ganha a cor da marca
 * e a cortina sobe revelando o Hero. A animação é CSS puro (classes .at-loader*): começa no primeiro paint,
 * antes da hidratação, e some sozinha mesmo sem JavaScript. O conteúdo já está no HTML (SEO e carregamento
 * não esperam por ela).
 */
export function Carregando({ nome }: { nome: string }) {
  const [aberto, setAberto] = React.useState(() => !jaMostrado);

  React.useEffect(() => {
    if (!aberto) return;
    jaMostrado = true;
    const timer = setTimeout(() => setAberto(false), 1700);
    return () => clearTimeout(timer);
  }, [aberto]);

  if (!aberto) return null;

  return (
    <div
      className="at-loader fixed inset-0 z-[9999] flex items-center justify-center bg-ink-950"
      role="status"
      aria-label="Carregando"
    >
      <div className="flex flex-col items-center">
        <svg viewBox={LOGO_VIEWBOX} className="size-24 text-brand sm:size-28" fill="none" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r="28"
            pathLength={1}
            stroke="currentColor"
            strokeWidth="2.6"
            className="at-loader-traco at-loader-traco-1"
          />
          <path
            d={LOGO_P}
            pathLength={1}
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
            className="at-loader-traco at-loader-traco-2"
          />
          <path
            d={LOGO_P_INTERNO}
            pathLength={1}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            className="at-loader-traco at-loader-traco-2"
          />
        </svg>

        <p className="at-loader-nome label-mono mt-8 !tracking-[0.32em] !text-white/80">{nome}</p>

        <div className="mt-8 h-px w-40 overflow-hidden bg-white/15" aria-hidden="true">
          <div className="at-loader-barra h-full w-full bg-brand" />
        </div>
      </div>
    </div>
  );
}
