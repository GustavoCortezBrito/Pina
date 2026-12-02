/**
 * Mídia de ambientação do Hero. O pôster é a imagem que abre a página (primeiro quadro do vídeo); o vídeo foi
 * gerado no Higgsfield a partir dela (veja docs/09-site-publico.md, seção "Vídeo do Hero"). Sem o arquivo de
 * vídeo, o Hero mostra só o pôster: basta pôr `video: undefined`.
 */
export const HERO = {
  poster: "/site/hero.webp",
  video: "/site/hero.mp4" as string | undefined,
};
