// Sem "server-only" de propósito: a rotina diária (scripts/rotina-diaria.ts) roda fora do Next e usa este arquivo.
import { audit } from "@/lib/audit";
import { startOfMonth, toISODate, today } from "@/lib/dates";
import { db } from "@/lib/db";
import { sum } from "@/lib/money";
import { aluguelDaCompetencia, horizonteDeCobranca, planejarCobrancas } from "./renovacao";

export type ResultadoDoContrato = {
  numero: number;
  criadas: number;
  completouUltimoMes: boolean;
  ultimoMesJaPago: boolean;
};

/**
 * Gera as cobranças que faltam num contrato ativo que está no fim do prazo assinado ou já passou dele. Nunca muda o
 * status do contrato nem do imóvel. Pode rodar quantas vezes for preciso (só cria o que não existe).
 */
export async function gerarCobrancasDoContrato(contratoId: string, hoje: Date = today()): Promise<ResultadoDoContrato | null> {
  return db.$transaction(async (tx) => {
    const contrato = await tx.contrato.findUnique({ where: { id: contratoId }, include: { encargos: true, reajustes: true } });
    if (!contrato || contrato.status !== "ATIVO") return null;

    const ultima = await tx.cobranca.findFirst({ where: { contratoId, tipo: "ALUGUEL" }, orderBy: { competencia: "desc" } });
    const plano = planejarCobrancas({
      dataInicio: contrato.dataInicio,
      dataFim: contrato.dataFim,
      diaVencimento: contrato.diaVencimento,
      aluguelAntecipado: contrato.aluguelAntecipado,
      aluguelDoMes: (competencia) => aluguelDaCompetencia(competencia, contrato.valorAluguel, contrato.reajustes),
      valorEncargos: sum(contrato.encargos.map((e) => e.valor)),
      ultima,
      ate: horizonteDeCobranca(hoje),
    });

    if (plano.complemento) {
      const { id, ...campos } = plano.complemento;
      await tx.cobranca.update({ where: { id }, data: campos });
    }
    const { count } = await tx.cobranca.createMany({ data: plano.novas.map((c) => ({ ...c, contratoId })), skipDuplicates: true });

    // No histórico entra só a passagem para o prazo indeterminado, não cada mês gerado depois.
    const primeiraVez = !ultima || ultima.competencia <= startOfMonth(contrato.dataFim);
    if (count > 0 && primeiraVez) {
      await audit(
        {
          usuarioId: null,
          acao: "RENOVACAO",
          entidade: "Contrato",
          entidadeId: contratoId,
          dados: { fimDoPrazo: toISODate(contrato.dataFim), cobrancasCriadas: count },
        },
        tx,
      );
    }

    return { numero: contrato.numero, criadas: count, completouUltimoMes: plano.complemento != null, ultimoMesJaPago: plano.ultimoMesJaPago };
  });
}

/** Rotina diária: deixa todos os contratos ativos com cobranças até o fim do mês que vem. */
export async function gerarCobrancasDosContratosAtivos(hoje: Date = today()) {
  const contratos = await db.contrato.findMany({
    where: { status: "ATIVO", dataFim: { lte: horizonteDeCobranca(hoje) } },
    orderBy: { numero: "asc" },
    select: { id: true, numero: true },
  });

  const feitos: ResultadoDoContrato[] = [];
  const falhas: Array<{ numero: number; motivo: string }> = [];
  for (const { id, numero } of contratos) {
    try {
      const r = await gerarCobrancasDoContrato(id, hoje);
      if (r && (r.criadas > 0 || r.completouUltimoMes || r.ultimoMesJaPago)) feitos.push(r);
    } catch (erro) {
      // Um contrato com problema não pode impedir a cobrança dos demais.
      console.error("[prazo indeterminado]", id, erro);
      falhas.push({ numero, motivo: erro instanceof Error ? erro.message : "Erro inesperado." });
    }
  }
  return { feitos, falhas };
}
