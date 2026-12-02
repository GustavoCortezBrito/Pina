import { jsonLdParaHtml } from "@/lib/seo";

/**
 * Dado estruturado (schema.org) da página. É um bloco de dados, não código: a política de segurança (CSP) não o
 * bloqueia e ele não executa nada. O texto passa por `jsonLdParaHtml`, que impede que um "</script>" digitado
 * num cadastro feche a tag.
 */
export function JsonLd({ dados }: { dados: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdParaHtml(dados) }} />;
}
