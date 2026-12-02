"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import * as React from "react";
import { definirLenis } from "../rolagem";

/**
 * Rolagem suave (Lenis) só na roda do mouse/trackpad: no toque a rolagem continua nativa e, com "reduzir
 * movimento", o Lenis nem é criado. Âncoras (#secao) também rolam suave e respeitam o scroll-padding-top.
 * Fica só nas páginas de lista (início e tipos): a página do imóvel tem galeria em tela cheia e usa a nativa.
 */
export function RolagemSuave() {
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const instancia = new Lenis({
      autoRaf: true,
      lerp: 0.075, // menor = mais inércia (a referência desliza bem mais que o padrão)
      wheelMultiplier: 0.9,
      smoothWheel: true,
      anchors: true,
      stopInertiaOnNavigate: true,
    });
    definirLenis(instancia);

    return () => {
      definirLenis(null);
      instancia.destroy();
    };
  }, []);

  return null;
}
