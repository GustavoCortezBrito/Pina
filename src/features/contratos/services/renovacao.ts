import { addMonths, endOfMonth, maxDate, sameDay, startOfMonth, today } from "@/lib/dates";
import { calcularDataFim, calcularVencimento, gerarCobrancas, valorDoPeriodo, type CobrancaPrevista, type ParametrosCobranca } from "./cobrancas";

/**
 * Prazo indeterminado (renovação automática). Funções puras: decidem quais cobranças faltam; quem grava no banco é
 * `renovacao-servidor.ts`.
 *
 * Regra de negócio (Lei 8.245/91, arts. 6º e 46): terminado o prazo assinado, se nenhuma das partes rompe o
 * contrato, a locação continua nas mesmas condições, mês a mês. O contrato segue ATIVO e só termina quando alguém
 * o encerra no sistema (a saída tem aviso de 30 dias). `dataFim` continua sendo o fim do prazo assinado.
 */

export function prazoIndeterminado(contrato: { status: string; dataFim: Date }, hoje: Date = today()): boolean {
  return contrato.status === "ATIVO" && contrato.dataFim < hoje;
}

/** Até onde as cobranças de um contrato ativo precisam existir: o fim do mês que vem. */
export function horizonteDeCobranca(hoje: Date): Date {
  return endOfMonth(addMonths(startOfMonth(hoje), 1));
}

type ReajusteDoContrato = { competenciaInicio: Date; valorAnterior: number; valorNovo: number; criadoEm: Date };

/**
 * Aluguel que vale numa competência. Um reajuste lançado antes da data não altera `valorAluguel` do contrato, então
 * quem gera cobranças futuras precisa olhar o histórico de reajustes.
 */
export function aluguelDaCompetencia(competencia: Date, valorAtual: number, reajustes: ReajusteDoContrato[]): number {
  if (reajustes.length === 0) return valorAtual;
  const emOrdem = [...reajustes].sort(
    (a, b) => a.competenciaInicio.getTime() - b.competenciaInicio.getTime() || a.criadoEm.getTime() - b.criadoEm.getTime(),
  );
  const vigentes = emOrdem.filter((r) => r.competenciaInicio <= competencia);
  return vigentes.length > 0 ? vigentes[vigentes.length - 1].valorNovo : emOrdem[0].valorAnterior;
}

export type UltimaCobranca = {
  id: string;
  competencia: Date;
  periodoInicio: Date;
  periodoFim: Date;
  desconto: number;
  status: "PENDENTE" | "PAGO_PARCIAL" | "PAGO" | "CANCELADO";
};

export type ComplementoDoUltimoMes = {
  id: string;
  periodoFim: Date;
  valorAluguel: number;
  valorEncargos: number;
  valorTotal: number;
  proporcional: boolean;
};

export type PlanoDeCobrancas = {
  /** O último mês do prazo assinado era proporcional e passa a valer o mês inteiro. */
  complemento: ComplementoDoUltimoMes | null;
  /** Esse mês proporcional já tinha sido pago: não é alterado sozinho. */
  ultimoMesJaPago: boolean;
  novas: CobrancaPrevista[];
};

/** O que falta para um contrato ativo, cujo prazo assinado termina antes de `ate`, ter cobranças até `ate`. */
export function planejarCobrancas(p: {
  dataInicio: Date;
  dataFim: Date;
  diaVencimento: number;
  aluguelAntecipado: boolean;
  aluguelDoMes: (competencia: Date) => number;
  valorEncargos: number;
  /** Cobrança de aluguel mais recente do contrato. */
  ultima: UltimaCobranca | null;
  ate: Date;
}): PlanoDeCobrancas {
  const plano: PlanoDeCobrancas = { complemento: null, ultimoMesJaPago: false, novas: [] };
  if (p.dataFim > p.ate) return plano;

  const mesDoFim = startOfMonth(p.dataFim);
  const u = p.ultima;
  const terminaNoMeioDoMes = !sameDay(p.dataFim, endOfMonth(p.dataFim));
  if (u && terminaNoMeioDoMes && sameDay(u.competencia, mesDoFim) && sameDay(u.periodoFim, p.dataFim) && u.status !== "CANCELADO") {
    if (u.status === "PAGO") {
      plano.ultimoMesJaPago = true;
    } else {
      const periodoFim = endOfMonth(mesDoFim);
      const aluguel = valorDoPeriodo(p.aluguelDoMes(mesDoFim), u.periodoInicio, periodoFim);
      const encargos = valorDoPeriodo(p.valorEncargos, u.periodoInicio, periodoFim);
      plano.complemento = {
        id: u.id,
        periodoFim,
        valorAluguel: aluguel.valor,
        valorEncargos: encargos.valor,
        valorTotal: Math.max(0, aluguel.valor + encargos.valor - u.desconto),
        proporcional: aluguel.proporcional,
      };
    }
  }

  // Meses inteiros depois do prazo, a partir do mês seguinte à última cobrança. Sem nenhuma cobrança (contrato
  // antigo sem nada lançado), começa no mês atual: o passado não vira dívida sozinho.
  const depoisDoPrazo = addMonths(mesDoFim, 1);
  const primeiro = maxDate(u ? addMonths(u.competencia, 1) : addMonths(startOfMonth(p.ate), -1), depoisDoPrazo);
  for (let mes = primeiro; mes <= p.ate; mes = addMonths(mes, 1)) {
    const valorAluguel = p.aluguelDoMes(mes);
    plano.novas.push({
      competencia: mes,
      periodoInicio: mes,
      periodoFim: endOfMonth(mes),
      vencimento: calcularVencimento(mes, p.diaVencimento, p.aluguelAntecipado, p.dataInicio),
      valorAluguel,
      valorEncargos: p.valorEncargos,
      valorTotal: valorAluguel + p.valorEncargos,
      proporcional: false,
    });
  }
  return plano;
}

/**
 * Cobranças geradas no cadastro: as do prazo assinado e, se o contrato entra ativo e o prazo termina antes do fim do
 * mês que vem (ou já passou), a continuação mês a mês. Contrato que já existia só cobra a partir de
 * `primeiraCompetencia`.
 */
export function cronogramaInicial(
  p: ParametrosCobranca & { ativo: boolean; primeiraCompetencia: Date | null; hoje: Date },
): CobrancaPrevista[] {
  let cobrancas = gerarCobrancas(p);

  if (p.ativo) {
    const horizonte = horizonteDeCobranca(p.hoje);
    const ultima = cobrancas[cobrancas.length - 1];
    const plano = planejarCobrancas({
      dataInicio: p.dataInicio,
      dataFim: calcularDataFim(p.dataInicio, p.prazoMeses),
      diaVencimento: p.diaVencimento,
      aluguelAntecipado: p.aluguelAntecipado,
      aluguelDoMes: () => p.valorAluguel,
      valorEncargos: p.valorEncargos,
      ultima: ultima ? { ...ultima, id: "", desconto: 0, status: "PENDENTE" } : null,
      // Se a primeira competência escolhida for além do mês que vem, vai até ela (senão não sobraria cobrança).
      ate: p.primeiraCompetencia ? maxDate(horizonte, endOfMonth(p.primeiraCompetencia)) : horizonte,
    });
    if (ultima && plano.complemento) {
      const { periodoFim, valorAluguel, valorEncargos, valorTotal, proporcional } = plano.complemento;
      cobrancas = [...cobrancas.slice(0, -1), { ...ultima, periodoFim, valorAluguel, valorEncargos, valorTotal, proporcional }];
    }
    cobrancas = [...cobrancas, ...plano.novas];
  }

  const desde = p.primeiraCompetencia;
  return desde ? cobrancas.filter((c) => c.competencia >= desde) : cobrancas;
}
