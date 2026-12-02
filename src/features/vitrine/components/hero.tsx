"use client";

import { useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";
import { LogoMark } from "@/components/brand/logo";
import { Contador, EASE } from "./animacao";
import { haveraCarregamento } from "./carregando";
import { FundoMidia } from "./fundo-midia";
import { WhatsappIcon } from "./whatsapp-icon";

/**
 * Primeira tela: vídeo em tela cheia, símbolo da marca, o título da página (H1) e dois botões. Mesma economia
 * da referência: pouca coisa, bem grande, sobre a imagem. A entrada começa quando a cortina da tela de marca
 * sobe (ou na hora, quando ela não aparece). Ao rolar, o fundo desliza mais devagar que o texto.
 */
export function Hero({
  total,
  cidade,
  chamada,
  whats,
  poster,
  video,
}: {
  total: number;
  /** "Barretos/SP" */
  cidade: string;
  chamada: string;
  whats: string | null;
  poster: string;
  video?: string;
}) {
  const ref = React.useRef<HTMLElement>(null);
  const [inicio] = React.useState(() => (haveraCarregamento() ? 1.0 : 0.15));
  // Direto pela rolagem da janela (o Hero é o topo da página): com `target`, o scroll-padding do <html> deslocaria
  // a conta e o texto já começaria um pouco apagado.
  const { scrollY } = useScroll();
  const yFundo = useTransform(scrollY, [0, 1000], ["0%", "14%"]);
  const yTexto = useTransform(scrollY, [0, 900], ["0px", "-70px"]);
  const opacidadeTexto = useTransform(scrollY, [0, 560], [1, 0]);

  const cidadeCurta = cidade.split("/")[0]?.trim() || cidade;
  const linhas = ["Imóveis para alugar", `em ${cidadeCurta}`];

  return (
    <section
      ref={ref}
      id="hero"
      className="relative flex min-h-[min(38rem,68svh)] items-center justify-center overflow-hidden bg-black"
    >
      <m.div
        className="absolute inset-0"
        style={{ y: yFundo }}
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.2, delay: inicio - 0.2, ease: EASE }}
      >
        <FundoMidia
          poster={poster}
          video={video}
          alt="Casa moderna ao entardecer, com piscina e janelas iluminadas"
          prioridade
        />
      </m.div>

      {/* Véus: topo para o cabeçalho, base para a leitura, e um escurecido geral para o texto branco. */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-black/85" />
      <div aria-hidden className="absolute inset-0 bg-black/30" />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(0_0_0/0.45)_100%)]"
      />

      <m.div
        style={{ y: yTexto, opacity: opacidadeTexto }}
        className="relative z-10 flex flex-col items-center px-6 pt-28 pb-14 text-center"
      >
        <m.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: inicio, ease: EASE }}
        >
          <LogoMark className="size-12 text-brand drop-shadow-[0_8px_30px_rgb(0_0_0/0.6)]" />
        </m.div>

        <m.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: inicio + 0.1, ease: EASE }}
          className="label-mono mt-5 !text-white/85"
        >
          Pina&apos;s Empreendimentos · {cidade}
        </m.p>

        <h1 className="mt-6 max-w-6xl text-[clamp(2.5rem,6vw,5.25rem)] font-semibold leading-[1.02] text-white drop-shadow-[0_10px_50px_rgb(0_0_0/0.55)]">
          {linhas.map((linha, i) => (
            <React.Fragment key={linha}>
              <span className="block overflow-hidden pb-[0.06em]">
                <m.span
                  className={`block ${i === 1 ? "text-primary" : ""}`}
                  initial={{ y: "112%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1, delay: inicio + 0.18 + i * 0.13, ease: EASE }}
                >
                  {linha}
                </m.span>
              </span>
              {/* Espaço entre as linhas, para o texto do título sair certo para buscadores e leitores de tela. */}
              {i < linhas.length - 1 && " "}
            </React.Fragment>
          ))}
        </h1>

        <m.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: inicio + 0.55, ease: EASE }}
          className="mt-6 max-w-xl text-lg leading-relaxed text-white/85"
        >
          {chamada}
        </m.p>

        <m.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: inicio + 0.7, ease: EASE }}
          className="mt-8 flex flex-col items-center gap-6"
        >
          <p className="inline-flex items-center gap-3 text-sm font-medium text-white/85">
            <span className="relative flex size-2.5" aria-hidden>
              <span className="absolute inline-flex size-full animate-pulse-dot rounded-full bg-emerald-400 text-emerald-400" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" />
            </span>
            {total > 0 ? (
              <span>
                <Contador valor={total} className="tabular-nums" /> {total === 1 ? "imóvel disponível agora" : "imóveis disponíveis agora"}
              </span>
            ) : (
              "Novas vagas em breve"
            )}
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a href="#imoveis" id="hero-ver-imoveis" className="btn-brand rounded-lg px-8 py-3.5">
              Ver imóveis
            </a>
            {whats && (
              <a
                href={whats}
                target="_blank"
                rel="noopener noreferrer"
                id="hero-whatsapp"
                className="btn-line inline-flex items-center justify-center gap-2.5 rounded-lg px-8 py-3.5 !text-white"
              >
                <WhatsappIcon className="size-4" /> Falar no WhatsApp
              </a>
            )}
          </div>
        </m.div>
      </m.div>

    </section>
  );
}
