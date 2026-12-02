import { LayoutDashboardIcon, LockKeyholeIcon } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { MarcaGigante } from "./marca-gigante";
import { WhatsappIcon } from "./whatsapp-icon";

export type DadosDoRodape = {
  nome: string;
  cidade: string;
  whats: string | null;
  whatsappRotulo: string | null;
  tipos: Array<{ slug: string; plural: string }>;
  logado: boolean;
};

const link = "text-lg font-medium leading-snug text-white transition-colors hover:text-primary";

/**
 * Rodapé no estilo da referência: 4 colunas com títulos mono, linha legal, ícones e a marca gigante cortada na
 * base, com grão e efeito lanterna. Os links por tipo ajudam a navegação e a busca (cada um é uma página própria).
 */
export function Rodape({ dados }: { dados: DadosDoRodape }) {
  const colunas = [
    {
      titulo: "Imóveis",
      itens: [
        { rotulo: "Todos os disponíveis", href: "/#imoveis" },
        ...dados.tipos.map((t) => ({ rotulo: t.plural, href: `/alugar/${t.slug}` })),
      ],
    },
    {
      titulo: "A Pina's",
      itens: [
        { rotulo: "Sobre", href: "/#sobre" },
        { rotulo: "Como funciona", href: "/#como-funciona" },
        { rotulo: "Perguntas frequentes", href: "/#perguntas" },
        { rotulo: "Contato", href: "/#contato" },
      ],
    },
  ];

  return (
    <footer className="overflow-hidden bg-[#0c0a09]">
      <div className="mx-auto max-w-[1600px] px-5 pt-20 sm:px-8 lg:px-14">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4">
          {colunas.map((coluna) => (
            <nav key={coluna.titulo} aria-label={coluna.titulo}>
              <h2 className="label-mono !leading-normal !font-medium !tracking-[0.14em] !text-sand-400">
                {coluna.titulo}
              </h2>
              <ul className="mt-5 space-y-2.5">
                {coluna.itens.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={link}>
                      {item.rotulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="label-mono !leading-normal !font-medium !tracking-[0.14em] !text-sand-400">Atendimento</h2>
            <ul className="mt-5 space-y-2.5">
              {dados.whats && dados.whatsappRotulo && (
                <li>
                  <a href={dados.whats} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-2.5`}>
                    <WhatsappIcon className="size-4 text-[#25D366]" /> {dados.whatsappRotulo}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h2 className="label-mono !leading-normal !font-medium !tracking-[0.14em] !text-sand-400">Equipe</h2>
            <ul className="mt-5 space-y-2.5">
              <li>
                <Link
                  href={dados.logado ? "/painel" : "/login"}
                  className={`${link} inline-flex items-center gap-2.5`}
                >
                  {dados.logado ? <LayoutDashboardIcon className="size-4 text-primary" /> : <LockKeyholeIcon className="size-4 text-primary" />}
                  {dados.logado ? "Abrir o painel" : "Acesso da equipe"}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <address className="mt-12 text-sand-300 not-italic">{dados.cidade}</address>

        <div className="mt-14 grid gap-8 border-t border-white/10 pt-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-lg font-semibold  tracking-wide text-white">
              © {new Date().getFullYear()} {dados.nome}
            </p>
            <p className="mt-3 text-sand-300">Imóveis para alugar em {dados.cidade}. Todos os direitos reservados.</p>
          </div>
          <LogoMark className="hidden size-10 sm:block" />
        </div>
      </div>

      {/* Marca gigante cortada, com grão — o cursor funciona como lanterna. */}
      <MarcaGigante palavra="Pina's" />
    </footer>
  );
}
