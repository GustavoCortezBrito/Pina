import { formatBRL } from "@/lib/money";

type Fatos = { quartos: number; banheiros: number; vagas: number; areaM2: number | null };

/** "3 quartos", "2 banheiros", "2 vagas", "175 m²" — só o que o imóvel tem (sala comercial não mostra "0 quartos"). */
export function fatosDoImovel(i: Fatos): string[] {
  const fatos: string[] = [];
  if (i.quartos > 0) fatos.push(`${i.quartos} ${i.quartos === 1 ? "quarto" : "quartos"}`);
  if (i.banheiros > 0) fatos.push(`${i.banheiros} ${i.banheiros === 1 ? "banheiro" : "banheiros"}`);
  if (i.vagas > 0) fatos.push(`${i.vagas} ${i.vagas === 1 ? "vaga" : "vagas"}`);
  if (i.areaM2 != null) fatos.push(`${i.areaM2} m²`);
  return fatos;
}

/** "R$ 3.200" quando não há centavos; "R$ 3.200,50" quando há. Para números grandes na tela. */
export function formatPreco(centavos: number): string {
  return centavos % 100 === 0 ? formatBRL(centavos).replace(/,00$/, "") : formatBRL(centavos);
}

/** "Jardim Alvorada · Barretos" */
export function localDoImovel(i: { bairro: string | null; cidade: string }): string {
  return [i.bairro, i.cidade].filter(Boolean).join(" · ");
}

/** Corta o texto numa palavra inteira, sem passar de `max` caracteres. */
export function resumir(texto: string | null | undefined, max = 170): string {
  const limpo = (texto ?? "").replace(/\s+/g, " ").trim();
  if (limpo.length <= max) return limpo;
  const corte = limpo.slice(0, max);
  return `${corte.slice(0, Math.max(corte.lastIndexOf(" "), 40)).replace(/[,;:.\s-]+$/, "")}…`;
}
