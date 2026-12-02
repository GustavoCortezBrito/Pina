import { Revelar } from "./animacao";
import { WhatsappIcon } from "./whatsapp-icon";

export type LinhaDeContato = { rotulo: string; valor: string; href?: string };

/** Chamada final: convida a conversar no WhatsApp e mostra os dados de contato que estiverem cadastrados. */
export function Contato({ whats, linhas }: { whats: string | null; linhas: LinhaDeContato[] }) {
  return (
    <section id="contato" aria-labelledby="titulo-contato" className="border-t border-white/10 bg-ink-950 py-24 lg:py-32">
      <div className="mx-auto grid max-w-[1600px] gap-14 px-5 sm:px-8 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:px-14">
        <Revelar>
          <h2 id="titulo-contato" className="max-w-3xl text-5xl font-semibold text-white lg:text-7xl">
            Não encontrou o que procura?
          </h2>
          <p className="body-mono mt-7 max-w-xl text-sand-200">
            Conte pelo WhatsApp o que você precisa — tipo de imóvel, bairro e valor — e a gente te ajuda a encontrar.
          </p>
          {whats && (
            <a
              href={whats}
              target="_blank"
              rel="noopener noreferrer"
              id="cta-whatsapp"
              className="btn-brand mt-9 inline-flex items-center gap-2.5 rounded-md px-8 py-4"
            >
              <WhatsappIcon className="size-4" /> Conversar agora
            </a>
          )}
        </Revelar>

        <Revelar atraso={0.1} className="self-end">
          <dl className="panel-line divide-y divide-white/12 overflow-hidden">
            {linhas.map((linha) => (
              <div key={linha.rotulo} className="grid gap-1 px-5 py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
                <dt className="label-mono self-center">{linha.rotulo}</dt>
                <dd className="text-lg text-white">
                  {linha.href ? (
                    <a
                      href={linha.href}
                      {...(linha.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-primary"
                    >
                      {linha.valor}
                    </a>
                  ) : (
                    linha.valor
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Revelar>
      </div>
    </section>
  );
}
