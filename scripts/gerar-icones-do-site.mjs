// Gera os ícones em PNG do site a partir do símbolo vetorial (src/app/icon.svg):
//   public/site/logo-512.png  → logotipo do dado estruturado (Google) e do manifesto
//   src/app/apple-icon.png    → ícone da tela inicial do iPhone (180×180)
// Uso: node scripts/gerar-icones-do-site.mjs
import { readFileSync } from "node:fs";
import sharp from "sharp";

const svg = readFileSync("src/app/icon.svg");
await sharp(svg, { density: 600 }).resize(512, 512).png({ compressionLevel: 9 }).toFile("public/site/logo-512.png");
await sharp(svg, { density: 600 }).resize(180, 180).png({ compressionLevel: 9 }).toFile("src/app/apple-icon.png");
console.log("ok: public/site/logo-512.png e src/app/apple-icon.png");
