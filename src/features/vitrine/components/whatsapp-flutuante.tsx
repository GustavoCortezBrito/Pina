"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { usePathname } from "next/navigation";
import * as React from "react";
import { EASE } from "./animacao";
import { WhatsappIcon } from "./whatsapp-icon";

/**
 * Pílula escura fixa no canto, com o logotipo do WhatsApp, que aparece depois do Hero. Não aparece na página do
 * imóvel (lá o botão de contato já fica à vista, no cartão de preço e na barra do celular).
 */
export function WhatsappFlutuante({ whats }: { whats: string }) {
  const pathname = usePathname();
  const [visivel, setVisivel] = React.useState(false);

  React.useEffect(() => {
    const aoRolar = () => setVisivel(window.scrollY > window.innerHeight * 0.7);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  if (pathname.startsWith("/imovel/")) return null;

  return (
    <AnimatePresence>
      {visivel && (
        <m.a
          href={whats}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Falar com a Pina's pelo WhatsApp"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.22, ease: EASE }}
          className="fixed right-4 bottom-4 z-40 flex items-center gap-3 rounded-full border border-white/15 bg-ink-900/90 py-3 pr-5 pl-4 text-white shadow-[0_14px_40px_-12px_rgb(0_0_0/0.8)] backdrop-blur-md transition-colors hover:border-white/40 sm:right-6 sm:bottom-6"
        >
          <WhatsappIcon className="size-5 text-[#25D366]" />
          <span className="label-mono !text-white">WhatsApp</span>
          <span className="size-1.5 rounded-full bg-[#25D366]" aria-hidden />
        </m.a>
      )}
    </AnimatePresence>
  );
}
