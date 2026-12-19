# IA da Béca

Catálogo (GitHub Pages) → **Worker na Cloudflare** (guarda a chave, lê a planilha, limita uso) → **API da Anthropic** (Claude Haiku 5.5).

## Ligar (uma vez)
1. Conta na Anthropic (console.anthropic.com): pôr crédito pré-pago e um **limite mensal de gasto**; criar a chave.
2. Conta grátis na Cloudflare.
3. Nesta pasta: `npm install`, `npx wrangler login`, `npx wrangler secret put ANTHROPIC_API_KEY` (cola a chave), `npx wrangler deploy`.
4. Copiar o endereço que o deploy mostrar (…workers.dev) para `ia:` em `js/produtos.js`.

## Conhecimento da Béca
- `src/fichas.md`: fichas completas dos perfumes (notas, personalidade, ocasião, fixação, modo de usar). Cópia de `produtos/fichas-perfumes.md` dos arquivos do projeto: quando as fichas mudarem, copiar de novo para cá e rodar `npx wrangler deploy`.
- Situação e preço vêm sempre da planilha ao vivo (prevalecem sobre as fichas).

## Desligar
Apagar o endereço em `ia:` — a Béca volta a responder só pelas regras. Se a IA falhar ou sair do ar, ela também volta sozinha às regras.

## Travas
- Só aceita pedidos vindos do site da loja (`ORIGENS`).
- Até 30 mensagens por hora por visitante, mensagens de até 400 letras, conversa com as últimas 12 falas.
- Teto real de gasto: o limite mensal no Console da Anthropic.
- A chave nunca vai para o site nem para o GitHub.
