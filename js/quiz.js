/* =====================================================================
   QUIZ "DESCUBRA O SEU PERFUME IDEAL" (boas-vindas cartao.html e popup no catálogo index.html)
   A Béca grande faz 4 perguntas, reage a cada escolha e indica 3 produtos
   da planilha (disponíveis primeiro; "em breve" só completa a lista).

   Visual de jogo (js/cena.js): Béca de meio corpo no alto e a caixa de fala
   embaixo, com o nome dela, o texto letra por letra e as opções dentro da caixa.
   Reações: por padrão a própria Béca animada (acena, pensa, borrifa, comemora).
   Para usar uma animação feita no Gemini numa reação, ponha o caminho do arquivo
   (WebP animado, GIF ou vídeo .mp4 curto em loop) em REACOES; vazio = Béca animada.
   ===================================================================== */
(function () {
  "use strict";

  var REACOES = {
    ola:       "",   // abre o quiz: acena e se apresenta           (Béca animada: "ola")
    pensando:  "",   // última pergunta respondida                  (Béca animada: "pensando")
    borrifar:  "",   // calculando o resultado                      (Béca animada: "borrifar")
    resultado: "",   // mostra a indicação                          (Béca animada: "animada")
    escolha:   ""    // a pessoa escolheu um dos 3 perfumes         (Béca animada: "obrigada")
  };
  var ANIMADA = { ola: "ola", pensando: "pensando", borrifar: "borrifar", resultado: "animada", escolha: "obrigada" };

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
      var hits = notas.filter(function (x, k) { return e.re.test(limpo(x)) && notas.indexOf(x) === k; });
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
  var caixa, retrato, fala, corpo, passo = 0, resp = {};

  function reacao(nome) {
    var src = REACOES[nome], velho = retrato.querySelector(".midia");
    if (velho) velho.remove();
    retrato.classList.remove("com-video");
    if (!src) { Cena.estado(ANIMADA[nome] || "parada"); return; }
    var video = /\.mp4$/i.test(src), el = document.createElement(video ? "video" : "img");
    el.className = "midia"; el.alt = "Béca";
    if (video) { el.muted = true; el.autoplay = true; el.loop = true; el.playsInline = true; el.setAttribute("playsinline", ""); }
    el.addEventListener(video ? "loadeddata" : "load", function () { retrato.classList.add("com-video"); });
    el.addEventListener("error", function () { el.remove(); Cena.estado(ANIMADA[nome] || "parada"); });
    el.src = src; retrato.appendChild(el);
  }
  /* ritmo do quiz: texto ágil (2 letras a cada 14 ms, pausa curta na pontuação) */
  var RITMO = { ms: 14, letras: 2, pausa: 3 };
  function diz(t, pronto, opc) { Cena.escreve(fala, t, pronto, Object.assign({}, RITMO, opc)); }

  function pergunta() {
    var q = PERGUNTAS[passo];
    if (passo === 0) reacao("ola");
    corpo.innerHTML = '<div class="qz-passos" aria-label="Pergunta ' + (passo + 1) + ' de ' + PERGUNTAS.length + '">' +
      PERGUNTAS.map(function (_, i) { return '<i class="' + (i <= passo ? "on" : "") + '"></i>'; }).join("") + "</div>";
    diz((passo === 0 ? "Oi! Vou achar o seu perfume ideal em <b>4 perguntinhas</b>. " : "") + q.fala, function () {
      var box = document.createElement("div");
      box.className = "escolhas";
      box.innerHTML = q.opcoes.map(function (o) { return '<button type="button" class="escolha" data-v="' + o[0] + '">' + o[1] + "</button>"; }).join("");
      corpo.appendChild(box);
      box.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () {
          resp[q.id] = b.dataset.v;
          b.classList.add("esc");
          box.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
          var ultima = passo === PERGUNTAS.length - 1;
          if (ultima) reacao("pensando");
          diz(q.reage, function () { setTimeout(function () { passo++; passo < PERGUNTAS.length ? pergunta() : calcula(); }, ultima ? 450 : 250); }, { falar: !ultima });
        });
      });
      box.querySelector("button").focus({ preventScroll: true });
    }, { falar: passo > 0 });
  }

  function calcula() {
    reacao("borrifar");
    corpo.innerHTML = '<div class="qz-gira"></div>';
    diz("Misturando as notas… ✨", null, { falar: false });
    setTimeout(resultado, 1400);
  }

  function resultado() {
    var top = recomendar(resp);
    reacao("resultado");
    if (!top.length) { diz("Não achei nada com esse perfil agora 😢 Dá uma olhada no catálogo completo!", null, { falar: false }); corpo.innerHTML = botoesFim([]); liga([]); return; }
    diz("Achei! Acho que <b>" + esc(top[0].p.nome) + "</b> é a sua cara 💕", null, { falar: false });
    /* os 3 produtos são opções: o botão "Ver no catálogo" só libera depois que a pessoa escolhe um */
    corpo.innerHTML = '<p class="qz-dica">Toque no que mais te chamou atenção:</p><div class="qz-res" role="radiogroup" aria-label="Escolha um perfume">' + top.map(function (x, i) {
      var p = x.p, t = (p.tamanhos && p.tamanhos[0]) || {};
      return '<button type="button" role="radio" aria-checked="false" class="qz-prod' + (i === 0 ? " top" : "") + '" data-i="' + i + '">' +
        (i === 0 ? '<em>Seu par perfeito</em>' : "") +
        '<img alt="" src="' + esc(p.imagem) + '"><div><b>' + esc(p.nome) + "</b>" +
        "<small>" + esc([p.marca, p.tipo].filter(Boolean).join(" · ")) + (p.emBreve ? " · em breve" : "") + "</small>" +
        (x.porque.length ? "<p>" + esc(x.porque.slice(0, 2).join(" · ")) + "</p>" : "") +
        (t.preco && !p.emBreve && window.PRECOS_OK ? "<span>" + real(t.preco) + "</span>" : "") + '</div><s aria-hidden="true"></s></button>';
    }).join("") + "</div>" + botoesFim(top);
    liga(top);
  }

  function botoesFim(top) {
    return '<div class="qz-fim"><a class="qz-ver" id="qzVer" href="./"' + (top.length ? ' aria-disabled="true" tabindex="-1"' : "") + '>' + (top.length ? "Escolha um perfume acima" : "Ver o catálogo →") + "</a>" +
      '<button type="button" class="qz-de-novo" id="qzDeNovo" aria-label="Refazer o quiz">↺ Refazer</button></div>';
  }
  function liga(top) {
    var ver = document.getElementById("qzVer");
    corpo.querySelectorAll(".qz-prod").forEach(function (b) {
      b.addEventListener("click", function () {
        corpo.querySelectorAll(".qz-prod").forEach(function (o) { o.classList.remove("sel"); o.setAttribute("aria-checked", "false"); });
        b.classList.add("sel"); b.setAttribute("aria-checked", "true");
        var p = top[+b.dataset.i].p;
        ver.href = "./#" + encodeURIComponent(p.id);
        ver.textContent = "Ver " + p.nome + " no catálogo →";
        ver.removeAttribute("aria-disabled"); ver.removeAttribute("tabindex");
        reacao("escolha");
        diz("Ótima escolha! <b>" + esc(p.nome) + "</b> te espera no catálogo 💕", null, { falar: false });
      });
    });
    document.getElementById("qzDeNovo").addEventListener("click", comeca);
    /* no catálogo o quiz é uma janela: o link fecha o quiz e abre a ficha na mesma página */
    ver.addEventListener("click", function (e) {
      if (!document.getElementById("catalogo")) return;
      fecha();
      if (ver.getAttribute("href") === "./") { e.preventDefault(); document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" }); }
    });
  }

  function comeca() { passo = 0; resp = {}; pergunta(); }

  var voltaPara = null;
  function abre() {
    voltaPara = document.activeElement;
    if (!caixa) monta();
    caixa.hidden = false;
    document.body.style.overflow = "hidden";
    Cena.beca(retrato);          // a Béca da página vem para o quiz
    comeca();
  }
  function fecha() {
    caixa.hidden = true; document.body.style.overflow = "";
    var casa = document.getElementById("retrato");
    if (casa) { Cena.beca(casa); Cena.estado("parada"); }   // e volta para a página
    if (voltaPara && voltaPara.focus) voltaPara.focus();
  }

  function monta() {
    caixa = document.createElement("div");
    caixa.className = "qz";
    caixa.setAttribute("role", "dialog");
    caixa.setAttribute("aria-modal", "true");
    caixa.setAttribute("aria-label", "Quiz: descubra o seu perfume ideal");
    caixa.innerHTML = '<div class="qz-janela" data-palco><button type="button" class="qz-x" aria-label="Fechar">✕</button>' +
      '<div class="cena qz-cena"><div class="retrato" data-max="640" data-frac="0.34"></div>' +
      '<div class="caixa"><span class="nome-tag">Béca <small>perfumista</small></span>' +
      '<p class="caixa-txt" aria-hidden="true"></p><p class="leitor" aria-live="polite"></p><div class="qz-corpo"></div></div></div></div>';
    document.body.appendChild(caixa);
    retrato = caixa.querySelector(".retrato");
    fala = caixa.querySelector(".caixa-txt");
    corpo = caixa.querySelector(".qz-corpo");
    caixa.querySelector(".qz-x").addEventListener("click", fecha);
    caixa.addEventListener("click", function (e) { if (e.target === caixa) fecha(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !caixa.hidden) fecha(); });
  }

  window.Quiz = { abrir: abre, recomendar: recomendar };
  document.querySelectorAll("[data-quiz]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); abre(); }); });
  if (location.hash === "#quiz") window.addEventListener("load", function () { setTimeout(abre, 0); });
})();
