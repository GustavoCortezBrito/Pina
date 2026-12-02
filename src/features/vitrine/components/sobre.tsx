import { CheckIcon } from "lucide-react";
import Image from "next/image";
import { Revelar } from "./animacao";
import { WhatsappIcon } from "./whatsapp-icon";

const DESTAQUES = [
  "Fotos reais de cada imóvel",
  "Valor do aluguel e do condomínio à vista",
  "Atendimento direto pelo WhatsApp",
  "Visita marcada no horário que for melhor para você",
  "Contrato claro, com o reajuste anual previsto",
];

/**
 * "A Pina's": título grande, imagem larga e texto em duas colunas (o bloco "Amplifying engine sounds" da
 * referência). A imagem é a foto de um imóvel disponível, quando há; senão, a do Hero.
 */
export function Sobre({
  cidade,
  foto,
  whats,
}: {
  cidade: string;
  /** Id da foto de um imóvel disponível. */
  foto: string | null;
  whats: string | null;
}) {
  return (
    <section id="sobre" aria-labelledby="titulo-sobre" className="bg-black py-24 lg:py-32">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <Revelar>
          <h2 id="titulo-sobre" className="mb-10 max-w-4xl text-5xl font-semibold text-white lg:text-7xl">
            Aluguel em {cidade}, direto com quem administra
          </h2>
        </Revelar>

        <Revelar y={36} duracao={1}>
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md bg-ink-900 lg:aspect-[21/9]">
            {foto ? (
              <img
                src={`/api/vitrine/foto/${foto}?grande=1`}
                alt="Imóvel disponível para alugar da Pina's Empreendimentos"
                loading="lazy"
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <Image
                src="/site/hero.webp"
                alt="Casa moderna ao entardecer"
                fill
                sizes="(min-width: 1600px) 1500px, 100vw"
                className="object-cover"
              />
            )}
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          </div>
        </Revelar>

        <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Revelar className="space-y-5">
            <p className="text-xl leading-relaxed text-sand-100">
              A Pina&apos;s Empreendimentos administra imóveis para locação em {cidade}: casas, apartamentos, kitnets
              e salas comerciais. Aqui você vê o que está livre agora, com fotos reais e o valor do aluguel, e fala
              direto com a equipe pelo WhatsApp.
            </p>
            <p className="leading-relaxed text-sand-300">
              Cada imóvel tem contrato, cobrança e acompanhamento organizados em um sistema próprio. Isso deixa o dia a
              dia do aluguel mais simples e transparente, para quem mora e para quem aluga.
            </p>
          </Revelar>

          <Revelar atraso={0.1} className="space-y-8">
            <ul className="divide-y divide-white/12 border-y border-white/12">
              {DESTAQUES.map((item) => (
                <li key={item} className="flex items-center gap-4 py-4 text-sand-100">
                  <CheckIcon className="size-5 shrink-0 text-primary" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            {whats && (
              <a
                href={whats}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-line inline-flex items-center gap-2.5 rounded-md px-7 py-4"
              >
                <WhatsappIcon className="size-4" /> Falar com a equipe
              </a>
            )}
          </Revelar>
        </div>
      </div>
    </section>
  );
}
