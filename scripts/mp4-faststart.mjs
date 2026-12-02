// Move o índice ("moov") do MP4 para o início do arquivo, sem reencodar (o mesmo que `ffmpeg -movflags +faststart`).
// Com o índice no começo, o navegador começa a tocar com um único download sequencial; com ele no fim, baixa
// o arquivo duas vezes (uma para tocar, outra para achar o índice). O vídeo do Hero passa por aqui.
//
// Uso: node scripts/mp4-faststart.mjs entrada.mp4 [saida.mp4]   (sem saída, reescreve a entrada)
import { readFileSync, writeFileSync } from "node:fs";

const [entrada, saida = entrada] = process.argv.slice(2);
if (!entrada) {
  console.error("Uso: node scripts/mp4-faststart.mjs entrada.mp4 [saida.mp4]");
  process.exit(1);
}

const buf = readFileSync(entrada);

/** Lê os átomos de uma região: { tipo, inicio, tamanho, cabecalho }. */
function atomos(inicio, fim) {
  const lista = [];
  let pos = inicio;
  while (pos + 8 <= fim) {
    let tamanho = buf.readUInt32BE(pos);
    const tipo = buf.toString("latin1", pos + 4, pos + 8);
    let cabecalho = 8;
    if (tamanho === 1) {
      tamanho = Number(buf.readBigUInt64BE(pos + 8));
      cabecalho = 16;
    } else if (tamanho === 0) {
      tamanho = fim - pos;
    }
    if (tamanho < cabecalho || pos + tamanho > fim) throw new Error(`Átomo "${tipo}" inválido em ${pos}`);
    lista.push({ tipo, inicio: pos, tamanho, cabecalho });
    pos += tamanho;
  }
  return lista;
}

const topo = atomos(0, buf.length);
const moov = topo.find((a) => a.tipo === "moov");
const mdat = topo.find((a) => a.tipo === "mdat");
if (!moov || !mdat) throw new Error("Arquivo sem moov ou mdat: não parece um MP4.");
if (moov.inicio < mdat.inicio) {
  console.log("O índice já está no início: nada a fazer.");
  if (saida !== entrada) writeFileSync(saida, buf);
  process.exit(0);
}

// Cópia do moov, com os deslocamentos dos blocos de dados (stco/co64) somados ao tamanho do moov,
// porque o mdat passa a começar depois dele.
const novoMoov = Buffer.from(buf.subarray(moov.inicio, moov.inicio + moov.tamanho));
const CONTAINERS = new Set(["moov", "trak", "mdia", "minf", "stbl"]);
let ajustados = 0;

function corrigir(inicio, fim) {
  let pos = inicio;
  while (pos + 8 <= fim) {
    const tamanho = novoMoov.readUInt32BE(pos);
    const tipo = novoMoov.toString("latin1", pos + 4, pos + 8);
    if (tamanho < 8) throw new Error(`Átomo "${tipo}" com tamanho inválido`);
    if (CONTAINERS.has(tipo)) corrigir(pos + 8, pos + tamanho);
    if (tipo === "stco") {
      const n = novoMoov.readUInt32BE(pos + 12);
      for (let i = 0; i < n; i++) {
        const p = pos + 16 + i * 4;
        const novo = novoMoov.readUInt32BE(p) + moov.tamanho;
        if (novo > 0xffffffff) throw new Error("Deslocamento passa de 4 GB: use ffmpeg.");
        novoMoov.writeUInt32BE(novo, p);
      }
      ajustados += n;
    } else if (tipo === "co64") {
      const n = novoMoov.readUInt32BE(pos + 12);
      for (let i = 0; i < n; i++) {
        const p = pos + 16 + i * 8;
        novoMoov.writeBigUInt64BE(novoMoov.readBigUInt64BE(p) + BigInt(moov.tamanho), p);
      }
      ajustados += n;
    }
    pos += tamanho;
  }
}
corrigir(8, novoMoov.length);

// ftyp primeiro, depois o moov, depois o resto na ordem original (free, mdat...).
const partes = [];
for (const a of topo) {
  if (a.tipo === "moov") continue;
  partes.push(buf.subarray(a.inicio, a.inicio + a.tamanho));
  if (a.tipo === "ftyp") partes.push(novoMoov);
}
if (!topo.some((a) => a.tipo === "ftyp")) partes.unshift(novoMoov);

writeFileSync(saida, Buffer.concat(partes));
console.log(`ok: moov (${moov.tamanho} bytes) movido para o início; ${ajustados} deslocamentos ajustados → ${saida}`);
