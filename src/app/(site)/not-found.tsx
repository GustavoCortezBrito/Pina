import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <main id="conteudo" className="mx-auto max-w-3xl px-5 py-24 text-center sm:py-32">
      <LogoMark className="mx-auto size-14 text-brand" />
      <p className="label-mono mt-8">Erro 404</p>
      <h1 className="mt-4 text-5xl font-semibold text-white sm:text-7xl">Este imóvel não está mais disponível</h1>
      <p className="body-mono mx-auto mt-6 max-w-md text-sand-300">
        Ele pode ter sido alugado ou a página mudou de endereço. Veja os outros imóveis disponíveis.
      </p>
      <Link href="/#imoveis" className="btn-brand mt-10 inline-flex items-center gap-2.5 rounded-md px-8 py-4">
        <ArrowLeftIcon className="size-4" aria-hidden /> Ver imóveis disponíveis
      </Link>
    </main>
  );
}
