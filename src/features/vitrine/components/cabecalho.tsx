"use client";

import { LayoutDashboardIcon, LockKeyholeIcon, XIcon } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { rolarParaId, useTravaDeRolagem } from "../rolagem";
import { EASE } from "./animacao";
import { WhatsappIcon } from "./whatsapp-icon";

/** Seções da página inicial que o menu leva (as mesmas existem sempre, com ou sem imóveis). */
const SECOES = [
  { id: "imoveis", rotulo: "Imóveis" },
  { id: "sobre", rotulo: "Sobre" },
  { id: "como-funciona", rotulo: "Como funciona" },
  { id: "perguntas", rotulo: "Perguntas" },
  { id: "contato", rotulo: "Contato" },
];

export type DadosDoMenu = {
  nome: string;
  cidade: string;
  whatsappRotulo: string | null;
  tipos: Array<{ slug: string; plural: string }>;
};

/**
 * Cabeçalho do site. Na página inicial ele fica sobre o vídeo (rola junto com a página, como na referência):
 * MENU à esquerda, marca ao centro, contato e acesso da equipe à direita. O MENU abre uma tela cheia; depois do
 * Hero quem navega é a pílula (`Pilula`). Nas outras páginas ele já é sólido e acompanha a rolagem.
 */
export function Cabecalho({
  whats,
  logado,
  menu,
}: {
  whats: string | null;
  logado: boolean;
  menu: DadosDoMenu;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const naInicial = pathname === "/";
  const [aberto, setAberto] = React.useState(false);
  const botaoMenu = React.useRef<HTMLButtonElement>(null);
  const botaoFechar = React.useRef<HTMLButtonElement>(null);
  // Seção escolhida no menu: só rola depois que o menu fecha e a rolagem é destravada.
  const alvoPendente = React.useRef<string | null>(null);

  useTravaDeRolagem(aberto);

  React.useEffect(() => {
    if (!aberto) {
      const alvo = alvoPendente.current;
      alvoPendente.current = null;
      if (alvo) rolarParaId(alvo);
      return;
    }
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", aoTeclar);
    botaoFechar.current?.focus();
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto]);

  const fechar = () => {
    setAberto(false);
    botaoMenu.current?.focus();
  };

  const irParaSecao = (id: string) => {
    if (naInicial) {
      alvoPendente.current = id;
      fechar();
    } else {
      setAberto(false);
      router.push(`/#${id}`);
    }
  };

  const AcessoIcon = logado ? LayoutDashboardIcon : LockKeyholeIcon;
  const acessoRotulo = logado ? "Abrir o painel" : "Acesso da equipe";
  const acessoHref = logado ? "/painel" : "/login";

  return (
    <>
      <header
        className={cn(
          "z-40 inset-x-0 top-0",
          naInicial
            ? "absolute bg-gradient-to-b from-black/65 to-transparent"
            : "sticky border-b border-white/10 bg-ink-950/85 backdrop-blur-xl",
        )}
      >
        <div className="mx-auto grid max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-5 py-4 sm:px-8 lg:px-14 lg:py-6">
          <button
            ref={botaoMenu}
            type="button"
            onClick={() => setAberto(true)}
            aria-label="Abrir menu"
            aria-expanded={aberto}
            className="group flex w-fit cursor-pointer items-center gap-3 text-white"
          >
            <span className="flex flex-col gap-[6px]" aria-hidden="true">
              <span className="block h-px w-6 bg-white" />
              <span className="block h-px w-6 bg-white transition-transform duration-200 group-hover:translate-x-1" />
            </span>
            <span className="label-mono !text-white">Menu</span>
          </button>

          <Link
            href="/"
            aria-label={`${menu.nome} — início`}
            className="flex items-center gap-3 text-white"
          >
            <LogoMark className="size-9 text-brand" />
            <span className="hidden font-display text-[1.6rem] font-semibold  leading-none  sm:block">
              Pina&apos;s <span className="font-medium text-white/60">Empreendimentos</span>
            </span>
          </Link>

          <div className="ml-auto flex items-center gap-4 sm:gap-6">
            {whats && (
              <a
                href={whats}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 text-white"
              >
                <span className="label-mono hidden !text-white sm:inline">Contato</span>
                <WhatsappIcon className="size-5 transition-transform duration-200 group-hover:-translate-y-0.5" />
                <span className="sr-only sm:hidden">Falar no WhatsApp</span>
              </a>
            )}
            <Link
              href={acessoHref}
              aria-label={acessoRotulo}
              title={acessoRotulo}
              className="hidden size-9 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-white/70 hover:bg-white/10 md:flex"
            >
              <AcessoIcon className="size-4" />
            </Link>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {aberto && (
          <m.div
            key="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            data-lenis-prevent
            className="fixed inset-0 z-[70] overflow-y-auto bg-ink-950"
          >
            <div className="mx-auto flex min-h-full max-w-[1600px] flex-col px-5 py-5 sm:px-8 lg:px-14 lg:py-7">
              <button
                ref={botaoFechar}
                type="button"
                onClick={fechar}
                className="flex w-fit cursor-pointer items-center gap-3 text-white"
              >
                <XIcon className="size-6" aria-hidden="true" />
                <span className="label-mono !text-white">Fechar</span>
              </button>

              <div className="grid flex-1 grid-cols-1 gap-12 py-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20 lg:py-16">
                <nav aria-label="Seções" className="flex flex-col">
                  {SECOES.map((secao, i) => (
                    <m.a
                      key={secao.id}
                      href={`/#${secao.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        irParaSecao(secao.id);
                      }}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.05 + i * 0.04, ease: EASE }}
                      className="group flex items-baseline justify-between border-b border-white/10 py-3 font-display text-5xl font-semibold  leading-none text-white transition-colors hover:text-primary sm:text-6xl lg:text-7xl"
                    >
                      {secao.rotulo}
                      <span className="label-mono hidden translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:inline">
                        0{i + 1}
                      </span>
                    </m.a>
                  ))}
                </nav>

                <div className="flex flex-col gap-8 self-end text-sm text-sand-200">
                  {menu.tipos.length > 0 && (
                    <div>
                      <p className="label-mono mb-3">Alugar por tipo</p>
                      <ul className="flex flex-wrap gap-x-5 gap-y-2">
                        {menu.tipos.map((t) => (
                          <li key={t.slug}>
                            <Link
                              href={`/alugar/${t.slug}`}
                              onClick={() => setAberto(false)}
                              className="text-lg text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-primary"
                            >
                              {t.plural}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div>
                    <p className="label-mono mb-2">Atendimento</p>
                    {menu.whatsappRotulo && <p className="text-lg text-white">{menu.whatsappRotulo}</p>}
                    <p className="text-sand-300">{menu.cidade}</p>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    {whats && (
                      <a
                        href={whats}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-brand flex items-center justify-center gap-2.5 rounded-md px-6 py-4 text-center"
                      >
                        <WhatsappIcon className="size-4" /> Falar no WhatsApp
                      </a>
                    )}
                    <Link
                      href={acessoHref}
                      onClick={() => setAberto(false)}
                      className="btn-line flex items-center justify-center gap-2.5 rounded-md px-6 py-4"
                    >
                      <AcessoIcon className="size-4" /> {acessoRotulo}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
