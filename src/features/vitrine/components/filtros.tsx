"use client";

import { ChevronDownIcon } from "lucide-react";
import * as m from "motion/react-m";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import * as React from "react";

export type AbaTipo = { chave: string; rotulo: string; total: number; href: string; ativo: boolean };
type Opcao = { value: string; label: string };

/** Mesmos valores do filtro de antes (a página lê estes parâmetros da URL). */
export const OPCOES_QUARTOS: Opcao[] = [1, 2, 3, 4].map((n) => ({ value: String(n), label: `${n}+ quarto${n > 1 ? "s" : ""}` }));
export const OPCOES_PRECO: Opcao[] = [800, 1000, 1500, 2000, 3000, 5000].map((v) => ({
  value: String(v),
  label: `Até R$ ${v.toLocaleString("pt-BR")}`,
}));

function Selecao({
  rotulo,
  param,
  opcoes,
  vazio,
}: {
  rotulo: string;
  param: string;
  opcoes: Opcao[];
  vazio: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const parametros = useSearchParams();
  const atual = parametros.get(param) ?? "";

  function trocar(valor: string) {
    const novos = new URLSearchParams(parametros.toString());
    if (valor) novos.set(param, valor);
    else novos.delete(param);
    novos.delete("page");
    const query = novos.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <label className="flex flex-col gap-2">
      <span className="label-mono">{rotulo}</span>
      <span className="relative">
        <select
          value={atual}
          onChange={(e) => trocar(e.target.value)}
          className="h-12 w-full cursor-pointer appearance-none rounded-md border border-white/15 bg-transparent pr-10 pl-4  text-[0.78rem]  text-white  transition-colors outline-none hover:border-white/40 focus-visible:border-primary"
        >
          <option value="" className="bg-ink-900 text-white">
            {vazio}
          </option>
          {opcoes.map((o) => (
            <option key={o.value} value={o.value} className="bg-ink-900 text-white">
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-sand-300"
        />
      </span>
    </label>
  );
}

/**
 * Abas por tipo (links, então funcionam sem JavaScript e cada uma tem endereço próprio) e filtros de quartos,
 * valor e bairro. A página é renderizada no servidor a cada mudança de filtro.
 */
export function Filtros({
  abas,
  bairros,
  comFiltro,
}: {
  abas: AbaTipo[];
  bairros: string[];
  /** Algum filtro está ativo (mostra "Limpar"). */
  comFiltro: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div>
      {abas.length > 2 && (
        <nav
          aria-label="Tipo de imóvel"
          className="no-scrollbar -mx-1 mb-8 flex gap-x-7 gap-y-3 overflow-x-auto border-b border-white/12 px-1 pb-4"
        >
          {abas.map((aba) => (
            <Link
              key={aba.chave}
              href={aba.href}
              scroll={false}
              aria-current={aba.ativo ? "page" : undefined}
              className={`label-mono relative shrink-0 pb-1 whitespace-nowrap transition-colors ${
                aba.ativo ? "!text-white" : "hover:!text-white"
              }`}
            >
              {aba.rotulo}
              <span className="ml-2 tabular-nums opacity-60">{aba.total}</span>
              {aba.ativo && (
                <m.span
                  layoutId="aba-tipo-ativa"
                  transition={{ type: "spring", bounce: 0.15, duration: 0.45 }}
                  className="absolute inset-x-0 -bottom-[17px] h-px bg-primary"
                />
              )}
            </Link>
          ))}
        </nav>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
        <Selecao rotulo="Quartos" param="quartos" opcoes={OPCOES_QUARTOS} vazio="Qualquer" />
        <Selecao rotulo="Valor do aluguel" param="preco" opcoes={OPCOES_PRECO} vazio="Qualquer" />
        {bairros.length > 1 ? (
          <Selecao
            rotulo="Bairro"
            param="bairro"
            opcoes={bairros.map((b) => ({ value: b, label: b }))}
            vazio="Todos"
          />
        ) : (
          <span className="hidden lg:block" />
        )}
        <button
          type="button"
          onClick={() => router.replace(pathname, { scroll: false })}
          disabled={!comFiltro}
          className="label-mono col-span-2 h-12 cursor-pointer rounded-md border border-white/15 px-5 transition-colors hover:!text-white enabled:hover:border-white/40 disabled:cursor-default disabled:opacity-35 lg:col-span-1"
        >
          Limpar filtros
        </button>
      </div>
    </div>
  );
}
