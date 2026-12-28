#!/usr/bin/env python3
"""Gera p/<código>.html e p/<código>.jpg: o link de cada produto, com foto e nome na prévia do WhatsApp.

    python3 ferramentas/paginas-produto/gera.py [planilha.csv]

Sem arquivo, lê a planilha de produtos do Google (é pública). Precisa de Pillow.
Rode de novo quando entrar produto novo ou mudar foto/nome/frase, e publique a pasta p/ e js/paginas.js.
Produto sem página continua compartilhável: o botão usa o link do catálogo (./#código).
"""
import csv, html, io, json, re, sys, urllib.request
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
SITE = "https://foschi613-eng.github.io/cat-logo-online-de-perfumes/"
PLANILHA = "https://docs.google.com/spreadsheets/d/1DsQ00CadrqyRlPYGPifuzJhugApQqv00ptmkHhQGsUk/gviz/tq?tqx=out:csv&headers=1&sheet=Produtos"

MODELO = """<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo} | Cantinho da Béca</title>
<meta name="description" content="{texto}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Cantinho da Béca">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{texto}">
<meta property="og:url" content="{site}p/{id}.html">
<meta property="og:image" content="{site}p/{id}.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{titulo}">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace("../#{id}");</script>
</head>
<body><p><a href="../#{id}">Ver {titulo} no catálogo do Cantinho da Béca</a></p></body>
</html>
"""


def baixa(url):
    with urllib.request.urlopen(url, timeout=30) as r:
        return r.read()


def main():
    bruto = Path(sys.argv[1]).read_text("utf-8-sig") if len(sys.argv) > 1 else baixa(PLANILHA).decode("utf-8")
    pasta = RAIZ / "p"
    pasta.mkdir(exist_ok=True)
    feitos = []
    for linha in csv.DictReader(io.StringIO(bruto)):
        campo = lambda inicio: next((" ".join((v or "").split()) for k, v in linha.items() if k and k.startswith(inicio)), "")
        pid, nome, tipo, foto = campo("Código"), campo("Nome"), campo("Tipo"), campo("Foto")
        if not nome or not foto or campo("Situação").lower().startswith("ocult"):
            continue
        if not re.fullmatch(r"[a-z0-9-]+", pid):
            print("código inválido, pulei:", nome)
            continue
        try:
            dados = baixa(foto) if foto.startswith("https://") else (RAIZ / foto).read_bytes()
            img = Image.open(io.BytesIO(dados)).convert("RGBA")
        except Exception as e:
            print("foto não abriu, pulei:", nome, e)
            continue
        # mesmo rótulo do botão (js/app.js): o tipo só entra quando o nome ainda não diz
        titulo = nome if not tipo or tipo.split()[0].lower() in nome.lower() else f"{tipo} {nome}"
        if campo("Marca"):
            titulo += f" · {campo('Marca')}"
        texto = f"{campo('Frase')} Veja as notas, o preço e peça pelo WhatsApp.".strip()
        f = min(630 / img.height, 1160 / img.width)
        img = img.resize((round(img.width * f), round(img.height * f)), Image.LANCZOS)
        arte = Image.new("RGB", (1200, 630), "white")
        arte.paste(img, ((1200 - img.width) // 2, (630 - img.height) // 2), img)
        arte.save(pasta / f"{pid}.jpg", quality=84)
        (pasta / f"{pid}.html").write_text(MODELO.format(titulo=html.escape(titulo), texto=html.escape(texto), site=SITE, id=pid), "utf-8")
        feitos.append(pid)
    (RAIZ / "js" / "paginas.js").write_text(
        "/* Gerado por ferramentas/paginas-produto/gera.py: produtos que têm página própria em p/ (prévia com foto). */\n"
        f"const PAGINAS_PRODUTO = {json.dumps(sorted(feitos), indent=0)};\n", "utf-8")
    print(len(feitos), "páginas")


if __name__ == "__main__":
    main()
