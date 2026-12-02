import type { Metadata, Viewport } from "next";
import { AnimacaoProvider } from "@/features/vitrine/components/animacao";
import { Cabecalho } from "@/features/vitrine/components/cabecalho";
import { JsonLd } from "@/features/vitrine/components/json-ld";
import { Rodape } from "@/features/vitrine/components/rodape";
import { WhatsappFlutuante } from "@/features/vitrine/components/whatsapp-flutuante";
import { IMAGEM_PADRAO, NOME_DO_SITE } from "@/features/vitrine/metadata";
import { resumoVitrine } from "@/features/vitrine/queries";
import { separarCidade, TIPOS_PUBLICOS } from "@/features/vitrine/tipos";
import { formatarWhatsapp, linkWhatsapp } from "@/features/vitrine/whatsapp";
import { grafoDoSite } from "@/lib/seo";
import { getSession } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

const DESCRICAO =
  "Casas, apartamentos, kitnets e salas comerciais para alugar em Barretos/SP. Fotos reais, valor do aluguel à vista e atendimento direto pelo WhatsApp.";

export const metadata: Metadata = {
  title: { default: `Imóveis para alugar em Barretos/SP | ${NOME_DO_SITE}`, template: `%s | ${NOME_DO_SITE}` },
  description: DESCRICAO,
  applicationName: NOME_DO_SITE,
  authors: [{ name: NOME_DO_SITE }],
  creator: NOME_DO_SITE,
  publisher: NOME_DO_SITE,
  category: "real estate",
  keywords: [
    "imóveis para alugar em Barretos",
    "aluguel de casas em Barretos",
    "apartamentos para alugar em Barretos",
    "salas comerciais para alugar em Barretos",
    "kitnets para alugar em Barretos",
    "imobiliária em Barretos",
    "Pina's Empreendimentos",
  ],
  formatDetection: { telephone: true, address: false, email: false },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: NOME_DO_SITE,
    url: "/",
    title: `Imóveis para alugar em Barretos/SP | ${NOME_DO_SITE}`,
    description: DESCRICAO,
    images: [IMAGEM_PADRAO],
  },
  twitter: {
    card: "summary_large_image",
    title: `Imóveis para alugar em Barretos/SP | ${NOME_DO_SITE}`,
    description: DESCRICAO,
    images: [IMAGEM_PADRAO.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  other: { "geo.region": "BR-SP", "geo.placename": "Barretos" },
};

export const viewport: Viewport = {
  themeColor: "#0b0908",
  colorScheme: "dark",
};

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ site, locador }, session, resumo] = await Promise.all([getSettings(), getSession(), resumoVitrine()]);
  const whats = linkWhatsapp(site.whatsapp);
  const textoCidade = locador.cidade || "Barretos/SP";
  const { cidade, uf } = separarCidade(textoCidade);
  const logado = Boolean(session);
  const whatsappRotulo = site.whatsapp ? formatarWhatsapp(site.whatsapp) : null;
  // Só linka as páginas de tipo que têm imóvel disponível (página vazia não ajuda ninguém).
  const tipos = TIPOS_PUBLICOS.filter((t) => (resumo.porTipo[t.tipo] ?? 0) > 0).map((t) => ({ slug: t.slug, plural: t.plural }));

  return (
    <AnimacaoProvider>
      {/* Sem JavaScript as animações de entrada não rodam: garante que nada fique escondido (o HTML já traz o
          estado inicial de cada animação no atributo style). */}
      <noscript>
        <style>
          {'[data-revelar],[style*="opacity:0"],[style*="opacity: 0"],[style*="translate"]{opacity:1!important;transform:none!important}'}
        </style>
      </noscript>

      <JsonLd
        dados={grafoDoSite({
          nome: NOME_DO_SITE,
          descricao: `${site.chamada || DESCRICAO} Fotos reais e atendimento direto pelo WhatsApp.`,
          cidade,
          uf,
          logo: "/site/logo-512.png",
          imagem: IMAGEM_PADRAO.url,
          whatsapp: site.whatsapp || undefined,
        })}
      />

      <div className={cn("atelier dark relative flex min-h-svh flex-col")}>
        <a
          href="#conteudo"
          className="label-mono sr-only z-[100] rounded-md bg-paper px-4 py-3 !text-ink-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Pular para o conteúdo
        </a>

        <Cabecalho
          whats={whats}
          logado={logado}
          menu={{ nome: NOME_DO_SITE, cidade: textoCidade, whatsappRotulo, tipos }}
        />

        <div className="flex-1">{children}</div>

        <Rodape
          dados={{ nome: locador.nome || NOME_DO_SITE, cidade: textoCidade, whats, whatsappRotulo, tipos, logado }}
        />

        {whats && <WhatsappFlutuante whats={whats} />}
      </div>
    </AnimacaoProvider>
  );
}
