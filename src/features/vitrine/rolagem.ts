import * as React from "react";
import type Lenis from "lenis";

/**
 * Rolagem da página: guarda a instância do Lenis (criada em <RolagemSuave />) e trava o fundo enquanto um
 * menu ou modal está aberto. Sem Lenis (ex.: "reduzir movimento"), tudo cai na rolagem nativa: as mesmas
 * funções continuam valendo.
 */
let lenis: Lenis | null = null;
let travas = 0;

export function definirLenis(instancia: Lenis | null) {
  lenis = instancia;
}

function travar() {
  travas += 1;
  if (travas > 1) return;
  lenis?.stop(); // o Lenis põe .lenis-stopped (overflow: clip) no <html>
  if (!lenis) document.documentElement.style.overflow = "hidden";
}

function destravar() {
  travas = Math.max(0, travas - 1);
  if (travas > 0) return;
  lenis?.start();
  document.documentElement.style.overflow = "";
}

/** Trava a rolagem do fundo enquanto `ativa` for verdadeiro (menu aberto). */
export function useTravaDeRolagem(ativa: boolean) {
  React.useEffect(() => {
    if (!ativa) return;
    travar();
    return destravar;
  }, [ativa]);
}

/** Rola até a seção (respeita o scroll-padding-top da pílula). */
export function rolarParaId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el);
  else el.scrollIntoView({ behavior: "smooth" });
}
