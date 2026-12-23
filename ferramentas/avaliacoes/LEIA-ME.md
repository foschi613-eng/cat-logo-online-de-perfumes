# Avaliações das clientes

`avaliar.html` é a página que a cliente recebe. As respostas vão para uma planilha Google privada; só aparece no site o que tiver **Publicar = Sim** e a autorização da cliente.

## Ligar (uma vez, uns 5 minutos)
1. Criar uma planilha Google nova e **não compartilhar por link** (não use a planilha de produtos, que é pública).
2. Extensões > Apps Script. Apagar o que estiver lá, colar `avaliacoes.gs` e salvar.
3. Escolher a função `preparar`, clicar em Executar e autorizar.
4. Implantar > Nova implantação > App da Web. Executar como: **eu**. Quem pode acessar: **qualquer pessoa**.
5. Copiar o endereço que termina em `/exec` para `LOJA.avaliacoes`, em `js/produtos.js`, e subir o `?v=` das páginas.

Com `LOJA.avaliacoes` vazio, a página manda a avaliação pronta para o WhatsApp da loja e o catálogo não mostra a seção.

## No dia a dia
- Cada avaliação chega por e-mail. Na planilha, escolha Sim ou Não na coluna Publicar.
- Use o Não para spam, ofensa ou dado pessoal, e não para esconder crítica: a nota média do site é calculada só com o que foi publicado.
- Link já com o produto e o nome: `avaliar.html?p=vf-golden&n=Ana` (`p` = código do produto na planilha).
