#!/usr/bin/env python3
"""
Transforma o CSV exportado por uma extensão do Google Maps (ex.: LeadGrab) na planilha de
prospecção: nome limpo, telefone normalizado, link de WhatsApp com a mensagem pronta, datas de
cada etapa do fluxo (dia 1, 3, 5, 8 e 12) e colunas de controle.

Não envia nada: você abre o link, revisa e envia à mão.

Uso:
  python preparar_leads.py "C:\\Users\\gujjb\\Downloads\\leadgrab-58-leads.csv"
  python preparar_leads.py arquivo.csv --inicio 2026-10-14 --por-dia 12 --saida prudente.csv
"""

from __future__ import annotations

import argparse
import csv
import re
import sys
from datetime import date, timedelta
from pathlib import Path

from leads_imobiliarias import link_whatsapp, normalizar_telefone, sem_acento

# Categorias/nomes que não são alvo (software, advogado, condomínio...). ImobiBrasil é a empresa do
# sistema que as imobiliárias já usam: não é cliente, é concorrente do seu SaaS.
EXCLUIR_CATEGORIAS = ("software", "advogado", "condominio", "condomínio")
EXCLUIR_NOMES = ("imobibrasil",)

# Mensagem do dia 1: curta, sobre a PESSOA, uma só oferta e uma pergunta de sim/não.
# Só afirma coisas verdadeiras para qualquer contato: antes de enviar, pesquise de fato "imóveis em [cidade]".
MENSAGEM_PADRAO = (
    "Oi, tudo bem? Aqui é o Gustavo. Faço sites para imobiliárias da região. "
    'Pesquisei "imóveis em [cidade]" no Google e queria te mostrar em que posição a [nome] aparece. Posso te mandar?'
)

# Dias do fluxo, contados a partir do dia 1.
ETAPAS = {"dia1": 0, "dia3": 2, "dia5": 4, "dia8": 7, "dia12": 11}

COLUNAS = [
    "contato_dia",
    "nome",
    "telefone",
    "tipo_telefone",
    "whatsapp_link",
    "site",
    "endereco",
    "nota",
    "avaliacoes",
    "google_maps",
    "posicao_no_google",
    *[f"{etapa}_data" for etapa in ETAPAS],
    *ETAPAS,
    "respondeu",
    "proximo_passo",
    "observacoes",
]


def limpar_nome(bruto: str) -> str:
    nome = re.sub(r"[·•]\s*Link acessado", "", bruto, flags=re.I)
    nome = re.split(r"\s+\|\s+", nome)[0]  # "Nome | Imobiliária em Cidade" -> "Nome"
    nome = re.sub(r"\s+-\s+(Presidente Prudente|Pirapozinho|Álvares Machado)\s*$", "", nome, flags=re.I)
    return re.sub(r"\s{2,}", " ", nome).strip(" -")


def eh_alvo(linha: dict) -> bool:
    categoria = sem_acento(linha.get("Category") or "")
    nome = sem_acento(linha.get("Name") or "")
    if any(sem_acento(c) in categoria for c in EXCLUIR_CATEGORIAS):
        return False
    return not any(n in nome for n in EXCLUIR_NOMES)


def dia_util(d: date) -> date:
    """Empurra sábado/domingo para segunda (contatos comerciais de terça a quinta rendem mais, mas segunda serve)."""
    while d.weekday() >= 5:
        d += timedelta(days=1)
    return d


PAINEL = r"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Envio de mensagens</title><style>
body{font:15px system-ui,sans-serif;margin:0;background:#f7f3ee;color:#1a1613}
header{position:sticky;top:0;background:#1a1613;color:#fff;padding:14px 18px;z-index:5}
header h1{margin:0 0 8px;font-size:17px} .resumo{opacity:.8;font-size:13px}
main{max-width:860px;margin:0 auto;padding:16px}
textarea{width:100%;box-sizing:border-box;min-height:84px;padding:10px;border:1px solid #d6cdc2;border-radius:10px;font:inherit}
.dica{font-size:12.5px;color:#6b6259;margin:6px 0 16px}
.card{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #e5ded4;border-radius:12px;padding:12px 14px;margin:8px 0}
.card.feito{opacity:.45}.card.feito .nome{text-decoration:line-through}
.info{flex:1;min-width:0}.nome{font-weight:700}.sub{font-size:12.5px;color:#6b6259}
.tag{font-size:11px;padding:2px 8px;border-radius:99px;background:#fdecd6;color:#9a4a0a;margin-left:6px}
a.btn,button{border:0;border-radius:10px;padding:10px 14px;font:600 14px system-ui;cursor:pointer;text-decoration:none;color:#fff;background:#25d366}
button.sec{background:#e5ded4;color:#1a1613}
</style></head><body>
<header><h1>Envio de mensagens &mdash; dia 1</h1><div class="resumo" id="resumo"></div></header>
<main>
<label><b>Mensagem</b> (<code>[nome]</code> vira o nome da imobiliária)</label>
<textarea id="msg">__MSG__</textarea>
<p class="dica">Clique em <b>Enviar</b>: o WhatsApp Desktop abre com a mensagem pronta, você revisa e aperta enviar. Na primeira vez o navegador pergunta se pode abrir o WhatsApp: marque "sempre permitir". Depois volte aqui; o contato fica riscado.
Nos números <b>fixos</b>, se aparecer "n&uacute;mero n&atilde;o est&aacute; no WhatsApp", ligue no dia 5.</p>
<div id="lista"></div></main>
<script>
const DADOS = __DADOS__;
const chave = "envio-" + (DADOS[0] ? DADOS[0].numero : "x");
const feitos = new Set(JSON.parse(localStorage.getItem(chave) || "[]"));
const msg = document.getElementById("msg");
function link(d){ return "whatsapp://send?phone=" + d.numero + "&text=" + encodeURIComponent(msg.value.replaceAll("[nome]", d.nome)); }
function salvar(){ localStorage.setItem(chave, JSON.stringify([...feitos])); }
function desenhar(){
  const el = document.getElementById("lista"); el.innerHTML = "";
  DADOS.forEach(d => {
    const c = document.createElement("div"); c.className = "card" + (feitos.has(d.numero) ? " feito" : "");
    c.innerHTML = '<div class="info"><div class="nome"></div><div class="sub"></div></div>';
    c.querySelector(".nome").textContent = d.nome;
    c.querySelector(".nome").insertAdjacentHTML("beforeend", d.tipo === "fixo" ? '<span class="tag">fixo</span>' : "");
    c.querySelector(".sub").textContent = d.fone + (d.site ? " · " + d.site.replace(/^https?:\/\//, "") : "");
    const a = document.createElement("a"); a.className = "btn"; a.textContent = "Enviar"; 
    a.addEventListener("click", () => { a.href = link(d); feitos.add(d.numero); salvar(); setTimeout(desenhar, 400); });
    const b = document.createElement("button"); b.className = "sec"; b.textContent = feitos.has(d.numero) ? "Desfazer" : "Pular";
    b.onclick = () => { feitos.has(d.numero) ? feitos.delete(d.numero) : feitos.add(d.numero); salvar(); desenhar(); };
    c.append(a, b); el.append(c);
  });
  document.getElementById("resumo").textContent = feitos.size + " de " + DADOS.length + " feitos";
}
msg.addEventListener("input", () => {}); desenhar();
</script></body></html>"""


def gerar_painel(linhas: list[dict], mensagem: str, destino: Path) -> None:
    import json

    dados = []
    for r in linhas:
        if not r["telefone"]:
            continue
        d = r["telefone"][2:]
        fone = f"({d[:2]}) {d[2:7]}-{d[7:]}" if len(d) == 11 else f"({d[:2]}) {d[2:6]}-{d[6:]}"
        dados.append({"nome": r["nome"], "numero": r["telefone"], "tipo": r["tipo_telefone"], "fone": fone, "site": r["site"]})
    html = PAINEL.replace("__DADOS__", json.dumps(dados, ensure_ascii=False)).replace("__MSG__", mensagem)
    destino.write_text(html, encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser(description="Prepara a planilha de prospecção a partir do CSV da extensão.")
    ap.add_argument("entrada", help="CSV exportado pela extensão do Google Maps")
    ap.add_argument("--saida", default=None, help="CSV de saída (padrão: prospeccao_<arquivo>.csv)")
    ap.add_argument("--inicio", default=None, help="Data do primeiro lote, AAAA-MM-DD (padrão: hoje)")
    ap.add_argument("--por-dia", type=int, default=12, help="Quantos contatos novos por dia (padrão: 12)")
    ap.add_argument("--cidade", default="Presidente Prudente", help="Cidade citada na mensagem")
    ap.add_argument("--mensagem", default=MENSAGEM_PADRAO, help="Mensagem do dia 1 ([nome] vira o nome do contato)")
    args = ap.parse_args()

    args.mensagem = args.mensagem.replace("[cidade]", args.cidade)
    entrada = Path(args.entrada)
    if not entrada.exists():
        sys.exit(f"Arquivo não encontrado: {entrada}")
    inicio = date.fromisoformat(args.inicio) if args.inicio else date.today()

    with open(entrada, newline="", encoding="utf-8-sig") as f:
        linhas_brutas = [l for l in csv.DictReader(f) if l.get("Name") and (l.get("Maps URL") or "").startswith("http")]

    descartados = [l["Name"] for l in linhas_brutas if not eh_alvo(l)]
    alvos = [l for l in linhas_brutas if eh_alvo(l)]

    vistos: set[str] = set()
    saida_linhas = []
    for l in alvos:
        numero, tipo = normalizar_telefone(l.get("Phone"))
        nome = limpar_nome(l["Name"])
        chave = numero or sem_acento(nome)
        if chave in vistos:
            continue
        vistos.add(chave)
        saida_linhas.append(
            {
                "nome": nome,
                "telefone": numero,
                "tipo_telefone": tipo or "sem telefone",
                "whatsapp_link": link_whatsapp(numero, "celular" if numero else "", nome, args.mensagem),
                "site": l.get("Website", ""),
                "endereco": l.get("Address", ""),
                "nota": l.get("Rating", ""),
                "avaliacoes": l.get("Reviews", ""),
                "google_maps": l.get("Maps URL", ""),
            }
        )

    # Quem tem celular primeiro (dá para mandar WhatsApp já); depois fixos (ligação no dia 5).
    saida_linhas.sort(key=lambda r: (r["tipo_telefone"] != "celular", r["tipo_telefone"] == "sem telefone", r["nome"]))

    # Distribui em lotes diários, respeitando o limite para não bloquear o número.
    for i, r in enumerate(saida_linhas):
        dia1 = dia_util(inicio + timedelta(days=i // max(args.por_dia, 1)))
        r["contato_dia"] = dia1.strftime("%d/%m/%Y")
        for etapa, delta in ETAPAS.items():
            r[f"{etapa}_data"] = dia_util(dia1 + timedelta(days=delta)).strftime("%d/%m")
            r[etapa] = ""
        for extra in ("posicao_no_google", "respondeu", "proximo_passo", "observacoes"):
            r[extra] = ""

    destino = Path(args.saida) if args.saida else entrada.with_name(f"prospeccao_{entrada.stem}.csv")
    with open(destino, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=COLUNAS, delimiter=";")
        w.writeheader()
        w.writerows(saida_linhas)

    painel = destino.with_suffix(".html")
    gerar_painel(saida_linhas, args.mensagem, painel)
    print(f"Painel de envio: {painel}")
    celulares = sum(1 for r in saida_linhas if r["tipo_telefone"] == "celular")
    fixos = sum(1 for r in saida_linhas if r["tipo_telefone"] == "fixo")
    print(f"{len(saida_linhas)} contatos salvos em {destino}")
    print(f"  {celulares} com celular (WhatsApp), {fixos} só fixo (ligação), {len(saida_linhas) - celulares - fixos} sem telefone")
    if descartados:
        print(f"  Descartados (não são imobiliária): {', '.join(descartados)}")
    ultimo = saida_linhas[-1]["contato_dia"] if saida_linhas else "-"
    print(f"  Primeiro lote: {saida_linhas[0]['contato_dia'] if saida_linhas else '-'} · último lote: {ultimo} ({args.por_dia}/dia)")


if __name__ == "__main__":
    main()
