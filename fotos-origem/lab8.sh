#!/bin/bash
# Baixa a galeria de cada produto Lab 8 (fotos originais do site)
set -u
cd fotos-origem && mkdir -p lab8 && cd lab8
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
curl -sSL -A "$UA" https://www.lab8oficial.com.br/sitemap.xml -o sitemap.xml || true
grep -oE 'https?://[^<]+' sitemap.xml | grep -E 'sitemap' > subs.txt || true
for s in $(cat subs.txt); do curl -sSL -A "$UA" "$s" >> todos.xml; echo >> todos.xml; done
cat sitemap.xml >> todos.xml
grep -oE 'https?://[^<]*/produtos/[^<]*' todos.xml | sort -u > produtos.txt
wc -l produtos.txt
for chave in effervescent enigma-perfeito la-vita lavita blue-savana windstorm diamant vanilla al-zahabi alzahabi solene dolce-blue; do
  for u in $(grep -i "$chave" produtos.txt | head -3); do
    slug=$(basename "$u")
    mkdir -p "$slug"
    curl -sSL -A "$UA" "$u" -o "$slug/pagina.html"
    grep -oE '//acdn-us\.mitiendanube\.com/stores/[^" ]+-1024-1024\.(webp|jpg|png)' "$slug/pagina.html" | sort -u > "$slug/imgs.txt"
    n=0; for i in $(cat "$slug/imgs.txt"); do n=$((n+1)); curl -sSL -A "$UA" "https:$i" -o "$slug/$n.${i##*.}"; done
    rm -f "$slug/pagina.html"
  done
done
rm -f sitemap.xml todos.xml subs.txt
find . -type f | head -100
