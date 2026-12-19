(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const semAcento = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const estado = { genero: "Todos", familia: "Todas", busca: "" };

  /* ---------- Loja ---------- */
  document.querySelectorAll("[data-loja]").forEach((el) => (el.textContent = LOJA[el.dataset.loja] || ""));
  document.title = `${LOJA.nome} — Catálogo de Perfumes`;

  const linkWhats = (texto) =>
    LOJA.whatsapp ? `https://wa.me/${LOJA.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}` : "";

  const btnContato = $("[data-contato]");
  if (LOJA.whatsapp) {
    btnContato.href = linkWhats("Olá! Vi o catálogo e gostaria de mais informações.");
    btnContato.target = "_blank";
    btnContato.rel = "noopener";
    btnContato.hidden = false;
  }

  const rodape = [];
  if (LOJA.cidade) rodape.push(esc(LOJA.cidade));
  if (LOJA.instagram)
    rodape.push(`<a href="https://instagram.com/${encodeURIComponent(LOJA.instagram)}" target="_blank" rel="noopener">@${esc(LOJA.instagram)}</a>`);
  if (LOJA.whatsapp) rodape.push(`<a href="${esc(btnContato.href)}" target="_blank" rel="noopener">WhatsApp</a>`);
  $("#rodape-contato").innerHTML = rodape.join(" · ");

  /* ---------- Frasco ilustrado (quando não há foto) ---------- */
  function frasco(p, i, pre = "f") {
    const c = esc(p.cor || "#c9a96e");
    const g = `${pre}${i}`;
    const corpos = [
      `<rect x="28" y="56" width="64" height="88" rx="9"/>`,
      `<circle cx="60" cy="102" r="43"/>`,
      `<rect x="36" y="50" width="48" height="96" rx="22"/>`,
      `<path d="M34 60h52l8 78a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8z"/>`
    ];
    const corpo = corpos[i % corpos.length];
    return `
<svg viewBox="0 0 120 160" role="img" aria-label="Frasco de ${esc(p.nome)}">
  <defs>
    <linearGradient id="${g}a" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c}" stop-opacity=".95"/>
      <stop offset="1" stop-color="${c}" stop-opacity=".45"/>
    </linearGradient>
    <linearGradient id="${g}b" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity=".45"/>
      <stop offset=".35" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".18"/>
    </linearGradient>
    <clipPath id="${g}c">${corpo}</clipPath>
  </defs>
  <ellipse cx="60" cy="150" rx="40" ry="5" fill="#3a2c18" opacity=".16"/>
  <rect x="45" y="14" width="30" height="26" rx="3" fill="#1a1715" stroke="#8c6d36" stroke-opacity=".7"/>
  <rect x="51" y="40" width="18" height="18" fill="#b8975a"/>
  <g fill="url(#${g}a)" stroke="#3a2c18" stroke-opacity=".18">${corpo}</g>
  <g clip-path="url(#${g}c)">
    <rect x="0" y="0" width="120" height="160" fill="url(#${g}b)"/>
    <rect x="42" y="92" width="36" height="24" rx="1.5" fill="#fffdf8" opacity=".9"/>
    <rect x="48" y="101" width="24" height="1.2" fill="#3a2c18" opacity=".75"/>
    <rect x="52" y="106" width="16" height="1" fill="#3a2c18" opacity=".45"/>
  </g>
</svg>`;
  }

  const arte = (p, i, pre) =>
    p.imagem ? `<img src="${esc(p.imagem)}" alt="${esc(p.nome)}" loading="lazy" data-i="${i}">` : frasco(p, i, pre);
  // Foto que não carrega (link errado na planilha, por exemplo): entra o frasco ilustrado
  document.addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (!img || img.tagName !== "IMG" || !img.dataset.i || !img.parentNode) return;
      const i = +img.dataset.i, caixa = img.parentNode;
      if (!PRODUTOS[i]) return;
      // uma falha de rede passageira não deve trocar a foto pelo desenho: tenta de novo uma vez
      if (!img.dataset.tentou) {
        img.dataset.tentou = "1";
        const src = img.getAttribute("src");
        setTimeout(() => { img.src = src + (src.includes("?") ? "&" : "?") + "r=" + Date.now(); }, 800);
        return;
      }
      caixa.classList.remove("foto");
      img.outerHTML = frasco(PRODUTOS[i], i, "e" + (caixa.classList.contains("ficha-arte") ? "m" : ""));
    },
    true
  );

  const pixDe = (p) => {
    const t = (p.tamanhos || []).filter((x) => typeof x.preco === "number").sort((a, b) => a.preco - b.preco)[0];
    return t && typeof t.pix === "number" ? t.pix : null;
  };
  const mostraPix = typeof LOJA === "undefined" || LOJA.precoPix !== false;
  const precos = (p) => (p.tamanhos || []).map((t) => t.preco).filter((v) => typeof v === "number");
  const selo = (p) =>
    p.emBreve
      ? `<span class="selo breve">Em breve</span>`
      : p.vendido
      ? `<span class="selo esgotado">Vendido</span>`
      : p.disponivel === false
      ? `<span class="selo esgotado">Esgotado</span>`
      : p.destaque
      ? `<span class="selo">Destaque</span>`
      : "";
  const ordem = (p) => (p.emBreve ? 2 : p.vendido || p.disponivel === false ? 1 : 0);
  const classeArte = (p) => (p.imagem ? " foto" : "");

  /* ---------- Filtros ---------- */
  function chips(el, opcoes, chave) {
    el.innerHTML = opcoes
      .map((o) => `<button type="button" class="chip" aria-pressed="${estado[chave] === o}" data-v="${esc(o)}">${esc(o)}</button>`)
      .join("");
    el.onclick = (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      estado[chave] = b.dataset.v;
      el.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
      listar();
    };
  }

  const unicos = (campo) => [...new Set(PRODUTOS.map((p) => p[campo]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  function filtros() {
    const generos = ["Todos", ...unicos("genero")], familias = ["Todas", ...unicos("familia")];
    if (!generos.includes(estado.genero)) estado.genero = "Todos";
    if (!familias.includes(estado.familia)) estado.familia = "Todas";
    chips($("#chips-genero"), generos, "genero");
    chips($("#chips-familia"), familias, "familia");
  }

  $("#busca").addEventListener("input", (e) => {
    estado.busca = semAcento(e.target.value.trim());
    listar();
  });

  function passa(p) {
    if (estado.genero !== "Todos" && p.genero !== estado.genero) return false;
    if (estado.familia !== "Todas" && p.familia !== estado.familia) return false;
    if (!estado.busca) return true;
    const n = p.notas || {};
    const alvo = semAcento([p.nome, p.marca, p.tipo, p.familia, p.concentracao, ...(n.topo || []), ...(n.coracao || []), ...(n.fundo || []), ...(p.ativos || [])].join(" "));
    return alvo.includes(estado.busca);
  }

  /* ---------- Grade ---------- */
  function listar() {
    const itens = PRODUTOS.map((p, i) => [p, i])
      .filter(([p]) => passa(p))
      .sort(([a], [b]) => ordem(a) - ordem(b));
    const principais = itens.filter(([p]) => !p.emBreve);
    const breve = itens.filter(([p]) => p.emBreve);
    $("#grade").innerHTML = principais
      .map(([p, i]) => {
        const fora = p.disponivel === false || p.vendido;
        const notas = ((p.notas && p.notas.topo) || p.ativos || []).slice(0, 3).map(esc).join(" · ");
        const pr = precos(p);
        const preco = p.vendido
          ? "Vendido"
          : pr.length
          ? `${pr.length > 1 ? "<small>a partir de</small> " : ""}${brl.format(Math.min(...pr))}${
              mostraPix && pixDe(p) != null ? ` <small class="preco-pix">ou ${brl.format(pixDe(p))} no Pix</small>` : ""
            }`
          : "<small>Consulte o valor</small>";
        return `
<a class="cartao${fora ? " indisponivel" : ""}" href="#${esc(p.id)}" style="--cor:${esc(p.cor || "#c9a96e")}">
  <div class="cartao-arte${classeArte(p)}">${selo(p)}${arte(p, i)}</div>
  <div class="cartao-info">
    <p class="cartao-marca">${[p.marca, p.tipo].filter(Boolean).map(esc).join(" · ")}</p>
    <h2 class="cartao-nome">${esc(p.nome)}</h2>
    <p class="cartao-meta">${[p.familia, p.genero].filter(Boolean).map(esc).join(" · ")}</p>
    <p class="cartao-notas">${notas}</p>
    <p class="cartao-preco">${preco}</p>
  </div>
</a>`;
      })
      .join("");
    // "Em breve": seção separada no fim, com cartões menores
    $("#grade-breve").innerHTML = breve
      .map(
        ([p, i]) => `
<a class="cartao compacto" href="#${esc(p.id)}" style="--cor:${esc(p.cor || "#c9a96e")}">
  <div class="cartao-arte${classeArte(p)}">${arte(p, i)}</div>
  <div class="cartao-info">
    <p class="cartao-marca">${[p.marca, p.tipo].filter(Boolean).map(esc).join(" · ")}</p>
    <h3 class="cartao-nome">${esc(p.nome)}</h3>
  </div>
</a>`
      )
      .join("");
    $("#breve").hidden = breve.length === 0;
    $("#grade").hidden = principais.length === 0;
    $("#vazio").hidden = itens.length > 0;
    $("#contagem").textContent = principais.length === 1 ? "1 produto" : `${principais.length} produtos`;
  }

  /* ---------- Ficha do perfume ---------- */
  const ficha = $("#ficha");

  function abrir(id) {
    const i = PRODUTOS.findIndex((p) => p.id === id);
    if (i < 0) return fechar();
    const p = PRODUTOS[i];
    const n = p.notas || {};
    const esgotado = p.disponivel === false || !!p.vendido;
    const camada = (titulo, legenda, lista) =>
      lista && lista.length
        ? `<div class="camada"><dt>${titulo}<small>${legenda}</small></dt><dd>${lista.map((x) => `<span>${esc(x)}</span>`).join("")}</dd></div>`
        : "";
    const tamanhos = (p.tamanhos || [])
      .map((t) => `<li><span>${esc(t.ml)} ml</span><strong>${typeof t.preco === "number" ? brl.format(t.preco) : "Consulte"}${
        mostraPix && typeof t.pix === "number" ? `<small class="preco-pix">${brl.format(t.pix)} no Pix ou à vista</small>` : ""
      }</strong></li>`)
      .join("");
    const rotulo = [p.tipo, p.nome].filter(Boolean).join(" ");
    const pedido = linkWhats(
      p.emBreve || esgotado
        ? `Olá! Quero ser avisado(a) quando chegar: ${rotulo}${p.marca ? " (" + p.marca + ")" : ""}.`
        : `Olá! Tenho interesse em: ${rotulo}${p.marca ? " (" + p.marca + ")" : ""}.`
    );
    const temNotas = n.topo || n.coracao || n.fundo;

    $("#ficha-corpo").innerHTML = `
<div class="ficha-arte${classeArte(p)}" style="--cor:${esc(p.cor || "#c9a96e")}">${selo(p)}${arte(p, i, "m")}</div>
<div class="ficha-texto">
  <p class="cartao-marca">${[p.marca, p.tipo].filter(Boolean).map(esc).join(" · ")}</p>
  <h2 id="ficha-nome">${esc(p.nome)}</h2>
  <p class="cartao-meta">${[p.concentracao, p.familia, p.genero].filter(Boolean).map(esc).join(" · ")}</p>
  ${p.frase ? `<p class="ficha-frase">${esc(p.frase)}</p>` : ""}
  <p class="ficha-descricao">${esc(p.descricao)}</p>
  ${
    temNotas
      ? `<h3>Pirâmide olfativa</h3>
  <dl class="piramide">
    ${camada("Topo", "notas de saída", n.topo)}
    ${camada("Coração", "notas de corpo", n.coracao)}
    ${camada("Fundo", "o que permanece", n.fundo)}
  </dl>`
      : ""
  }
  ${p.ativos && p.ativos.length ? `<h3>Ativos</h3><p class="ativos">${p.ativos.map((x) => `<span>${esc(x)}</span>`).join("")}</p>` : ""}
  <h3>Tamanhos e valores</h3>
  <ul class="tamanhos">${tamanhos}</ul>
  ${!mostraPix && (p.tamanhos || []).some((t) => typeof t.pix === "number") && !p.vendido && !p.emBreve ? `<p class="condicoes">Preço sugerido. Condições especiais no Pix ou à vista: combine com a vendedora.</p>` : ""}
  ${p.emBreve ? `<p class="aviso">Em breve no catálogo.</p>` : p.vendido ? `<p class="aviso">Vendido. Consulte nova remessa.</p>` : esgotado ? `<p class="aviso">Esgotado no momento.</p>` : ""}
  ${pedido ? `<a class="btn-pedir" href="${esc(pedido)}" target="_blank" rel="noopener">${p.emBreve || esgotado ? "Avise-me quando chegar" : "Pedir pelo WhatsApp"}</a>` : ""}
</div>`;
    if (!ficha.open) ficha.showModal();
    ficha.scrollTop = 0;
  }

  function fechar() {
    if (ficha.open) ficha.close();
  }

  function rota() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && id !== "catalogo") abrir(id);
    else fechar();
  }

  ficha.addEventListener("close", () => {
    if (location.hash && location.hash !== "#catalogo") history.pushState(null, "", location.pathname + location.search);
  });
  ficha.addEventListener("click", (e) => {
    if (e.target === ficha) fechar();
  });
  $("#fechar").addEventListener("click", fechar);
  window.addEventListener("hashchange", rota);

  /* Monta (ou remonta, quando a planilha de produtos chega) filtros e grade. */
  function atualizar() {
    filtros();
    listar();
    if (!ficha.open) rota();
  }
  window.Catalogo = { atualizar };

  if (window.Planilha && Planilha.esperar) {
    $("#contagem").textContent = "Carregando produtos…";
    Planilha.esperar.then(() => {
      if (!$("#grade").children.length && !$("#grade-breve").children.length) atualizar();
    });
  } else atualizar();
})();
