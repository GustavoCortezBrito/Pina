#!/usr/bin/env python3
"""
Coleta imobiliárias de uma região pela Google Places API (New) e gera uma planilha (CSV)
com telefone, site, nota e um link do WhatsApp (wa.me) com a mensagem já preenchida.

NÃO envia mensagens sozinho, de propósito: disparo automático viola os termos do WhatsApp
(o número é banido) e perde o tom de contato local. Você abre o link, revisa e envia.

Uso:
  set GOOGLE_MAPS_API_KEY=sua-chave          (PowerShell: $env:GOOGLE_MAPS_API_KEY="sua-chave")
  python leads_imobiliarias.py --regiao "Pirapozinho, SP"
  python leads_imobiliarias.py --regiao "Presidente Prudente, SP" --saida prudente.csv --max-paginas 3

Requer: pip install requests
Ative a "Places API (New)" no Google Cloud e use uma chave com faturamento ligado.
"""

from __future__ import annotations

import argparse
import csv
import os
import re
import sys
import time
import unicodedata
from urllib.parse import quote

import requests

ENDPOINT = "https://places.googleapis.com/v1/places:searchText"
CAMPOS = ",".join(
    [
        "places.id",
        "places.displayName",
        "places.formattedAddress",
        "places.nationalPhoneNumber",
        "places.internationalPhoneNumber",
        "places.websiteUri",
        "places.rating",
        "places.userRatingCount",
        "places.googleMapsUri",
        "places.types",
        "places.businessStatus",
        "nextPageToken",
    ]
)

TERMOS_PADRAO = ["imobiliária", "imóveis para alugar", "corretor de imóveis"]
PALAVRAS_RELEVANTES = ("imobili", "imovel", "imóvel", "imoveis", "imóveis", "corret", "creci", "negocios imobiliarios")
TIPOS_RELEVANTES = {"real_estate_agency", "real_estate_agent"}

MENSAGEM_PADRAO = (
    "Oi, tudo bem? Aqui é o Gustavo Cortez. Faço site com a cara da imobiliária, que aparece mais "
    "no Google, e também estou lançando um sistema para cuidar de contratos, vencimentos e clientes. "
    "Posso te mandar um áudio rápido (30 segundos)?"
)

COLUNAS = [
    "nome",
    "endereco",
    "telefone",
    "tipo_telefone",
    "whatsapp_link",
    "site",
    "nota",
    "avaliacoes",
    "google_maps",
    "posicao_no_google",
    "dia1",
    "dia3",
    "dia5",
    "dia8",
    "dia12",
    "respondeu",
    "proximo_passo",
    "observacoes",
]


def sem_acento(texto: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", texto) if unicodedata.category(c) != "Mn").lower()


def normalizar_telefone(bruto: str | None) -> tuple[str, str]:
    """Devolve (numero_internacional_so_digitos, tipo) onde tipo é 'celular', 'fixo' ou ''.

    Celular brasileiro: DDD + 9 + 8 dígitos (11 dígitos). Fixo: DDD + 8 dígitos (10 dígitos).
    Só celular recebe link de WhatsApp.
    """
    if not bruto:
        return "", ""
    digitos = re.sub(r"\D", "", bruto)
    if digitos.startswith("55") and len(digitos) in (12, 13):
        digitos = digitos[2:]
    digitos = digitos.lstrip("0") if len(digitos) > 11 else digitos
    if len(digitos) == 11 and digitos[2] == "9":
        return "55" + digitos, "celular"
    if len(digitos) == 10:
        return "55" + digitos, "fixo"
    return "", ""


def link_whatsapp(numero: str, tipo: str, nome: str, mensagem: str) -> str:
    if tipo != "celular":
        return ""
    texto = mensagem.replace("[nome]", nome.split(" - ")[0].strip())
    return f"https://wa.me/{numero}?text={quote(texto)}"


def e_imobiliaria(lugar: dict) -> bool:
    if lugar.get("businessStatus") not in (None, "OPERATIONAL"):
        return False
    tipos = set(lugar.get("types", []))
    nome = sem_acento(lugar.get("displayName", {}).get("text", ""))
    return bool(tipos & TIPOS_RELEVANTES) or any(sem_acento(p) in nome for p in PALAVRAS_RELEVANTES)


def buscar(chave: str, consulta: str, max_paginas: int) -> list[dict]:
    resultados: list[dict] = []
    token = None
    for _ in range(max_paginas):
        corpo: dict = {"textQuery": consulta, "languageCode": "pt-BR", "regionCode": "BR", "pageSize": 20}
        if token:
            corpo["pageToken"] = token
        resposta = requests.post(
            ENDPOINT,
            json=corpo,
            headers={"X-Goog-Api-Key": chave, "X-Goog-FieldMask": CAMPOS, "Content-Type": "application/json"},
            timeout=30,
        )
        if resposta.status_code != 200:
            erro = resposta.json().get("error", {}).get("message", resposta.text[:200]) if resposta.content else ""
            sys.exit(f"Erro da API ({resposta.status_code}): {erro}")
        dados = resposta.json()
        resultados.extend(dados.get("places", []))
        token = dados.get("nextPageToken")
        if not token:
            break
        time.sleep(1.5)  # o token leva um instante para valer
    return resultados


def main() -> None:
    ap = argparse.ArgumentParser(description="Coleta imobiliárias de uma região e gera planilha com links de WhatsApp.")
    ap.add_argument("--regiao", required=True, help='Ex.: "Pirapozinho, SP"')
    ap.add_argument("--termos", nargs="+", default=TERMOS_PADRAO, help="Termos de busca")
    ap.add_argument("--mensagem", default=MENSAGEM_PADRAO, help="Mensagem do dia 1 ([nome] vira o nome da imobiliária)")
    ap.add_argument("--saida", default=None, help="Arquivo CSV de saída")
    ap.add_argument("--max-paginas", type=int, default=2, help="Páginas por termo (20 resultados cada)")
    ap.add_argument("--so-celular", action="store_true", help="Manter só quem tem celular (WhatsApp)")
    args = ap.parse_args()

    chave = os.environ.get("GOOGLE_MAPS_API_KEY")
    if not chave:
        sys.exit("Defina a variável de ambiente GOOGLE_MAPS_API_KEY com a sua chave.")

    vistos: dict[str, dict] = {}
    posicao: dict[str, int] = {}
    for termo in args.termos:
        consulta = f"{termo} em {args.regiao}"
        print(f"Buscando: {consulta}")
        for i, lugar in enumerate(buscar(chave, consulta, args.max_paginas), start=1):
            pid = lugar["id"]
            if pid not in vistos and e_imobiliaria(lugar):
                vistos[pid] = lugar
                posicao[pid] = i

    linhas = []
    for pid, lugar in vistos.items():
        nome = lugar.get("displayName", {}).get("text", "")
        numero, tipo = normalizar_telefone(lugar.get("internationalPhoneNumber") or lugar.get("nationalPhoneNumber"))
        if args.so_celular and tipo != "celular":
            continue
        linhas.append(
            {
                "nome": nome,
                "endereco": lugar.get("formattedAddress", ""),
                "telefone": numero,
                "tipo_telefone": tipo,
                "whatsapp_link": link_whatsapp(numero, tipo, nome, args.mensagem),
                "site": lugar.get("websiteUri", ""),
                "nota": lugar.get("rating", ""),
                "avaliacoes": lugar.get("userRatingCount", ""),
                "google_maps": lugar.get("googleMapsUri", ""),
                "posicao_no_google": "",
                **{c: "" for c in COLUNAS[10:]},
            }
        )

    linhas.sort(key=lambda r: (r["tipo_telefone"] != "celular", r["nome"]))
    saida = args.saida or "leads_" + re.sub(r"\W+", "_", sem_acento(args.regiao)).strip("_") + ".csv"
    with open(saida, "w", newline="", encoding="utf-8-sig") as f:  # utf-8-sig: o Excel abre com acento certo
        escritor = csv.DictWriter(f, fieldnames=COLUNAS, delimiter=";")
        escritor.writeheader()
        escritor.writerows(linhas)

    celulares = sum(1 for r in linhas if r["tipo_telefone"] == "celular")
    print(f"\n{len(linhas)} imobiliárias salvas em {saida} ({celulares} com celular/WhatsApp).")
    print("Abra o CSV no Excel, clique no whatsapp_link, revise a mensagem e envie à mão (máx. 10-15 por dia).")


if __name__ == "__main__":
    main()
