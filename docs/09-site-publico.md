# 9. Site público: design "Atelier", vídeo do Hero e SEO

A página inicial (`/`), as páginas por tipo (`/alugar/casas`...) e a página de cada imóvel (`/imovel/[id]`) seguem o
design **"Atelier"**: a linguagem do site do Bugatti (preto de galeria, vídeo/imagem em tela cheia, títulos
condensados em caixa-alta, rótulos em mono, painéis de linha fina, números gigantes), já adaptada no projeto da Alfa
Esquadrias, agora com o **laranja e o símbolo da Pina's**. Tudo fica dentro da classe `.atelier`, então o painel
interno não muda.

## 9.1 Da referência para a Pina's

| Referência (Bugatti / projeto Alfa) | Pina's |
| ----------------------------------- | ------ |
| Tela de marca ao abrir | `Carregando`: símbolo "P" desenhado em traço, cortina sobe (CSS puro, ~1,6 s, só na abertura do site) |
| Hero em vídeo, MENU · marca · contato | `Hero` (curto, para os imóveis aparecerem logo na primeira tela; vídeo do Higgsfield + pôster) e `Cabecalho` (MENU · marca · WhatsApp · cadeado da equipe) |
| Nome do modelo + frase em mono | Símbolo, **H1 "Imóveis para alugar em Barretos"**, chamada (editável em Configurações → Site), contador de imóveis, 2 botões |
| Pílula branca flutuante | `Pilula`: Imóveis · Números · Sobre · Como funciona · Perguntas · Contato · Topo |
| Exterior design: grade de 3 colunas | `Filtros` (abas por tipo + quartos, valor, bairro) e `ListaImoveis` (cartões `VitrineCard`) |
| Interior design: 2 colunas | `ExplorarTipos`: 2 colunas de fotos grandes, cada uma leva à página do tipo |
| "Amplifying engine sounds": título + imagem larga | `Sobre`: título grande, foto larga de um imóvel, duas colunas e lista |
| (passos) | `ComoFunciona`: 3 passos com números gigantes |
| (perguntas) | `Faq`: 7 perguntas (também vão para o dado estruturado FAQPage) |
| Rodapé 4 colunas + marca gigante com grão | `Rodape` + `MarcaGigante` ("PINA'S" apagado; o cursor acende em branco → laranja) |
| Botão flutuante | `WhatsappFlutuante` (some na página do imóvel, que já tem o botão no cartão de preço e a barra do celular) |

Arquivos: `src/features/vitrine/components/*`, textos em `perguntas.ts` e `tipos.ts`, mídia em `media.ts`, rolagem em
`rolagem.ts`, páginas em `src/app/(site)/*`, estilos (`.atelier`, `.label-mono`, `.btn-*`, `.at-loader*`) em
`src/app/globals.css`.

## 9.2 Design

**Cores** (tokens em `globals.css`): `ink-950` `#0b0908` (fundo, preto quente), `ink-850` painéis, `sand-100…500`
(texto secundário; nunca `sand-500` como cor de texto, só decoração), `paper` `#f4f1ec` (pílula e botão claro) e o
**laranja da marca** (`primary`/`brand`) em poucos lugares: símbolo, botão principal (`btn-brand`), palavra "Barretos"
no título, sublinhado da seção ativa, barras de progresso e números dos passos. O site é sempre escuro (a classe `dark`
do wrapper troca os tokens do shadcn), independente do tema do navegador.

**Tipografia**: a mesma **Inter** do sistema de gestão, em frase normal (sem caixa-alta nem fonte condensada), títulos
semibold com espaçamento levemente fechado, rótulos pequenos em caixa-alta espaçada (`.label-mono`, só o nome ficou) e
botões em semibold. `font-display` e `font-label` apontam para a Inter. Não há mais fontes extras no site.

**Movimento** (biblioteca `motion`, a mesma do framer-motion, com `LazyMotion` e componentes `m.*`; curva
`cubic-bezier(.22,1,.36,1)`): entrada do Hero (linhas do título sobem de dentro de uma máscara), parallax do fundo e
texto que some ao rolar, contador do número de imóveis, `Revelar` (sobe e aparece ao entrar na tela), troca de capítulo
dos Destaques, sublinhado das abas que desliza (`layoutId`), menu em tela cheia, pílula que entra e sai, lanterna do
rodapé (mola), vídeo que se dissolve no loop. Rolagem suave com **Lenis** só nas páginas de lista (a página do imóvel
tem galeria em tela cheia e usa a rolagem nativa). Respeita "reduzir movimento": sem Lenis, sem vídeo, sem
deslocamentos.

## 9.3 Vídeo do Hero (Higgsfield)

O vídeo em `public/site/hero.mp4` foi gerado com o **CLI do Higgsfield** (`higgsfield`, já instalado nesta máquina e
conectado à conta do Gustavo) a partir do pôster `public/site/hero.webp` (imagem → vídeo):

```bash
higgsfield generate create minimax_hailuo \
  --prompt "Photorealistic cinematic shot, tripod with an extremely slow and subtle push-in. A modern two-storey house at dusk: warm interior lights glow and flicker softly, palm fronds sway gently in a light breeze, the pool water ripples softly with reflections, orange sunset sky. Stable rigid architecture, no distortion, no people, no text, no logos, no camera shake." \
  --start-image public/site/hero.webp
higgsfield generate wait <id do job>          # depois baixe o result_url
node scripts/mp4-faststart.mjs hero.mp4       # índice no início do arquivo
```

- Modelo: **MiniMax Hailuo 2.3**, 768p, 6 s, sem áudio. Resultado: 1376×768, H.264, 5,9 s, **1,1 MB**. Custou **6 créditos**
  (a conta é do plano gratuito, com 6 créditos; ficou com 0). Antes, os modelos Seedance 2.0 Mini, Grok Imagine Lite e
  Veo 3.1 Lite foram recusados pela API (`job_minimum_basic_plan_required` / "Pro or Ultimate plan required"); nada foi
  cobrado nessas tentativas.
- `scripts/mp4-faststart.mjs` move o índice (`moov`) para o início do arquivo, sem reencodar. Sem isso o navegador baixa o
  vídeo duas vezes (2,2 MB em vez de 1,1 MB).
- **Loop**: o último quadro é diferente do primeiro, então `FundoMidia` não usa `loop`: 1 s antes do fim o vídeo se
  dissolve no pôster (que é o quadro inicial), volta ao início e reaparece. O pôster é também a imagem de LCP e o fallback
  (reduzir movimento, economia de dados, falha de rede, Safari com autoplay bloqueado).
- Para trocar o vídeo: substitua `public/site/hero.mp4` (e o pôster, se a primeira cena mudar) e rode o faststart.
  Para desligar: `HERO.video = undefined` em `src/features/vitrine/media.ts`.
- Com um plano pago dá para refazer em 1080p com `seedance_2_0` e `--end-image` igual ao `--start-image` (loop perfeito,
  sem dissolvência). Meça o custo antes: `higgsfield generate cost <modelo> ...` (não cobra).

`scripts/gerar-icones-do-site.mjs` gera `public/site/logo-512.png` e `src/app/apple-icon.png` a partir do `icon.svg`. A
imagem de compartilhamento `public/site/og.jpg` (1200×630) é o pôster com a marca e o título, nas fontes do site.

## 9.4 SEO

| Item | Onde |
| ---- | ---- |
| Título, descrição, `canonical`, Open Graph, Twitter Card, robots, `geo.region` | `metadata` do layout do site e `metadadosDaPagina()` (`features/vitrine/metadata.ts`) em cada página |
| Cada página define **todo** o `openGraph`/`twitter` (no Next, o filho substitui o objeto do pai, não mescla) | `metadadosDaPagina()` |
| Páginas por tipo, com endereço, título, H1, texto de apresentação e lista própria | `/alugar/casas`, `/apartamentos`, `/kitnets`, `/salas-comerciais`, `/galpoes`, `/terrenos` (textos em `tipos.ts`) |
| Dado estruturado: empresa (`RealEstateAgent`) + `WebSite` em todas as páginas; `ItemList` nas listas; `FAQPage` na home; `BreadcrumbList` nas páginas internas; `RealEstateListing` com `Offer` (aluguel mensal em BRL, `LeaseOut`) em cada imóvel | `lib/seo.ts` + `<JsonLd />` |
| O JSON-LD escapa `<` e os separadores U+2028/2029, para um "</script>" digitado num cadastro não quebrar a página | `jsonLdParaHtml()` (testado em `tests/unit/site-seo.test.ts`) |
| `sitemap.xml`: home, tipos com imóvel e cada imóvel, com `lastModified` e até 5 fotos por imóvel (mapa de imagens) | `src/app/sitemap.ts` |
| `robots.txt`: libera o site e as fotos dos anúncios (`/api/vitrine/foto/`), bloqueia painel, login e APIs | `src/app/robots.ts` |
| `manifest.webmanifest`, ícones, `theme-color` escuro | `src/app/manifest.ts`, `icon.svg`, `apple-icon.png` |
| Filtros combinados e páginas fora do intervalo ficam `noindex, follow`; a paginação simples (`?page=2`) tem `canonical` próprio | `generateMetadata` da home e das páginas por tipo |
| Imóvel alugado/removido e tipo inexistente respondem **404 de verdade** (o `loading.tsx` da raiz foi removido porque o streaming faria o Next responder 200) | `(site)/not-found.tsx`; o carregamento do painel ficou em `(app)/loading.tsx` |
| HTML semântico: um `<h1>` por página, `<main id="conteudo">`, trilha, `<nav>` com rótulos, `<address>`, texto alternativo em todas as fotos, link "Pular para o conteúdo" | componentes |
| Desempenho: pôster como LCP com `priority`, vídeo só depois da hidratação e pausado fora da tela, fotos `lazy`, CLS ≈ 0 (medido: LCP 1,2 s no desktop e 1,6 s em 4G lento com CPU 4× mais lenta) | `FundoMidia`, `Hero` |

**Domínio canônico**: vem de `BETTER_AUTH_URL` (`https://pinasempreendimentos.com.br`). Sitemap, robots, canonical,
Open Graph e JSON-LD usam sempre esse valor; se o domínio mudar, mude a variável e reinicie o serviço.

**Dados que aparecem no site**: só o que está em Configurações → **Site** (WhatsApp e chamada) e a cidade. O endereço,
telefone, e-mail e razão social do **locador** são dados de contrato e **não** são publicados. Se o Rafael quiser
publicar endereço/e-mail da imobiliária (bom para o SEO local), o certo é criar campos públicos próprios em Configurações
→ Site, em vez de reaproveitar os do locador.

**Palavras-chave alvo**: imóveis para alugar em Barretos · casas para alugar em Barretos · apartamentos para alugar em
Barretos · salas comerciais para alugar em Barretos · kitnets para alugar em Barretos · Pina's Empreendimentos.

**Pendências (ação do cliente/marketing)**
- [ ] Google Search Console: verificar a propriedade (domínio), enviar `https://pinasempreendimentos.com.br/sitemap.xml`
      e pedir a indexação da página inicial.
- [ ] Google Meu Negócio (perfil, fotos, horário, WhatsApp, link do site) e, depois, `sameAs` no dado estruturado
      (Instagram/Facebook/Google Maps) e endereço público.
- [ ] Bing Webmaster Tools; Instagram e perfil do WhatsApp Business apontando para o site.
- [ ] Medição (Search Console + um contador sem cookies, ou GA4 com aviso de privacidade) e **política de privacidade**
      se for medir (hoje o site não coleta dado pessoal nem usa cookies).
- [ ] Revisar o texto das perguntas frequentes e da seção "Sobre" com o Rafael (são textos gerais, escritos sem consulta).
- [ ] Testar com o Rich Results Test (https://search.google.com/test/rich-results) e o Schema Markup Validator
      (https://validator.schema.org/) depois do deploy.

## 9.5 Regras ao evoluir

1. Tipografia = Inter, como o painel: sem caixa-alta nos títulos, sem fonte condensada nem mono.
2. Texto sobre imagem: branco, com véu de gradiente (contraste ≥ 4,5:1). Nunca `sand-500` como texto.
3. Seções alternam `black` e `ink-950`; painéis usam `.panel-line`; botão principal `btn-brand`, claro `btn-paper`, contorno `btn-line`.
4. Todo movimento novo responde a uma ação da pessoa ou é o momento do Hero/Destaques; use `m.*` (o `LazyMotion` é `strict`).
5. `useScroll({ target })` é deslocado pelo `scroll-padding-top` do `<html>` (6rem): para elementos no topo da página use
   `useScroll()` e `scrollY`.
6. Não publique dados do cadastro do locador nem endereço exato dos imóveis.
7. Página nova: `metadadosDaPagina()`, `canonical`, entrada no `sitemap.ts`, e inclua o caminho em `proxy.ts` (`publica`)
   e em `robots.ts`; senão o proxy manda o visitante para o login.
