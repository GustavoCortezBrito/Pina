import { Revelar } from "./animacao";

const PASSOS = [
  {
    titulo: "Escolha o imóvel",
    texto: "Veja fotos reais, valores e todas as características de cada imóvel disponível.",
  },
  {
    titulo: "Chame no WhatsApp",
    texto: "Toque em “Tenho interesse” e a mensagem já vai pronta, com o código do imóvel.",
  },
  {
    titulo: "Agende sua visita",
    texto: "Combine o melhor horário para conhecer o imóvel pessoalmente, sem complicação.",
  },
];

/** "Como funciona": três passos com números gigantes e uma linha fina que liga as colunas. */
export function ComoFunciona() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="titulo-como-funciona"
      className="border-t border-white/10 bg-ink-950 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-14">
        <Revelar>
          <h2 id="titulo-como-funciona" className="mb-14 max-w-3xl text-5xl font-semibold text-white lg:text-6xl">
            Do clique à visita em três passos
          </h2>
        </Revelar>

        <ol className="grid gap-12 md:grid-cols-3 md:gap-8">
          {PASSOS.map((passo, i) => (
            <li key={passo.titulo}>
              <Revelar atraso={i * 0.12} y={32}>
                <div className="border-t border-white/20 pt-6">
                  <span className="font-display text-8xl font-medium leading-none text-primary/90 tabular-nums">
                    0{i + 1}
                  </span>
                  <h3 className="mt-6 text-3xl font-semibold text-white">{passo.titulo}</h3>
                  <p className="body-mono mt-4 text-sand-300">{passo.texto}</p>
                </div>
              </Revelar>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
