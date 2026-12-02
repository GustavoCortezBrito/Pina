import "dotenv/config";
import { gerarCobrancasDosContratosAtivos } from "../src/features/contratos/services/renovacao-servidor";

// Rotina diária (cron na VPS): gera as cobranças dos contratos ativos que passaram do prazo assinado (prazo
// indeterminado), até o fim do mês que vem. Pode rodar quantas vezes quiser: só cria o que falta.
const { feitos, falhas } = await gerarCobrancasDosContratosAtivos();

console.log(JSON.stringify({ quando: new Date().toISOString(), contratos: feitos, falhas }));
process.exit(falhas.length > 0 ? 1 : 0);
