/* =====================================================================
   QUIZ "DESCUBRA O SEU PERFUME IDEAL" (página de boas-vindas, cartao.html)
   A Béca grande faz 4 perguntas, reage a cada escolha e indica 3 produtos
   da planilha (disponíveis primeiro; "em breve" só completa a lista).

   Reações da Béca: animações que o Bruno faz no Gemini. Basta salvar os
   arquivos com estes nomes (WebP animado, GIF ou vídeo .mp4 curto em loop).
   Enquanto um arquivo não existir, aparece a imagem parada (beca/parada.webp).
   ===================================================================== */
(function () {
  "use strict";

  var REACOES = {
    ola:       "beca/reacoes/ola.webp",        // abre o quiz: acena e se apresenta
    pensando:  "beca/reacoes/pensando.webp",   // entre as perguntas
    feliz:     "beca/reacoes/feliz.webp",      // gostou da escolha
    borrifar:  "beca/reacoes/borrifar.webp",   // calculando o resultado (borrifa o perfume)
    resultado: "beca/reacoes/resultado.webp"   // mostra a indicação, animada
  };
  var PARADA = "beca/parada.webp";

  var PERGUNTAS = [
    { id: "quem", fala: "Pra começar: o perfume é pra quem?", reage: "Que amor! 💕",
      opcoes: [["ela", "👩 Pra mim / pra ela"], ["ele", "👨 Pra ele"], ["todos", "🤝 Tanto faz, quero compartilhar"]] },
    { id: "estilo", fala: "Qual cheirinho mais combina com você?", reage: "Hmm, ótima escolha!",
      opcoes: [["doce", "🍬 Doce e gostoso"], ["floral", "🌸 Floral e delicado"], ["fresco", "🍋 Fresco e cítrico"], ["amadeirado", "🌲 Amadeirado e marcante"]] },
    { id: "momento", fala: "E quando você vai usar mais?", reage: "Anotado! ✍️",
      opcoes: [["dia", "☀️ No dia a dia"], ["trabalho", "💼 No trabalho"], ["festa", "🎉 Em festas e à noite"], ["encontro", "💘 Em encontros"]] },
    { id: "forca", fala: "Por último: você gosta de um perfume…", reage: "Pronto! Deixa eu pensar…",
      opcoes: [["suave", "🫧 Suave, que fica pertinho"], ["medio", "✨ Na medida certa"], ["forte", "🔥 Marcante, que todo mundo sente"]] }
  ];

  var ESTILOS = {
    doce:       { re: /baunilha|caramel|doce|gourmand|chocolat|mel\b|praline|pralin|algod|marshmallow|cacau|tonka|acucar|frutas vermelhas|morango|cereja|amora|framboesa/, nome: "doce" },
    floral:     { re: /floral|rosa|jasmim|lirio|peonia|tuberosa|flor|magnolia|violeta|gardenia|orquidea|freesia|fresia|ylang|muguet/, nome: "floral" },
    fresco:     { re: /citric|limao|bergamota|laranja|mandarina|toranja|grapefruit|pera|maca|aquatic|marin|menta|hortela|verde|cha |fresc|pepino|melancia|frutad/, nome: "fresco" },
    amadeirado: { re: /madeir|amadeirad|cedro|sandalo|vetiver|patchouli|oud|couro|ambar|musgo|tabaco|especiad|pimenta|cardamomo|incenso|ambroxan/, nome: "amadeirado" }
  };
  var MOMENTOS = {
    dia:      { tag: /dia a dia|depois do banho|academia|praia|na bolsa/, per: /^dia|mais dia|dia e noite/, nome: "o dia a dia" },
    trabalho: { tag: /trabalho/, per: /^dia|mais dia|dia e noite/, nome: "o trabalho" },
    festa:    { tag: /festa|evento/, per: /noite/, nome: "festas e noites" },
    encontro: { tag: /encontro/, per: /noite/, nome: "encontros" }
  };
  var FORCA = { baixa: 1, media: 2, alta: 3, intensa: 4 };

  var limpo = function (s) { return String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var real = function (n) { return "R$ " + Number(n).toFixed(2).replace(".", ",").replace(",00", ""); };
  var notasDe = function (p) { var n = p.notas || {}; return [].concat(n.topo || [], n.coracao || [], n.fundo || []); };
  var forcaDe = function (p) { return FORCA[limpo(p.fixacao)] || FORCA[limpo(p.projecao)] || (/perfume|parfum|toilette|edt|edp/.test(limpo(p.tipo)) ? 3 : 2); };

  function recomendar(r) {
    var lista = PRODUTOS.filter(function (p) {
      if (p.vendido || p.disponivel === false || !p.imagem) return false;
      var tp = limpo(p.tipo), g = limpo(p.genero);
      if (/roll|antitransp|kit/.test(tp)) return false;
      if (r.quem === "ela" && /masculino/.test(g)) return false;
      if (r.quem === "ele" && /feminino/.test(g)) return false;
      return true;
    }).map(function (p) {
      var pts = 0, porque = [];
      var notas = notasDe(p), tudo = limpo([p.familia, p.frase, p.descricao].concat(notas, p.pontos || [], p.acordes || []).join(" "));
      var e = ESTILOS[r.estilo];
      var hits = notas.filter(function (x) { return e.re.test(limpo(x)); });
      if (e.re.test(limpo(p.familia))) { pts += 3; if (!hits.length) porque.push("família " + limpo(p.familia)); }
      if (hits.length) { pts += Math.min(4, hits.length); porque.push(e.nome + ": " + hits.slice(0, 3).join(", ").toLowerCase()); }
      else if (e.re.test(tudo)) pts += 1;
      var m = MOMENTOS[r.momento], oc = limpo(p.ocasiao), per = limpo(p.periodo);
      if (oc && m.tag.test(oc)) { pts += 3; porque.push("indicado para " + m.nome); }
      else if (per && m.per.test(per)) { pts += 1.5; porque.push("combina com " + m.nome); }
      var f = forcaDe(p), quer = { suave: 1.5, medio: 2.5, forte: 3.5 }[r.forca];
      pts += 2 - Math.abs(f - quer);
      if (r.forca === "forte" && p.fixacao) porque.push("fixação " + limpo(p.fixacao));
      if (r.forca === "suave" && /splash/.test(limpo(p.tipo))) { pts += 1; porque.push("leve, ótimo para reaplicar"); }
      if (r.quem === "ele" && /masculino/.test(limpo(p.genero))) pts += 1;
      if (r.quem === "todos" && /compartilh|unissex/.test(limpo(p.genero))) { pts += 2; porque.push("compartilhável"); }
      if (p.emBreve) pts -= 2.5;           // disponível na frente
      if (p.destaque) pts += .3;
      return { p: p, pts: pts, porque: porque };
    });
    lista.sort(function (a, b) { return b.pts - a.pts; });
    return lista.slice(0, 3);
  }

  /* ---------- tela ---------- */
  var caixa, midia, fala, corpo, passo = 0, resp = {};

  function reacao(nome) {
    var src = REACOES[nome] || PARADA, video = /\.mp4$/i.test(src);
    if (midia.dataset.src === src) return;
    var el = document.createElement(video ? "video" : "img");
    el.className = "qz-beca";
    el.alt = "Béca";
    if (video) { el.muted = true; el.autoplay = true; el.loop = true; el.playsInline = true; el.setAttribute("playsinline", ""); }
    el.addEventListener("error", function () { if (el.src.indexOf(PARADA) < 0) { var i = document.createElement("img"); i.className = "qz-beca"; i.alt = "Béca"; i.src = PARADA; el.replaceWith(i); } });
    el.src = src;
    midia.innerHTML = ""; midia.appendChild(el); midia.dataset.src = src;
    midia.classList.remove("pula"); void midia.offsetWidth; midia.classList.add("pula");
  }
  function diz(t) { fala.innerHTML = t; fala.classList.remove("ve"); void fala.offsetWidth; fala.classList.add("ve"); }

  function pergunta() {
    var q = PERGUNTAS[passo];
    reacao(passo === 0 ? "ola" : "pensando");
    diz((passo === 0 ? "Oi! Eu sou a <b>Béca</b> e vou achar o seu perfume ideal em 4 perguntinhas. " : "") + q.fala);
    corpo.innerHTML = '<div class="qz-passos">' + PERGUNTAS.map(function (_, i) { return '<i class="' + (i <= passo ? "on" : "") + '"></i>'; }).join("") + "</div>" +
      '<div class="qz-opcoes">' + q.opcoes.map(function (o) { return '<button type="button" data-v="' + o[0] + '">' + o[1] + "</button>"; }).join("") + "</div>";
    corpo.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        resp[q.id] = b.dataset.v;
        b.classList.add("esc");
        corpo.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
        reacao("feliz"); diz(q.reage);
        setTimeout(function () { passo++; passo < PERGUNTAS.length ? pergunta() : calcula(); }, 1100);
      });
    });
  }

  function calcula() {
    reacao("borrifar"); diz("Misturando as notas… ✨");
    corpo.innerHTML = '<div class="qz-gira"></div>';
    setTimeout(resultado, 1600);
  }

  function resultado() {
    var top = recomendar(resp);
    reacao("resultado");
    if (!top.length) { diz("Não achei nada com esse perfil agora 😢 Fala com a gente no WhatsApp que a gente te ajuda!"); corpo.innerHTML = botoesFim([]); liga([]); return; }
    diz("Achei! Acho que <b>" + esc(top[0].p.nome) + "</b> é a sua cara 💕");
    corpo.innerHTML = '<div class="qz-res">' + top.map(function (x, i) {
      var p = x.p, t = (p.tamanhos && p.tamanhos[0]) || {};
      return '<a class="qz-prod' + (i === 0 ? " top" : "") + '" href="./#' + encodeURIComponent(p.id) + '">' +
        (i === 0 ? '<em>Seu par perfeito</em>' : "") +
        '<img alt="" src="' + esc(p.imagem) + '"><div><b>' + esc(p.nome) + "</b>" +
        "<small>" + esc([p.marca, p.tipo].filter(Boolean).join(" · ")) + (p.emBreve ? " · em breve" : "") + "</small>" +
        (x.porque.length ? "<p>" + esc(x.porque.slice(0, 2).join(" · ")) + "</p>" : "") +
        (t.preco && !p.emBreve ? "<span>" + real(t.preco) + "</span>" : "") + "</div></a>";
    }).join("") + "</div>" + botoesFim(top);
    liga(top);
  }

  function botoesFim(top) {
    return '<div class="qz-fim"><a class="qz-zap" id="qzZap" target="_blank" rel="noopener">💬 Quero esse! Falar no WhatsApp</a>' +
      '<button type="button" class="qz-de-novo" id="qzDeNovo">↺ Refazer o quiz</button></div>';
  }
  function liga(top) {
    var nomes = top.map(function (x) { return x.p.nome; });
    var msg = nomes.length ? "Olá! Fiz o quiz da Béca e deu " + nomes.join(", ") + ". Quero saber mais!" : "Olá! Fiz o quiz da Béca e quero ajuda para escolher um perfume.";
    document.getElementById("qzZap").href = "https://wa.me/" + LOJA.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(msg);
    document.getElementById("qzDeNovo").addEventListener("click", comeca);
  }

  function comeca() { passo = 0; resp = {}; pergunta(); }

  function abre() {
    if (!caixa) monta();
    caixa.hidden = false;
    document.body.style.overflow = "hidden";
    comeca();
  }
  function fecha() { caixa.hidden = true; document.body.style.overflow = ""; }

  function monta() {
    caixa = document.createElement("div");
    caixa.className = "qz";
    caixa.setAttribute("role", "dialog");
    caixa.setAttribute("aria-label", "Quiz: descubra o seu perfume ideal");
    caixa.innerHTML = '<div class="qz-janela"><button type="button" class="qz-x" aria-label="Fechar">✕</button>' +
      '<div class="qz-palco"><div class="qz-midia"></div><div class="qz-fala"></div></div><div class="qz-corpo"></div></div>';
    document.body.appendChild(caixa);
    midia = caixa.querySelector(".qz-midia");
    fala = caixa.querySelector(".qz-fala");
    corpo = caixa.querySelector(".qz-corpo");
    caixa.querySelector(".qz-x").addEventListener("click", fecha);
    caixa.addEventListener("click", function (e) { if (e.target === caixa) fecha(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !caixa.hidden) fecha(); });
  }

  window.Quiz = { abrir: abre, recomendar: recomendar };
  document.querySelectorAll("[data-quiz]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); abre(); }); });
  if (location.hash === "#quiz") abre();
})();
