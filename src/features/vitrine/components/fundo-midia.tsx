"use client";

import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import * as React from "react";

/** Quanto antes do fim o vídeo começa a se dissolver no quadro inicial (que é o próprio pôster). */
const DISSOLVER_EM = 1;

type ConexaoComEconomia = { connection?: { saveData?: boolean } };

/**
 * Fundo em tela cheia: imagem (pôster, primeiro quadro do vídeo) com o vídeo por cima.
 *
 * - O pôster é a imagem que o navegador pinta primeiro (LCP); o vídeo só é montado depois da hidratação.
 * - O vídeo não repete com `loop` (o último quadro é diferente do primeiro e daria um corte): perto do fim ele
 *   se dissolve no pôster, volta ao início e reaparece, num ciclo contínuo sem emenda visível.
 * - Sem vídeo quando a pessoa pede "reduzir movimento" ou ativa a economia de dados; pausa quando a aba fica
 *   escondida ou quando o Hero sai da tela. Se o arquivo falhar, o pôster permanece: nunca há quadro vazio.
 */
export function FundoMidia({
  poster,
  video,
  alt,
  className,
  prioridade = false,
}: {
  poster: string;
  video?: string;
  alt: string;
  className?: string;
  prioridade?: boolean;
}) {
  const reduzir = useReducedMotion();
  const caixa = React.useRef<HTMLDivElement>(null);
  const alvo = React.useRef<HTMLVideoElement>(null);
  const [montado, setMontado] = React.useState(false);
  const [visivel, setVisivel] = React.useState(false);

  // Decide depois da hidratação (depende do aparelho): o servidor entrega só o pôster.
  React.useEffect(() => {
    const economia = (navigator as Navigator & ConexaoComEconomia).connection?.saveData === true;
    if (!video || reduzir || economia) return;
    const timer = setTimeout(() => setMontado(true), 0);
    return () => clearTimeout(timer);
  }, [video, reduzir]);

  // Pausa fora da tela e com a aba escondida (economiza bateria e CPU).
  React.useEffect(() => {
    const el = alvo.current;
    const area = caixa.current;
    if (!montado || !el || !area) return;
    let naTela = true;
    const sincronizar = () => {
      if (naTela && !document.hidden) el.play().catch(() => {});
      else el.pause();
    };
    const observador = new IntersectionObserver(([entrada]) => {
      naTela = entrada.isIntersecting;
      sincronizar();
    });
    observador.observe(area);
    document.addEventListener("visibilitychange", sincronizar);
    return () => {
      observador.disconnect();
      document.removeEventListener("visibilitychange", sincronizar);
    };
  }, [montado]);

  const aoAtualizar = (el: HTMLVideoElement) => {
    if (el.duration && el.duration - el.currentTime < DISSOLVER_EM) setVisivel(false);
  };

  const aoTocar = (el: HTMLVideoElement) => {
    // "playing" também dispara ao retomar depois de travar perto do fim: aí não reaparece.
    if (!el.duration || el.duration - el.currentTime >= DISSOLVER_EM) setVisivel(true);
  };

  const aoTerminar = (el: HTMLVideoElement) => {
    el.currentTime = 0;
    el.play().catch(() => {});
  };

  return (
    <div ref={caixa} className="absolute inset-0">
      <Image
        src={poster}
        alt={alt}
        fill
        priority={prioridade}
        sizes="100vw"
        className={`object-cover ${className ?? ""}`}
      />
      {montado && video && (
        <m.video
          ref={alvo}
          src={video}
          autoPlay
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          disablePictureInPicture
          onPlaying={(e) => aoTocar(e.currentTarget)}
          onTimeUpdate={(e) => aoAtualizar(e.currentTarget)}
          onEnded={(e) => aoTerminar(e.currentTarget)}
          onError={() => setMontado(false)}
          initial={{ opacity: 0 }}
          animate={{ opacity: visivel ? 1 : 0 }}
          transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
          className={`absolute inset-0 size-full object-cover ${className ?? ""}`}
        />
      )}
    </div>
  );
}
