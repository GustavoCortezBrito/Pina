import type { Pergunta } from "@/lib/seo";

/**
 * Perguntas frequentes do site. Ficam num arquivo à parte para a página montar tanto a seção visível quanto o
 * dado estruturado (FAQPage) com exatamente o mesmo texto. Respostas gerais: o que depende do imóvel ou da
 * pessoa é combinado no atendimento.
 */
export function perguntasDoSite(cidade: string): Pergunta[] {
  return [
    {
      pergunta: "Como faço para alugar um imóvel da Pina's Empreendimentos?",
      resposta:
        "Escolha o imóvel no site, toque em “Tenho interesse” e converse com a equipe pelo WhatsApp: a mensagem já vai com o código do imóvel. Depois combinamos a visita e, se você gostar, seguimos com a documentação e o contrato.",
    },
    {
      pergunta: "Os imóveis do site estão mesmo disponíveis?",
      resposta:
        "Sim. O site mostra somente imóveis marcados como disponíveis no nosso sistema. Assim que um imóvel é alugado, ele sai da lista automaticamente.",
    },
    {
      pergunta: "Quais documentos e garantias são necessários?",
      resposta:
        "Os documentos e a garantia (fiador, caução ou seguro-fiança) variam conforme o imóvel e o perfil de quem vai alugar. A equipe explica tudo no atendimento, antes de você decidir.",
    },
    {
      pergunta: "Como funciona o reajuste do aluguel?",
      resposta:
        "O contrato prevê o reajuste anual por um índice (como o IGP-M), e a data fica registrada no próprio contrato. Você sabe com antecedência quando e como o valor muda.",
    },
    {
      pergunta: "Posso morar com animais de estimação?",
      resposta:
        "Depende do imóvel. Os que aceitam pets trazem um ícone de patinha no cartão e na página do anúncio. Em caso de dúvida, pergunte pelo WhatsApp.",
    },
    {
      pergunta: "O endereço exato aparece no anúncio?",
      resposta:
        "Por segurança, o anúncio mostra o bairro e a cidade. O endereço completo é informado no atendimento, quando a visita é combinada.",
    },
    {
      pergunta: `Os imóveis ficam só em ${cidade}?`,
      resposta: `Sim. Os imóveis anunciados aqui ficam em ${cidade}. Se você procura algo específico, conte pelo WhatsApp o tipo, o bairro e o valor que precisa e a gente avisa quando surgir uma opção.`,
    },
  ];
}
