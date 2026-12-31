(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const semAcento = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const estado = { genero: "Todos", familia: "Todas", ocasiao: "Toda ocasião", busca: "" };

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

  const NIVEL = { baixa: 1, leve: 1, media: 2, moderada: 2, alta: 3, intensa: 4, forte: 4 };
  const medidor = (rotulo, v) => {
    if (!v) return "";
    const n = NIVEL[String(v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()] || 0;
    const pontos = n ? `<span class="medidor" aria-hidden="true">${[1, 2, 3, 4].map((k) => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</span>` : "";
    return `<div class="perfil-item"><dt>${rotulo}</dt><dd>${pontos}${esc(v)}</dd></div>`;
  };
  const perfil = (p) => {
    const itens = [
      medidor("Fixação", p.fixacao),
      medidor("Projeção", p.projecao),
      p.acordes && p.acordes.length ? `<div class="perfil-item"><dt>Acordes</dt><dd>${p.acordes.map(esc).join(" · ")}</dd></div>` : ""
    ].join("");
    const fortes = p.pontos && p.pontos.length ? `<p class="pontos">${p.pontos.map((x) => `<span>${esc(x)}</span>`).join("")}</p>` : "";
    return itens || fortes ? `<h3>Perfil</h3>${fortes}${itens ? `<dl class="perfil">${itens}</dl>` : ""}` : "";
  };
  /* ---------- Quando usar: período (dia/noite), estações e ocasiões ---------- */
  const SVG = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICONE = {
    dia: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    noite: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    primavera: '<circle cx="12" cy="10" r="2"/><path d="M12 8c-1-3 3-5 3-2M14 10c3-1 5 3 2 3M12 12c1 3-3 5-3 2M10 10c-3 1-5-3-2-3M12 12v9M12 17c2-1 4-1 5 0"/>',
    verao: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    outono: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l9-9"/>',
    inverno: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
    "dia a dia": '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3c0 2 2 2 2 4M12 3c0 2 2 2 2 4"/>',
    trabalho: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
    academia: '<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>',
    praia: '<path d="M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M12 15V4M12 4c-4 0-7 2.5-7 5h14c0-2.5-3-5-7-5z"/>',
    festas: '<path d="M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v7M8 21h8"/><path d="M19 3l1 1M21 7h-1M5 3L4 4"/>',
    encontros: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    eventos: '<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z"/>',
    "depois do banho": '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    "na bolsa": '<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',
    presente: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M12 9v12M3 13h18M12 9c-2-4-6-4-6-1.5S9 9 12 9zM12 9c2-4 6-4 6-1.5S15 9 12 9z"/>'
  };
  const icone = (nome) => (ICONE[semAcento(nome).trim()] ? SVG(ICONE[semAcento(nome).trim()]) : "");
  const listaDe = (v) => (Array.isArray(v) ? v : String(v || "").split(/\s*;\s*/)).map((x) => String(x).trim()).filter(Boolean);
  const PARTE_DIA = { dia: 100, "mais dia": 70, "dia e noite": 50, "mais noite": 30, noite: 0 };
  const ESTACOES = ["Primavera", "Verão", "Outono", "Inverno"];
  const quandoUsar = (p) => {
    const blocos = [];
    const dia = PARTE_DIA[semAcento(p.periodo || "").trim()];
    if (dia != null) {
      const lado = (nome, parte) =>
        `<span class="periodo-lado${parte >= 50 ? " on" : ""}" style="flex:${Math.max(parte, 22)}">${icone(nome)}${nome}</span>`;
      blocos.push(`<div class="uso-item"><dt>Período</dt><dd><div class="periodo" role="img" aria-label="${esc(p.periodo)}">${lado("Dia", dia)}${lado("Noite", 100 - dia)}</div>${/^(mais|dia e)/i.test(p.periodo) ? `<small>${esc(p.periodo)}</small>` : ""}</dd></div>`);
    }
    const est = listaDe(p.estacoes).map(semAcento);
    if (est.length) {
      const todas = est.some((e) => /^tod/.test(e));
      blocos.push(`<div class="uso-item"><dt>Estações</dt><dd><div class="estacoes">${ESTACOES.map((e) => {
        const on = todas || est.includes(semAcento(e));
        return `<span class="${on ? "on" : ""}"${on ? "" : ' aria-hidden="true"'}>${icone(e)}${e}</span>`;
      }).join("")}</div></dd></div>`);
    }
    const oc = listaDe(p.ocasiao);
    if (oc.length) {
      const etiquetas = oc.length > 1 || icone(oc[0]) ? oc.map((o) => `<span>${icone(o)}${esc(o)}</span>`).join("") : `<em>${esc(oc[0])}</em>`;
      blocos.push(`<div class="uso-item"><dt>Ocasiões</dt><dd><div class="ocasioes">${etiquetas}</div></dd></div>`);
    }
    return blocos.length ? `<h3>Quando usar</h3><dl class="uso">${blocos.join("")}</dl>` : "";
  };
  const modoDeUsar = (p) => {
    const tipo = (p.tipo || "").toLowerCase(), marca = (p.marca || "").toLowerCase();
    let t = "";
    if (/roll/.test(tipo)) t = "Aplique direto na axila limpa e seca, rolando para cima e para baixo. Espere secar antes de vestir a roupa.";
    else if (/cream|lotion|hidrat/.test(tipo))
      t = "Aplique na pele limpa e seca, massageando até absorver. Depois, use o body splash ou o perfume da mesma linha: a fragrância dura mais." ;
    else if (/^lab ?8/.test(marca)) t = "Borrife na pele, longe do rosto, nas áreas mais quentes: pescoço, nuca e dobras dos braços. Reaplique se quiser mais intensidade.";
    else if (/aura/.test(marca)) t = "Borrife no corpo sempre que quiser; reaplicar ao longo do dia renova o perfume. Com a body lotion por baixo, a fragrância fixa mais.";
    else if (/splash|perfume|col[oô]nia|kit/.test(tipo))
      t = "Borrife direto na pele, de preferência nos pontos de pulsação: base do pescoço, punhos, dobras dos cotovelos e atrás das orelhas. Para durar mais, use junto o body cream da mesma fragrância.";
    if (!t) return "";
    const cuidado = /roll/.test(tipo) ? "" : " Uso externo. Evite contato com os olhos e guarde em lugar fresco, longe do sol.";
    return `<h3>Como usar</h3><p class="como-usar">${t}${cuidado}</p>`;
  };
  const precos = (p) => (p.tamanhos || []).map((t) => t.preco).filter((v) => typeof v === "number");
  const pctDesc = (p) => {
    const pr = precos(p);
    return p.precoDe && pr.length ? Math.round((1 - Math.min(...pr) / p.precoDe) * 100) : 0;
  };
  const tagDesc = (p) => (pctDesc(p) > 0 ? ` <span class="desconto">-${pctDesc(p)}%</span>` : "");
  const poucas = (p) => p.quantidade > 0 && p.quantidade <= (LOJA.avisoPoucasUnidades || 0);   // desligado enquanto for 0
  const selo = (p) =>
    p.emBreve
      ? `<span class="selo breve">Em breve</span>`
      : p.vendido || p.disponivel === false   // a situação "Vendido" da planilha aparece como "Esgotado"
      ? `<span class="selo esgotado">Esgotado</span>`
      : p.promo
      ? `<span class="selo promo">Promoção${pctDesc(p) > 0 ? ` -${pctDesc(p)}%` : ""}</span>`
      : poucas(p)
      ? `<span class="selo">Últimas unidades</span>`
      : p.destaque
      ? `<span class="selo">Destaque</span>`
      : "";
  // "Lançamento" aparece junto com os outros selos (fica embaixo quando já há um)
  const seloLanca = (p) => (p.lancamento ? `<span class="selo lancamento">Lançamento</span>` : "");
  const ordem = (p) => (p.emBreve ? 2 : p.vendido || p.disponivel === false ? 1 : 0);
  // Ordem da lista: Lab 8, body splashes Wepink, resto; dentro do grupo, LOJA.maisVendidos
  const grupoLista = (p) => (/^lab ?8/i.test(p.marca || "") ? 0 : /^wepink/i.test(p.marca || "") && /^body splash/i.test(p.tipo || "") ? 1 : 2);
  const posVenda = (p) => { const k = (LOJA.maisVendidos || []).indexOf(p.id); return k < 0 ? 9999 : k; };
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
  /* Famílias olfativas agrupadas; o filtro só mostra as que têm produto disponível ou chegando. */
  const GRUPOS = [
    ["Floral", /floral|bouquet/],
    ["Frutado", /frutad|frutal/],
    ["Cítrico e aromático", /citric|aromatic/],
    ["Amadeirado", /amadeirad/],
    ["Oriental e âmbar", /oriental|ambar|baunilha/],
    ["Gourmand", /gourmand/],
    ["Fougère e chipre", /fougere|chypre|chipre/]
  ];
  const gruposDe = (p) => { const f = semAcento(p.familia || ""); return GRUPOS.filter(([, re]) => re.test(f)).map(([g]) => g); };
  const ocasioesDe = (p) => String(p.ocasiao || "").split(/\s*;\s*/).map((x) => x.trim()).filter(Boolean)
    .map((x) => x.charAt(0).toUpperCase() + x.slice(1));
  const emEstoque = (p) => !p.vendido && p.disponivel !== false;   // disponível ou chegando (em breve)
  function filtros() {
    const comEstoque = new Set(PRODUTOS.filter(emEstoque).flatMap(gruposDe));
    const generos = ["Todos", ...[...new Set(PRODUTOS.filter(emEstoque).map((p) => p.genero).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"))], familias = ["Todas", ...GRUPOS.map(([g]) => g).filter((g) => comEstoque.has(g))];
    if (!generos.includes(estado.genero)) estado.genero = "Todos";
    if (!familias.includes(estado.familia)) estado.familia = "Todas";
    chips($("#chips-genero"), generos, "genero");
    chips($("#chips-familia"), familias, "familia");
    const ORDEM_OC = ["Dia a dia", "Trabalho", "Academia", "Praia", "Festas", "Encontros", "Eventos", "Presente"];
    const temOc = new Set(PRODUTOS.filter(emEstoque).flatMap(ocasioesDe));
    const ocasioes = ["Toda ocasião", ...ORDEM_OC.filter((o) => temOc.has(o))];
    if (!ocasioes.includes(estado.ocasiao)) estado.ocasiao = "Toda ocasião";
    const el = $("#chips-ocasiao");
    if (el) { el.hidden = ocasioes.length < 3; chips(el, ocasioes, "ocasiao"); }
  }

  $("#busca").addEventListener("input", (e) => {
    estado.busca = semAcento(e.target.value.trim());
    listar();
  });

  function passa(p) {
    if (estado.genero !== "Todos" && p.genero !== estado.genero) return false;
    if (estado.familia !== "Todas" && !gruposDe(p).includes(estado.familia)) return false;
    if (estado.ocasiao !== "Toda ocasião" && !ocasioesDe(p).some((o) => semAcento(o) === semAcento(estado.ocasiao))) return false;
    if (!estado.busca) return true;
    const n = p.notas || {};
    const alvo = semAcento([p.nome, p.marca, p.tipo, p.familia, p.concentracao, ...(n.topo || []), ...(n.coracao || []), ...(n.fundo || []), ...(p.ativos || [])].join(" "));
    return alvo.includes(estado.busca);
  }


  /* ---------- Busca e filtros recolhidos atrás do botão "Buscar e filtrar" ---------- */
  const btnFiltros = $("#btn-filtros"), caixaFiltros = $("#filtros");
  function abrirFiltros(abre) {
    caixaFiltros.hidden = !abre;
    btnFiltros.setAttribute("aria-expanded", abre);
    if (abre) setTimeout(() => $("#busca").focus({ preventScroll: true }), 30);
  }
  btnFiltros.addEventListener("click", () => abrirFiltros(caixaFiltros.hidden));
  function marcaFiltros() {       // número de filtros em uso aparece no botão, mesmo com a caixa fechada
    const n = (estado.genero !== "Todos") + (estado.familia !== "Todas") + (estado.ocasiao !== "Toda ocasião") + (estado.busca ? 1 : 0);
    const el = $("#n-filtros");
    el.hidden = !n; el.textContent = n;
    $("#limpar-filtros").hidden = !n;
  }
  $("#limpar-filtros").addEventListener("click", () => {
    Object.assign(estado, { genero: "Todos", familia: "Todas", ocasiao: "Toda ocasião", busca: "" });
    $("#busca").value = "";
    filtros(); listar();
  });

  /* ---------- Carrossel do topo: promoções primeiro, depois os produtos disponíveis com foto ---------- */
  const dq = { trilho: $("#dq-trilho"), vez: 0, timer: 0, parado: false };
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function destaques() {
    const disp = PRODUTOS.map((p, i) => [p, i]).filter(([p]) => p.imagem && !p.emBreve && !p.vendido && p.disponivel !== false);
    const promo = disp.filter(([p]) => p.promo && p.precoDe);
    /* Linha árabe */
    const a = LOJA.linhaArabe || {};
    const daLinha = (a.produtos || []).map((id) => PRODUTOS.find((p) => p.id === id)).filter((p) => p && !p.vendido && p.disponivel !== false);
    const temArabe = !!(a.titulo && a.imagem && daLinha.length);
    /* Novidade Lab 8: um banner só para a marca */
    const nv = LOJA.novidadeLab8 || {};
    const ehLab8 = (p) => /^lab ?8/i.test(p.marca || "");
    const novos = PRODUTOS.filter((p) => ehLab8(p) && emEstoque(p));
    const naFoto = (nv.produtos || []).map((id) => PRODUTOS.find((p) => p.id === id)).filter(Boolean);
    const temNovidade = !!(nv.titulo && nv.imagem && novos.length);
    /* Trilogias das Deusas: um banner para as duas */
    const td = LOJA.novidadeTrilogias || {};
    const trilogias = (td.produtos || []).map((id) => PRODUTOS.find((p) => p.id === id)).filter((p) => p && emEstoque(p));
    const temTrilogias = !!(td.titulo && td.imagem && trilogias.length);
    /* Campanha */
    const c = LOJA.campanha || {};
    const hoje = new Date(), fim = c.fim ? new Date(c.fim + "T23:59:59") : null;
    const temCampanha = !!(c.titulo && (!fim || hoje <= fim) && disp.length);
    /* Nenhum produto ganha banner sozinho: só os escolhidos em LOJA.produtosNoTopo, na ordem da lista */
    const lista = (LOJA.produtosNoTopo || []).map((id) => disp.find(([p]) => p.id === id)).filter(Boolean);
    const preco = (p) => {
      const pr = (p.tamanhos || []).map((t) => t.preco).filter((n) => typeof n === "number");
      return pr.length ? `${p.precoDe ? `<s>${brl.format(p.precoDe)}</s> ` : ""}<b>${brl.format(Math.min(...pr))}</b>` : "";
    };
    const cenas = LOJA.cenas || {};
    const slidesHtml = lista.map(([p, i], k) => {
      const ehPromo = p.promo && p.precoDe;
      const desc = pctDesc(p);
      const cena = cenas[p.id];
      const ch = (LOJA.chamadas || {})[p.id] || {};
      const titulo = ch.titulo || p.nome, frase = ch.texto || p.frase;
      // escassez real: a quantidade vem da planilha
      const resta = poucas(p) ? `<span class="dq-resta">${p.quantidade === 1 ? "Só 1 unidade" : `Últimas ${p.quantidade} unidades`}</span>` : "";
      const foto = cena
        ? `<span class="dq-palco cena"><img src="${esc(cena)}" alt="" decoding="async" ${k ? 'loading="lazy"' : ""}>${p.imagem && /kit/i.test(p.tipo || "") ? `<img class="dq-mini" src="${esc(p.imagem)}" alt="" loading="lazy">` : ""}</span>`
        : `<span class="dq-palco"><img src="${esc(p.imagem)}" alt="" data-i="${i}" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></span>`;
      return `<a class="dq-slide${ehPromo ? " promo" : ""}${cena ? " com-cena" : ""}" href="#${esc(p.id)}" style="--cor:${esc(p.cor || "#c9a96e")}" role="group" aria-roledescription="banner" aria-label="${esc(p.nome)}">
  <span class="dq-texto">
    <em class="dq-etiqueta">${ehPromo ? (desc > 0 ? `Promoção · ${desc}% off` : "Promoção") : "Pronta entrega"}</em>
    <small>${esc(ch.sobre || [p.marca, p.tipo].filter(Boolean).join(" · "))}</small>
    <strong${titulo.length > 28 && !ch.titulo ? ' class="longo"' : ""}>${esc(titulo)}</strong>
    ${frase ? `<span class="dq-frase${ch.texto ? " inteira" : ""}">${esc(frase)}</span>` : ""}
    <span class="dq-preco">${preco(p)}</span>
    ${resta}
    <span class="dq-cta">${ehPromo ? "Garantir o meu" : "Ver produto"}</span>
  </span>
  ${foto}
</a>`;
    });
    /* Ordem do topo (Bruno, 23 e 31/12/2026): Trilogias das Deusas, Lab 8, Código 8, Cherry, linha árabe, Natal, queridinhos da Wepink e depois os produtos. Cada bloco entra na frente do anterior. */
    /* Queridinhos da Wepink: um banner por fragrância, sem preço, mesmo esgotada (Bruno, 31/12/2026) */
    const slideQuerido = (q) => {
      const linha = (q.produtos || []).map((id) => PRODUTOS.find((p) => p.id === id)).filter(Boolean);
      const vivos = linha.filter(emEstoque);
      const situacao = !vivos.length ? "" : vivos.every((p) => p.emBreve) ? " · Em breve" : vivos.length === linha.length && !vivos.some((p) => p.emBreve) ? " · Pronta entrega" : "";
      return `<a class="dq-slide com-cena querido ${esc(q.classe || "")}" href="#${esc(q.ficha || "catalogo")}"${q.busca ? ` data-busca="${esc(q.busca)}"` : ""} role="group" aria-roledescription="banner" aria-label="${esc(q.sobre + ": " + q.titulo)}">
  <span class="dq-texto">
    <em class="dq-etiqueta">${q.soSituacao ? esc(situacao.replace(" · ", "")) : esc(q.selo || "Queridinho") + situacao}</em>
    <small>${esc(q.sobre || "")}</small>
    <strong>${esc(q.titulo)}</strong>
    ${q.texto ? `<span class="dq-frase">${esc(q.texto)}</span>` : ""}
    <span class="dq-cta">${esc(q.botao || "Conhecer")}</span>
  </span>
  <picture class="dq-palco cena">${q.imagemLarga ? `<source media="(min-width: 900px)" srcset="${esc(q.imagemLarga)}">` : ""}<img src="${esc(q.imagem)}" alt="${esc(q.alt || "")}" loading="lazy" decoding="async"></picture>
</a>`;
    };
    slidesHtml.unshift(...(LOJA.queridinhos || []).filter((q) => q.titulo && q.imagem).map(slideQuerido));
    /* Slide da campanha (Natal): só enquanto estiver no prazo; mostra o maior desconto real e as fotos das promoções */
    if (temCampanha) {
      const maior = Math.max(0, ...promo.map(([p]) => pctDesc(p)));
      const dias = fim ? Math.ceil((fim - hoje) / 864e5) : 0;
      const prazo = fim ? (dias <= 1 ? "Termina hoje" : `Faltam ${dias} dias para o Natal`) : "";
      const fotos = (promo.length ? promo : disp).slice(0, 3)
        .map(([p]) => `<img src="${esc(p.imagem)}" alt="" decoding="async">`).join("");
      const comArte = !!c.imagem && (!(c.produtos || []).length || c.produtos.some((id) => disp.some(([p]) => p.id === id)));
      const palco = comArte
        ? `<picture class="dq-palco cena">${c.imagemLarga ? `<source media="(min-width: 900px)" srcset="${esc(c.imagemLarga)}">` : ""}<img src="${esc(c.imagem)}" alt="Body splash VF e roll-on Heaven Santal &amp; Fig, da Wepink, em cenário de Natal" decoding="async"></picture>`
        : `<span class="dq-palco trio">${fotos}</span>`;
      slidesHtml.unshift(`<a class="dq-slide campanha${comArte ? " com-cena" : ""}" href="#catalogo" role="group" aria-roledescription="banner" aria-label="${esc(c.titulo)}">
  <span class="dq-texto">
    <em class="dq-etiqueta">🎄 ${esc(c.selo || "Promoção")}</em>
    <strong>${esc(c.titulo)}</strong>
    ${maior > 0 ? `<span class="dq-oferta">até <b>${maior}% off</b></span>` : ""}
    ${c.texto ? `<span class="dq-frase">${esc(c.texto)}</span>` : ""}
    ${prazo ? `<span class="dq-resta">⏳ ${prazo}</span>` : ""}
    <span class="dq-cta">${esc(c.botao || "Ver ofertas")}</span>
  </span>
  ${palco}
  <i class="dq-neve" aria-hidden="true">✦ ✧ ✦ ✧ ✦</i>
</a>`);
    }
    /* Slide da linha árabe: os dois frascos na mesma cena, com um botão para a ficha de cada um */
    if (temArabe) {
      const situacao = daLinha.every((p) => p.emBreve) ? " · Em breve" : daLinha.some((p) => p.emBreve) ? "" : " · Pronta entrega";
      // preço só com todos à venda: "R$ X cada" quando é igual, "a partir de R$ X" quando muda
      const valores = daLinha.map((p) => (p.emBreve ? NaN : Math.min(...precos(p))));
      const menor = Math.min(...valores);
      const valor = !isFinite(menor) ? "" : daLinha.length > 1 && valores.every((v) => v === menor) ? `<b>${brl.format(menor)}</b> cada` : `${daLinha.length > 1 ? "a partir de " : ""}<b>${brl.format(menor)}</b>`;
      slidesHtml.unshift(`<div class="dq-slide arabe" role="group" aria-roledescription="banner" aria-label="${esc(a.titulo)}">
  <span class="dq-texto">
    <em class="dq-etiqueta">${esc(a.selo || "Linha árabe")}${situacao}</em>
    <strong>${esc(a.titulo)}</strong>
    ${a.texto ? `<span class="dq-frase">${esc(a.texto)}</span>` : ""}
    ${valor ? `<span class="dq-preco">${valor}</span>` : ""}
    <span class="dq-botoes">${daLinha.map((p) => `<a class="dq-cta" href="#${esc(p.id)}">${esc(p.nome)}</a>`).join("")}</span>
  </span>
  <span class="dq-palco cena"><img src="${esc(a.imagem)}" alt="${esc("Frascos " + daLinha.map((p) => p.nome).join(" e ") + " entre arcos, lanternas e grafismos árabes")}" decoding="async"></span>
</div>`);
    }
    /* Código 8 e Cherry: chamadas "Em breve", nesta ordem, logo depois da Lab 8 (Bruno, 31/12/2026) */
    slidesHtml.unshift(...[LOJA.emBreveCodigo8, LOJA.emBreveCherry].flatMap((b) => {
      const p = b && PRODUTOS.find((x) => x.id === b.ficha);
      return b && b.titulo && b.imagem && p && emEstoque(p) ? [slideQuerido({ ...b, soSituacao: true, texto: p.emBreve ? b.texto : b.textoChegou })] : [];
    }));
    /* Slide "Novidade Lab 8": os frascos mais famosos; o botão filtra o catálogo pela marca. Some quando nenhum estiver disponível ou chegando */
    if (temNovidade) {
      const situacao = novos.every((p) => p.emBreve) ? " · Em breve" : naFoto.length === (nv.produtos || []).length && naFoto.every((p) => emEstoque(p) && !p.emBreve) ? " · Pronta entrega" : "";   // só promete entrega quando todos os frascos da foto estão disponíveis
      slidesHtml.unshift(`<a class="dq-slide com-cena lab8" href="#catalogo" data-busca="${esc(nv.busca || "")}" role="group" aria-roledescription="banner" aria-label="${esc(nv.titulo)}">
  <span class="dq-texto">
    <em class="dq-etiqueta">${esc(nv.selo || "Novidade")}${situacao}</em>
    <strong>${esc(nv.titulo)}</strong>
    ${nv.texto ? `<span class="dq-frase">${esc(nv.texto)}</span>` : ""}
    <span class="dq-cta">${esc(nv.botao || "Ver a linha")}</span>
  </span>
  <span class="dq-palco cena"><img src="${esc(nv.imagem)}" alt="${esc(nv.alt || "Frascos " + naFoto.map((p) => p.nome).join(", ") + ", da Lab 8")}" decoding="async"></span>
</a>`);
    }
    /* Slide das Trilogias das Deusas: o primeiro de todos (Bruno, 31/12/2026) */
    if (temTrilogias) {
      const situacao = trilogias.every((p) => p.emBreve) ? td.chegada || "Em breve" : trilogias.some((p) => p.emBreve) ? td.selo || "Novidade" : "Pronta entrega";
      slidesHtml.unshift(`<a class="dq-slide com-cena deusas" href="#catalogo" data-busca="${esc(td.busca || "")}" role="group" aria-roledescription="banner" aria-label="${esc(situacao + ": " + td.titulo)}">
  <span class="dq-texto">
    <em class="dq-etiqueta">${esc(situacao)}</em>
    <strong>${esc(td.titulo)}</strong>
    ${td.texto ? `<span class="dq-frase">${esc(td.texto)}</span>` : ""}
    <span class="dq-cta">${esc(td.botao || "Ver produtos")}</span>
  </span>
  <span class="dq-palco cena"><img src="${esc(td.imagem)}" alt="Caixas da Trilogia das Deusas I e II, da Aura Beauty, com três body splashes cada" decoding="async"></span>
</a>`);
    }
    dq.trilho.innerHTML = slidesHtml.join("");
    $(".destaques").hidden = !slidesHtml.length;
    dq.vez = 0; roda();
  }
  // banner com data-busca: mostra só os produtos daquela marca e desce até eles
  dq.trilho.addEventListener("click", (e) => {
    const b = e.target.closest("[data-busca]");
    if (!b || !b.dataset.busca) return;
    e.preventDefault();
    Object.assign(estado, { genero: "Todos", familia: "Todas", ocasiao: "Toda ocasião", busca: semAcento(b.dataset.busca) });
    $("#busca").value = b.dataset.busca;
    filtros(); listar();
    $("#catalogo").scrollIntoView({ behavior: calmo ? "auto" : "smooth" });
  });
  const slides = () => dq.trilho.children;
  function vai(k, suave = true) {
    const n = slides().length; if (!n) return;
    dq.vez = (k + n) % n;
    dq.trilho.scrollTo({ left: slides()[dq.vez].offsetLeft, behavior: suave && !calmo ? "smooth" : "auto" });
    marcaPonto();
  }
  function marcaPonto() {}   // o banner não tem bolinhas (pedido do Bruno): só as setas
  function roda() {          // passa sozinho a cada 4,5 s; para quando a pessoa mexe no carrossel
    clearInterval(dq.timer);
    if (calmo || dq.parado || slides().length < 2) return;
    dq.timer = setInterval(() => { if (!document.hidden) vai(dq.vez + 1); }, 4500);
  }
  const para = () => { dq.parado = true; clearInterval(dq.timer); };
  $("#dq-ant").addEventListener("click", () => { para(); vai(dq.vez - 1); });
  $("#dq-prox").addEventListener("click", () => { para(); vai(dq.vez + 1); });
  dq.trilho.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); para(); vai(dq.vez + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); para(); vai(dq.vez - 1); }
  });
  dq.trilho.addEventListener("pointerdown", para, { passive: true });
  dq.trilho.addEventListener("touchstart", para, { passive: true });
  let fimRolar = 0;   // quando a pessoa arrasta com o dedo, a bolinha acompanha o slide que ficou na tela
  dq.trilho.addEventListener("scroll", () => {
    clearTimeout(fimRolar);
    fimRolar = setTimeout(() => {
      const w = dq.trilho.clientWidth || 1;
      const k = Math.round(dq.trilho.scrollLeft / w);
      if (k !== dq.vez) { dq.vez = Math.max(0, Math.min(k, slides().length - 1)); marcaPonto(); }
    }, 90);
  }, { passive: true });
  const sec = $(".destaques");
  sec.addEventListener("mouseenter", () => clearInterval(dq.timer));
  sec.addEventListener("mouseleave", roda);
  sec.addEventListener("focusin", () => clearInterval(dq.timer));

  /* ---------- Grade ---------- */
  function listar() {
    marcaFiltros();
    const itens = PRODUTOS.map((p, i) => [p, i])
      .filter(([p]) => passa(p))
      .sort(([a], [b]) => ordem(a) - ordem(b) || grupoLista(a) - grupoLista(b) || posVenda(a) - posVenda(b));
    const principais = itens.filter(([p]) => !p.emBreve);
    const breve = itens.filter(([p]) => p.emBreve);
    $("#grade").innerHTML = principais
      .map(([p, i]) => {
        const fora = p.disponivel === false || p.vendido;
        const notas = ((p.notas && p.notas.topo) || p.ativos || []).slice(0, 3).map(esc).join(" · ");
        const pr = precos(p);
        const preco = fora
          ? "Esgotado"
          : pr.length
          ? `${p.precoDe ? `<s>${brl.format(p.precoDe)}</s> ` : ""}${pr.length > 1 ? "<small>a partir de</small> " : ""}${brl.format(Math.min(...pr))}${tagDesc(p)}`
          : "<small>Consulte o valor</small>";
        return `
<a class="cartao${fora ? " indisponivel" : ""}" href="#${esc(p.id)}" style="--cor:${esc(p.cor || "#c9a96e")}">
  <div class="cartao-arte${classeArte(p)}">${selo(p)}${seloLanca(p)}${arte(p, i)}</div>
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
  <div class="cartao-arte${classeArte(p)}">${seloLanca(p)}${arte(p, i)}</div>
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

  /* Segunda foto (LOJA.fotos2): passa de lado com o dedo ou pelas setas */
  const foto2 = (p) => (p.imagem && (LOJA.fotos2 || {})[p.id]) || null;
  const galeria = (p, i) => `<div class="galeria" id="galeria" tabindex="0" role="group" aria-label="Fotos de ${esc(p.nome)}">
  <div class="galeria-foto">${arte(p, i, "m")}</div>
  <div class="galeria-foto"><img src="${esc(foto2(p).img)}" alt="${esc(foto2(p).alt)}" decoding="async"></div>
</div>
<button class="galeria-seta ant" type="button" data-passo="-1" aria-label="Foto anterior" hidden>‹</button>
<button class="galeria-seta prox" type="button" data-passo="1" aria-label="${esc(foto2(p).seta || "Ver a inspiração")}">›</button>`;
  function ligaGaleria() {
    const g = $("#galeria");
    if (!g) return;
    const setas = [...g.parentNode.querySelectorAll(".galeria-seta")];
    setas.forEach((b) => b.addEventListener("click", () => g.scrollTo({ left: b.dataset.passo > 0 ? g.clientWidth : 0, behavior: calmo ? "auto" : "smooth" })));
    g.addEventListener("scroll", () => {
      const segunda = g.scrollLeft > g.clientWidth / 2;
      setas[0].hidden = !segunda; setas[1].hidden = segunda;
    }, { passive: true });
  }

  /* ---------- Compartilhar: abre o menu do próprio aparelho (WhatsApp, Instagram, o que houver) ---------- */
  const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const nomeCompleto = (p) => (!p.tipo || semAcento(p.nome).includes(semAcento(p.tipo).split(" ")[0]) ? p.nome : `${p.tipo} ${p.nome}`);
  // p/<código>.html mostra a foto do produto na prévia do link e leva para a ficha; produto novo ainda sem página usa ./#código
  const linkProduto = (p) =>
    new URL(typeof PAGINAS_PRODUTO !== "undefined" && PAGINAS_PRODUTO.includes(p.id) ? `p/${p.id}.html` : `./#${p.id}`, location.href.split("#")[0]).href;
  let fotoPronta = null;   // { id, arquivo }: preparada ao abrir a ficha, porque o menu tem que abrir no mesmo toque
  function preparaFoto(p) {
    fotoPronta = null;
    // no iPhone vai só o link (a prévia já traz a foto): junto com um arquivo, alguns apps descartam o texto e o link
    if (iOS || !p.imagem || !navigator.canShare) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas"), t = (c.width = c.height = 1080), x = c.getContext("2d");
      const f = Math.min(t / img.naturalWidth, t / img.naturalHeight), w = img.naturalWidth * f, h = img.naturalHeight * f;
      x.fillStyle = "#fff"; x.fillRect(0, 0, t, t);
      x.drawImage(img, (t - w) / 2, (t - h) / 2, w, h);
      c.toBlob((b) => {   // JPEG: o WhatsApp trata .webp como figurinha
        if (!b || $("#ficha-corpo").dataset.id !== p.id) return;
        const arquivo = new File([b], `${p.id}.jpg`, { type: "image/jpeg" });
        if (navigator.canShare({ files: [arquivo] })) fotoPronta = { id: p.id, arquivo };
      }, "image/jpeg", 0.9);
    };
    img.src = p.imagem;
  }
  async function compartilhar(p, botao) {
    const link = linkProduto(p), nome = nomeCompleto(p) + (p.marca ? ` (${p.marca})` : "");
    const texto = `Olha o que eu vi no ${LOJA.nome}: ${nome} 💕`;
    if (navigator.share) {
      const comFoto = fotoPronta && fotoPronta.id === p.id;
      try {
        await navigator.share(comFoto ? { files: [fotoPronta.arquivo], title: nome, text: `${texto}\n${link}` } : { title: nome, text: texto, url: link });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;   // a pessoa fechou o menu
      }
    }
    // sem menu de compartilhar (alguns computadores e navegadores dentro de apps): copia o link
    const rotulo = botao.querySelector("span");
    try {
      await navigator.clipboard.writeText(`${texto}\n${link}`);
      rotulo.textContent = "Link copiado";
      setTimeout(() => { rotulo.textContent = "Compartilhar"; }, 2500);
    } catch (e) {
      window.prompt("Copie o link do produto:", link);
    }
  }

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
      .map((t) => `<li><span>${esc(t.ml)} ml</span><strong>${p.precoDe ? `<s>${brl.format(p.precoDe)}</s> ` : ""}${typeof t.preco === "number" ? brl.format(t.preco) : "Consulte"}${tagDesc(p)}</strong></li>`)
      .join("");
    const rotulo = [p.tipo, p.nome].filter(Boolean).join(" ");
    const pedido = linkWhats(
      p.emBreve || esgotado
        ? `Olá! Quero ser avisado(a) quando chegar: ${rotulo}${p.marca ? " (" + p.marca + ")" : ""}.`
        : `Olá! Tenho interesse em: ${rotulo}${p.marca ? " (" + p.marca + ")" : ""}.`
    );
    const temNotas = n.topo || n.coracao || n.fundo;
    const vende = !p.emBreve && !esgotado;
    const camp = LOJA.campanha || {};
    const natal = !!camp.titulo && (!camp.fim || new Date().toISOString().slice(0, 10) <= camp.fim);

    $("#ficha-corpo").dataset.id = p.id;
    $("#ficha-corpo").innerHTML = `
<div class="ficha-arte${classeArte(p)}" style="--cor:${esc(p.cor || "#c9a96e")}">${selo(p)}${seloLanca(p)}${foto2(p) ? galeria(p, i) : arte(p, i, "m")}</div>
<div class="ficha-texto">
  <p class="cartao-marca">${[p.marca, p.tipo].filter(Boolean).map(esc).join(" · ")}</p>
  <h2 id="ficha-nome">${esc(p.nome)}</h2>
  <p class="cartao-meta">${[p.concentracao, p.familia, p.genero].filter(Boolean).map(esc).join(" · ")}</p>
  <button type="button" class="btn-compartilhar" id="compartilhar">${SVG('<path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/>')}<span aria-live="polite">Compartilhar</span></button>
  ${p.frase ? `<p class="ficha-frase">${esc(p.frase)}</p>` : ""}
  <p class="ficha-descricao">${esc(p.descricao)}</p>
  ${perfil(p)}
  ${quandoUsar(p)}
  ${
    temNotas
      ? `<h3>Pirâmide olfativa</h3>
  <p class="piramide-intro">Topo é o que você sente primeiro, nos minutos iniciais. Coração é a alma do perfume, que aparece depois. Fundo é o que fica na pele por mais tempo.</p>
  <dl class="piramide">
    ${camada("Topo", "notas de saída", n.topo)}
    ${camada("Coração", "notas de corpo", n.coracao)}
    ${camada("Fundo", "o que permanece", n.fundo)}
  </dl>`
      : ""
  }
  ${modoDeUsar(p)}
  ${p.ativos && p.ativos.length ? `<h3>Ativos</h3><p class="ativos">${p.ativos.map((x) => `<span>${esc(x)}</span>`).join("")}</p>` : ""}
  <div id="ficha-avaliacoes" data-id="${esc(p.id)}">${window.Avaliacoes ? Avaliacoes.ficha(p.id) : ""}</div>
  <h3>Tamanhos e valores</h3>
  <ul class="tamanhos">${tamanhos}</ul>
  ${p.emBreve ? `<p class="aviso">Em breve no catálogo.</p>` : esgotado ? `<p class="aviso">Esgotado no momento. Consulte nova remessa.</p>` : ""}
  ${vende && poucas(p) ? `<p class="ficha-resta">${p.quantidade === 1 ? "Só 1 unidade a pronta entrega" : `Últimas ${p.quantidade} unidades a pronta entrega`}</p>` : ""}
  ${vende && natal ? `<p class="ficha-presente">🎁 Um presente que perfuma o Natal inteiro. Peça antes que acabe.</p>` : ""}
  ${pedido ? `<a class="btn-pedir" href="${esc(pedido)}" target="_blank" rel="noopener">${!vende ? "Avise-me quando chegar" : pctDesc(p) ? `Garantir com ${pctDesc(p)}% off` : "Pedir pelo WhatsApp"}</a>` : ""}
  ${vende ? `<p class="ficha-confianca"><span>✓ Produto original</span><span>✓ Pix ou dinheiro</span><span>✓ Entrega combinada com a Débora</span></p>` : ""}
</div>`;
    ligaGaleria();
    preparaFoto(p);
    $("#compartilhar").addEventListener("click", (e) => compartilhar(p, e.currentTarget));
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
    destaques();
    if (!ficha.open) rota();
  }
  window.Catalogo = { atualizar() { window.PRECOS_OK = true; atualizar(); } };   // planilha chegou: o quiz pode mostrar preços

  if (window.Planilha && Planilha.esperar) {
    $("#contagem").textContent = "Carregando produtos…";
    Planilha.esperar.then(() => {
      if (!$("#grade").children.length && !$("#grade-breve").children.length) atualizar();
    });
  } else atualizar();
})();
