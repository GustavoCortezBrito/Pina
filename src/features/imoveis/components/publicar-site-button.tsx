"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useAction } from "@/components/shared/use-action";
import { Button } from "@/components/ui/button";
import { alterarPublicacaoImovel } from "../actions";

/**
 * Todo imóvel Disponível aparece no site sozinho. Este botão só serve para esconder um imóvel específico
 * (ex.: reservado para alguém) e mostrá-lo de novo.
 */
export function PublicarSiteButton({
  id,
  publicado,
  disponivel,
}: {
  id: string;
  publicado: boolean;
  disponivel: boolean;
}) {
  const { pending, run } = useAction();

  const rotulo = !publicado
    ? "Escondido do site"
    : disponivel
      ? "Aparece no site"
      : "Aparece no site quando disponível";

  return (
    <Button
      variant={publicado && disponivel ? "default" : "outline"}
      disabled={pending}
      title={publicado ? "Clique para esconder este imóvel do site." : "Clique para voltar a mostrar este imóvel no site."}
      onClick={() => run(() => alterarPublicacaoImovel(id, !publicado))}
    >
      {publicado ? <EyeIcon /> : <EyeOffIcon />} {rotulo}
    </Button>
  );
}
