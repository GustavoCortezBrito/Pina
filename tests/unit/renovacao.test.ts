import { describe, expect, it } from "vitest";
import { calcularDataFim } from "@/features/contratos/services/cobrancas";
import {
  aluguelDaCompetencia,
  cronogramaInicial,
  horizonteDeCobranca,
  planejarCobrancas,
  prazoIndeterminado,
  type UltimaCobranca,
} from "@/features/contratos/services/renovacao";
import { toISODate, utcDate } from "@/lib/dates";

const hoje = utcDate(2026, 12, 2);

const contrato = {
  diaVencimento: 10,
  valorAluguel: 150_000,
  valorEncargos: 20_000,
  aluguelAntecipado: false,
};

const base = {
  diaVencimento: 10,
  aluguelAntecipado: false,
  aluguelDoMes: () => 150_000,
  valorEncargos: 20_000,
};

const ultima = (competencia: Date, periodoFim: Date, status: UltimaCobranca["status"] = "PENDENTE"): UltimaCobranca => ({
  id: "c-ultima",
  competencia,
  periodoInicio: competencia,
  periodoFim,
  desconto: 0,
  status,
});

const meses = (cobrancas: Array<{ competencia: Date }>) => cobrancas.map((c) => toISODate(c.competencia).slice(0, 7));

describe("horizonte das cobranças", () => {
  it("é o fim do mês que vem, inclusive na virada do ano e em fevereiro", () => {
    expect(toISODate(horizonteDeCobranca(hoje))).toBe("2027-01-31");
    expect(toISODate(horizonteDeCobranca(utcDate(2027, 1, 31)))).toBe("2027-02-28");
  });
});

describe("contrato antigo, com prazo vencido, cadastrado no sistema", () => {
  // O caso do cliente: começou em 2023, 36 meses, acabou em julho de 2026 e a pessoa continua morando.
  const params = { ...contrato, dataInicio: utcDate(2023, 7, 15), prazoMeses: 36, hoje };

  it("continua cobrando mês a mês, do mês escolhido até o mês que vem", () => {
    const c = cronogramaInicial({ ...params, ativo: true, primeiraCompetencia: utcDate(2026, 12, 1) });
    expect(meses(c)).toEqual(["2026-12", "2027-01"]);
    expect(c.every((x) => !x.proporcional && x.valorTotal === 170_000)).toBe(true);
    expect(toISODate(c[0].vencimento)).toBe("2027-01-10");
  });

  it("cobrando desde antes do fim do prazo, o mês em que o prazo acabou vale inteiro e não há buraco", () => {
    const c = cronogramaInicial({ ...params, ativo: true, primeiraCompetencia: utcDate(2026, 6, 1) });
    expect(meses(c)).toEqual(["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01"]);
    const julho = c[1];
    expect(julho.proporcional).toBe(false);
    expect(julho.valorTotal).toBe(170_000);
    expect(toISODate(julho.periodoFim)).toBe("2026-07-31");
  });

  it("se o inquilino já saiu, entra só o prazo assinado (histórico)", () => {
    const c = cronogramaInicial({ ...params, ativo: false, primeiraCompetencia: utcDate(2026, 6, 1) });
    expect(meses(c)).toEqual(["2026-06", "2026-07"]);
    expect(c[1].proporcional).toBe(true);
    expect(cronogramaInicial({ ...params, ativo: false, primeiraCompetencia: utcDate(2026, 12, 1) })).toEqual([]);
  });

  it("primeira competência além do mês que vem ainda gera a cobrança daquele mês", () => {
    const c = cronogramaInicial({ ...params, ativo: true, primeiraCompetencia: utcDate(2027, 3, 1) });
    expect(meses(c)).toEqual(["2027-03"]);
  });
});

describe("contrato novo", () => {
  it("dentro do prazo gera só o prazo assinado", () => {
    const c = cronogramaInicial({ ...contrato, dataInicio: utcDate(2026, 12, 1), prazoMeses: 12, ativo: true, primeiraCompetencia: null, hoje });
    expect(c).toHaveLength(12);
    expect(meses(c)[11]).toBe("2027-11");
  });
});

describe("rotina: o que falta num contrato ativo", () => {
  const dataInicio = utcDate(2024, 1, 24);
  const dataFim = calcularDataFim(dataInicio, 36); // 23/01/2027

  it("não mexe em contrato cujo prazo termina depois do mês que vem", () => {
    const plano = planejarCobrancas({ ...base, dataInicio, dataFim: utcDate(2027, 6, 23), ultima: null, ate: horizonteDeCobranca(hoje) });
    expect(plano).toEqual({ complemento: null, ultimoMesJaPago: false, novas: [] });
  });

  it("perto do fim, completa o último mês proporcional", () => {
    const plano = planejarCobrancas({ ...base, dataInicio, dataFim, ultima: ultima(utcDate(2027, 1, 1), dataFim), ate: horizonteDeCobranca(hoje) });
    expect(plano.complemento).toMatchObject({ id: "c-ultima", valorTotal: 170_000, proporcional: false });
    expect(toISODate(plano.complemento!.periodoFim)).toBe("2027-01-31");
    expect(plano.novas).toEqual([]);
  });

  it("no mês seguinte gera o próximo mês inteiro", () => {
    const plano = planejarCobrancas({
      ...base,
      dataInicio,
      dataFim,
      ultima: ultima(utcDate(2027, 1, 1), utcDate(2027, 1, 31)),
      ate: horizonteDeCobranca(utcDate(2027, 1, 1)),
    });
    expect(plano.complemento).toBeNull();
    expect(meses(plano.novas)).toEqual(["2027-02"]);
    expect(plano.novas[0].valorTotal).toBe(170_000);
  });

  it("depois de meses parada, recupera todos os meses que faltam (o contrato continua ativo)", () => {
    const plano = planejarCobrancas({
      ...base,
      dataInicio,
      dataFim,
      ultima: ultima(utcDate(2027, 2, 1), utcDate(2027, 2, 28)),
      ate: horizonteDeCobranca(utcDate(2027, 6, 5)),
    });
    expect(meses(plano.novas)).toEqual(["2027-03", "2027-04", "2027-05", "2027-06", "2027-07"]);
  });

  it("rodar de novo não cria nada", () => {
    const plano = planejarCobrancas({
      ...base,
      dataInicio,
      dataFim,
      ultima: ultima(utcDate(2027, 2, 1), utcDate(2027, 2, 28)),
      ate: horizonteDeCobranca(utcDate(2027, 1, 20)),
    });
    expect(plano.novas).toEqual([]);
  });

  it("último mês já pago pelo proporcional não é alterado, mas os meses seguintes são gerados", () => {
    const plano = planejarCobrancas({ ...base, dataInicio, dataFim, ultima: ultima(utcDate(2027, 1, 1), dataFim, "PAGO"), ate: horizonteDeCobranca(utcDate(2027, 1, 5)) });
    expect(plano.complemento).toBeNull();
    expect(plano.ultimoMesJaPago).toBe(true);
    expect(meses(plano.novas)).toEqual(["2027-02"]);
  });

  it("sem nenhuma cobrança lançada, começa no mês atual (o passado não vira dívida)", () => {
    const plano = planejarCobrancas({ ...base, dataInicio: utcDate(2020, 1, 1), dataFim: utcDate(2022, 12, 31), ultima: null, ate: horizonteDeCobranca(hoje) });
    expect(meses(plano.novas)).toEqual(["2026-12", "2027-01"]);
  });
});

describe("aluguel de cada mês", () => {
  const reajustes = [
    { competenciaInicio: utcDate(2027, 3, 15), valorAnterior: 150_000, valorNovo: 160_000, criadoEm: utcDate(2026, 12, 1) },
  ];

  it("sem reajuste, vale o do contrato", () => {
    expect(aluguelDaCompetencia(utcDate(2027, 5, 1), 150_000, [])).toBe(150_000);
  });

  it("reajuste lançado com antecedência só vale a partir da vigência, mesmo sem mudar o valor do contrato", () => {
    expect(aluguelDaCompetencia(utcDate(2027, 3, 1), 150_000, reajustes)).toBe(150_000);
    expect(aluguelDaCompetencia(utcDate(2027, 4, 1), 150_000, reajustes)).toBe(160_000);
    expect(aluguelDaCompetencia(utcDate(2028, 4, 1), 150_000, reajustes)).toBe(160_000);
  });
});

describe("situação exibida", () => {
  it("é prazo indeterminado só quando o contrato está ativo e o prazo assinado já passou", () => {
    const dataFim = utcDate(2026, 7, 14);
    expect(prazoIndeterminado({ status: "ATIVO", dataFim }, hoje)).toBe(true);
    expect(prazoIndeterminado({ status: "ENCERRADO", dataFim }, hoje)).toBe(false);
    expect(prazoIndeterminado({ status: "ATIVO", dataFim: utcDate(2027, 7, 14) }, hoje)).toBe(false);
  });
});
