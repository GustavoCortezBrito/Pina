"use client";

import { useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

const CLASSE_DA_PALAVRA =
  "-mt-[1.5vw] text-center font-display text-[32vw] font-bold  leading-[0.8]  whitespace-nowrap";

/**
 * Marca gigante do rodapé com efeito "lanterna" (como no rodapé da referência): o nome fica apagado e o cursor
 * acende um círculo de luz sobre ele, do branco ao laranja da marca. Só com mouse/caneta (no toque a marca fica
 * apagada). A luz segue o cursor com uma mola curta; com "reduzir movimento" ela acompanha sem atraso.
 */
export function MarcaGigante({ palavra }: { palavra: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const r = useMotionValue(0);
  const mola = { stiffness: 300, damping: 34, mass: 0.6 };
  const sx = useSpring(x, mola);
  const sy = useSpring(y, mola);
  const sr = useSpring(r, { stiffness: 220, damping: 30 });

  const mascaraMola = useMotionTemplate`radial-gradient(circle ${sr}px at ${sx}px ${sy}px, #000 0%, rgba(0,0,0,0.55) 45%, transparent 75%)`;
  const mascaraDireta = useMotionTemplate`radial-gradient(circle ${r}px at ${x}px ${y}px, #000 0%, rgba(0,0,0,0.55) 45%, transparent 75%)`;
  const mascara = reduzir ? mascaraDireta : mascaraMola;

  const acompanhar = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !ref.current) return;
    const caixa = ref.current.getBoundingClientRect();
    x.set(e.clientX - caixa.left);
    y.set(e.clientY - caixa.top);
    // raio proporcional à largura da marca (≈ meia letra)
    r.set(Math.min(Math.max(caixa.width * 0.17, 140), 360));
  };

  return (
    <div
      ref={ref}
      onPointerEnter={(e) => {
        if (e.pointerType === "touch" || !ref.current) return;
        // entra já na posição do cursor (sem "viajar" do canto)
        const caixa = ref.current.getBoundingClientRect();
        sx.jump(e.clientX - caixa.left);
        sy.jump(e.clientY - caixa.top);
        acompanhar(e);
      }}
      onPointerMove={acompanhar}
      onPointerLeave={() => r.set(0)}
      className="relative mt-6 h-[25vw] select-none overflow-hidden"
      aria-hidden="true"
    >
      <p className={`${CLASSE_DA_PALAVRA} text-white/[0.07]`}>{palavra}</p>
      <m.p
        style={{ maskImage: mascara, WebkitMaskImage: mascara }}
        className={`${CLASSE_DA_PALAVRA} pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-white via-primary to-brand-deep bg-clip-text text-transparent`}
      >
        {palavra}
      </m.p>
      <span className="bg-grain pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-overlay" />
    </div>
  );
}
