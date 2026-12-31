/* Déb — assistente virtual em balões de fala.
   Depende de js/beca-rig.js (desenho e animações da Béca) e de js/produtos.js (LOJA e PRODUTOS).
   Uso:  const a = DebAssistente.iniciar({ catalogo: "" });   // catalogo: prefixo dos links dos produtos
*/
(function () {
  "use strict";

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var limpo = function (s) { return String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
  var brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function iniciar(opc) {
    opc = opc || {};
    var NOME = (typeof LOJA !== "undefined" && LOJA.assistente) || "Béca";
    var catalogo = opc.catalogo || "";
    var whats = function (texto) {
      return LOJA.whatsapp ? "https://wa.me/" + LOJA.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(texto) : "";
    };

    /* ---------- estrutura ---------- */
    var raiz = document.createElement("div");
    raiz.className = "deba";
    raiz.innerHTML =
      '<section class="deba-balao fala" role="dialog" aria-label="' + NOME + ', assistente virtual" hidden>' +
        '<span class="deba-nome">' + NOME + ' <small>perfumista</small></span>' +
        '<button type="button" class="deba-x" aria-label="Fechar">×</button>' +
        '<div class="deba-conteudo" aria-live="polite">' +
          '<p class="deba-voce" hidden></p>' +
          '<p class="deba-dica-topo" hidden><span aria-hidden="true">💡</span> Dica!</p>' +
          '<div class="deba-texto"></div>' +
          '<div class="deba-pontos" hidden><i></i><i></i><i></i></div>' +
          '<div class="deba-extra"></div>' +
          '<div class="deba-opcoes"></div>' +
        '</div>' +
        '<form class="deba-form" hidden>' +
          '<input type="text" maxlength="200" placeholder="Ex.: perfume doce para a noite" aria-label="Escreva sua dúvida" autocomplete="off">' +
          '<button type="submit" aria-label="Enviar">➜</button>' +
        '</form>' +
        '<span class="deba-rabo" aria-hidden="true"><i></i><i></i></span>' +
      '</section>' +
      '<div class="deba-reacao" aria-hidden="true" hidden><span></span></div>' +
      '<div class="deba-deb" role="button" tabindex="0" aria-expanded="false" aria-label="Abrir a assistente virtual ' + NOME + '"></div>' +
      '<button type="button" class="deba-min" aria-label="Minimizar a ' + NOME + '" title="Minimizar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6"/></svg></button>' +
      '<button type="button" class="deba-volta" aria-label="Chamar a ' + NOME + ' de volta" title="Chamar a ' + NOME + '" hidden></button>';
    document.body.appendChild(raiz);

    var q = function (s) { return raiz.querySelector(s); };
    var balao = q(".deba-balao"), conteudo = q(".deba-conteudo"), elVoce = q(".deba-voce"), elDica = q(".deba-dica-topo");
    var elTexto = q(".deba-texto"), elPontos = q(".deba-pontos"), elExtra = q(".deba-extra"), elOpcoes = q(".deba-opcoes");
    var form = q(".deba-form"), campo = form.querySelector("input"), elReacao = q(".deba-reacao"), elDeb = q(".deba-deb");
    var elMin = q(".deba-min"), elVolta = q(".deba-volta");
    var deb = window.Deb.criar(elDeb);

    /* ---------- produtos ---------- */
    var situacao = function (p) { return p.emBreve ? "Em breve" : p.vendido || p.disponivel === false ? "Esgotado" : ""; };
    var disponiveis = function () { return PRODUTOS.filter(function (p) { return !situacao(p); }); };
    var preco = function (p) {
      var v = (p.tamanhos || []).map(function (t) { return t.preco; }).filter(function (x) { return typeof x === "number"; });
      return v.length ? brl.format(Math.min.apply(null, v)) : "consulte o valor";
    };
    var textoDe = function (p) {
      var n = p.notas || {};
      return limpo([p.nome, p.marca, p.tipo, p.familia, p.genero].concat(n.topo || [], n.coracao || [], n.fundo || [], p.ativos || []).join(" "));
    };
    var ordenar = function (lista) { return lista.slice().sort(function (a, b) { return Number(!!situacao(a)) - Number(!!situacao(b)); }); };
    var cartoes = function (lista, porques) {
      return '<div class="deba-prods">' + lista.map(function (p, i) {
        var pq = porques && porques[i];
        return '<a class="deba-prod" href="' + esc(catalogo) + '#' + esc(p.id) + '">' +
          (p.imagem ? '<img src="' + esc(p.imagem) + '" alt="" loading="lazy">' : '<span class="deba-prod-sem"></span>') +
          '<span><strong>' + esc(p.nome) + '</strong><small>' + esc(p.tipo || "") + ' · ' + esc(situacao(p) || preco(p)) + '</small>' +
          (pq ? '<small class="deba-porque">' + esc(pq) + '</small>' : '') + '</span><em>ver</em></a>';
      }).join("") + '</div>';
    };
    var sorteia = function (lista) { return lista[Math.floor(Math.random() * lista.length)]; };
    var juntar = function (l) { return l.length < 2 ? (l[0] || "") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]; };
    var minus = function (x) { return String(x || "").toLowerCase(); };
    var botaoWhats = function (rotulo, mensagem) {
      var link = whats(mensagem);
      return link ? '<a class="deba-whats" href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(rotulo) + '</a>' : "";
    };

    /* ---------- balão ---------- */
    var vez = 0, digitando = null, estado = "fechada", iniciou = false;
    var espera = function (ms, id) { return new Promise(function (ok) { setTimeout(function () { if (id === vez) ok(); }, ms); }); };

    function tipoBalao(t) { balao.classList.remove("fala", "pensa", "dica", "convite"); balao.classList.add(t); }

    function escreve(texto, id) {     // escreve letra a letra; resolve quando termina (ou ao tocar no balão)
      return new Promise(function (ok) {
        if (calmo) { elTexto.textContent = texto; return ok(); }
        var i = 0, letras = Array.from(texto);
        elTexto.textContent = "";
        function fim() { clearInterval(t); digitando = null; if (id === vez) { elTexto.textContent = texto; ok(); } }
        var t = setInterval(function () {
          if (id !== vez) { clearInterval(t); digitando = null; return; }
          i += 2;
          elTexto.textContent = letras.slice(0, i).join("");
          /* texto comprido: a linha que está sendo escrita fica sempre à vista */
          var passou = elTexto.offsetTop + elTexto.offsetHeight - conteudo.clientHeight;
          if (passou > conteudo.scrollTop) conteudo.scrollTop = passou;
          if (i >= letras.length) fim();
        }, 26);
        digitando = fim;
      });
    }

    /* m: { texto, extra (html), opcoes [[rótulo, ação]], tipo "fala"|"dica", anim, reacao, voce, pensar } */
    async function dizer(m) {
      var id = ++vez;
      if (digitando) digitando = null;
      balao.hidden = false; raiz.classList.add("aberta", "ativa"); estado = "aberta";
      elDeb.setAttribute("aria-expanded", "true");
      elExtra.innerHTML = ""; elOpcoes.innerHTML = ""; elExtra.classList.remove("entra"); elOpcoes.classList.remove("entra");
      elVoce.hidden = !m.voce; elVoce.textContent = m.voce ? "Você: " + m.voce : "";
      elDica.hidden = true; form.hidden = true;
      conteudo.scrollTop = 0;

      if (m.pensar !== false && !calmo) {          // balão de pensamento enquanto procura
        tipoBalao("pensa");
        elTexto.textContent = m.pensando || "Hum… deixa eu ver";
        elPontos.hidden = false;
        deb.estado("pensando");
        await espera(m.demora || 750, id);
      }
      elPontos.hidden = true;
      tipoBalao(m.tipo || "fala");
      elDica.hidden = m.tipo !== "dica";
      if (m.reacao) reagir(m.reacao);
      deb.estado(m.anim || "falando");        // animações próprias (olá, animada…) voltam sozinhas para "parada"
      await escreve(m.texto, id);
      if (id !== vez) return;
      elExtra.innerHTML = m.extra || "";
      elOpcoes.innerHTML = (m.opcoes || INICIO).map(function (b) {
        return '<button type="button" data-acao="' + esc(b[1]) + '"' + (b[1] === "inicio" ? ' class="volta"' : b[1] === "quiz" ? ' class="destaque"' : "") + '>' + esc(b[0]) + '</button>';
      }).join("");
      elExtra.classList.add("entra"); elOpcoes.classList.add("entra");
      form.hidden = !!m.semCampo;
      if (!m.anim) deb.estado("parada");
    }

    var reacaoT = 0;
    function reagir(texto) {
      elReacao.querySelector("span").textContent = texto;
      elReacao.hidden = false;
      elReacao.classList.remove("pop"); void elReacao.offsetWidth; elReacao.classList.add("pop");
      clearTimeout(reacaoT);
      reacaoT = setTimeout(function () { elReacao.hidden = true; }, 1900);
    }

    /* ---------- conversa ---------- */
    var INICIO = [
      ["🔮 Descobrir meu perfume ideal", "quiz"],      // em destaque: abre o quiz em popup (js/quiz.js)
      ["Sobre a Lab 8", "lab8"],
      ["Sobre a Wepink", "wepink"],
      ["Sobre a Aura Beauty", "aura"],
      ["Novidades", "novidades"],
      ["Curiosidades", "curiosidade"],
      ["Falar com a vendedora", "vendedora"]
    ];
    var comNota = function (re) {
      return ordenar(PRODUTOS.filter(function (p) { return re.test(textoDe(p)); })).slice(0, 4);
    };
    /* Curiosidades: [texto, regex de nota para mostrar produtos do catálogo que a têm (opcional)] */
    var CURIOSIDADES = [
      ["Todo perfume é uma pirâmide: as notas de topo são as primeiras que você sente e somem em minutos; as de coração aparecem depois; as de fundo são as que ficam na pele por horas.", null],
      ["O oud, também chamado de agarwood, nasce de uma resina que a árvore Aquilaria produz para se proteger. É uma das matérias-primas mais caras da perfumaria e a marca dos perfumes árabes.", /oud|agarwood/],
      ["A baunilha vem da vagem de uma orquídea! Ela deixa a fragrância cremosa, doce e aconchegante.", /baunilha/],
      ["Neroli e flor de laranjeira vêm da mesma flor, a da laranjeira-amarga. O que muda é o jeito de extrair: um fica mais fresco, o outro mais doce.", /neroli|flor de laranjeira/],
      ["O patchouli é uma folha da mesma família da hortelã e do manjericão. Na perfumaria ele traz um fundo terroso e amadeirado.", /patchouli/],
      ["A fava tonka tem cheiro de baunilha com amêndoa e um toque de caramelo. É ela que deixa vários perfumes com aquele fundo viciante.", /tonka/],
      ["Ambroxan é uma molécula que imita o âmbar cinzento, um ingrediente raríssimo do mar. Dá aquele rastro limpo e marcante.", /ambroxan/],
      ["Não esfregue os pulsos depois de borrifar! O atrito esquenta a pele e faz as notas de topo evaporarem mais rápido.", null],
      ["Depois de um tempo você deixa de sentir o próprio perfume. É o nariz se acostumando, mas quem está perto continua sentindo. Não precisa reaplicar toda hora!", null],
      ["Banheiro não é o melhor lugar para guardar perfume: calor, vapor e luz alteram a fragrância. Prefira um lugar fresco e escuro.", null],
      ["Pele hidratada segura melhor o cheiro. Por isso o body cream da mesma linha antes do splash faz a fragrância durar mais.", /cream|lotion|hidrat/],
      ["Perfume compartilhável é aquele que não tem gênero: fica bonito em qualquer pessoa. Quem decide é o seu nariz!", /compartilhavel/],
      ["Cada pele tem sua química: o mesmo perfume pode ficar mais doce em uma pessoa e mais fresco em outra. Por isso vale testar na sua.", null],
      ["As notas gourmand lembram comida: caramelo, pralinê, açúcar, cacau. São as queridinhas de quem ama um cheiro doce.", /praline|caramelo|acucar|cacau/]
    ];
    var curIdx = Math.floor(Math.random() * CURIOSIDADES.length);
    var VOLTAR = [["Falar com a vendedora", "vendedora"], ["Voltar ao início", "inicio"]];
    var fam = function (p) { return limpo(p.familia); };
    var fundo = function (p) { return limpo(((p.notas || {}).fundo || []).join(" ")); };
    var GOSTOS = {
      doce: ["Doce", function (p) { return /oriental|frutado|gourmand/.test(fam(p)) || /praline|baunilha/.test(fundo(p)); }],
      floral: ["Floral", function (p) { return /floral/.test(fam(p)); }],
      fresco: ["Fresco e cítrico", function (p) { return /citric|aromatic/.test(fam(p)); }],
      amadeirado: ["Amadeirado", function (p) { return /amadeirad|ambar/.test(fam(p)); }],
      ele: ["Para ele", function (p) { return /masculino|unissex|compartilhavel/.test(limpo(p.genero)); }],
      hidratante: ["Hidratante", function (p) { return /cream|lotion|hidratante/.test(limpo(p.tipo)); }],
      perfume: ["Perfume", function (p) { return /perfume/.test(limpo(p.tipo)); }]
    };


    /* ---------- consultora: recomenda pelo que a pessoa contou (simula uma IA com as fichas) ---------- */
    var tudoDe = function (p) {
      var n = p.notas || {};
      return limpo([p.nome, p.marca, p.tipo, p.familia, p.genero, p.frase, p.descricao, p.ocasiao, p.periodo, p.estacoes, p.fixacao, p.projecao]
        .concat(n.topo || [], n.coracao || [], n.fundo || [], p.acordes || [], p.pontos || [], p.ativos || []).join(" "));
    };
    var notasDe = function (p) { var n = p.notas || {}; return [].concat(n.topo || [], n.coracao || [], n.fundo || []); };
    var ESTILOS = {
      doce: { nome: "doce", re: /baunilha|caramelo|praline|acucar|mel\b|gourmand|tonka|cacau|amendoa|cereja|doce/ },
      floral: { nome: "floral", re: /floral|rosa|jasmim|flor de|peonia|lirio|iris|magnolia|tuberosa|gardenia|ylang|violeta|fresia/ },
      fresco: { nome: "fresco", re: /citric|bergamota|limao|mandarina|toranja|tangerina|menta|fresc|aromatic|maca verde|lavanda/ },
      amadeirado: { nome: "amadeirado", re: /amadeirad|madeira|cedro|sandalo|vetiver|patchouli|oud|agarwood|musgo|guaiac|cashmeran/ },
      frutado: { nome: "frutado", re: /frutad|pera|pessego|frutas|framboesa|amora|maca|manga|abacaxi|groselha|lichia/ }
    };
    // tag = etiqueta da coluna Ocasião; per = período (coluna Período); est = estação (coluna Estações)
    var OCASIOES = {
      dia: { nome: "o dia a dia", tag: /dia a dia|depois do banho/, per: /^(dia|mais dia|dia e noite)$/, re: /dia a dia|leve|suave|fresc|versatil|bem-estar|banho/, tipo: /splash/ },
      trabalho: { nome: "o trabalho", tag: /trabalho/, per: /^(dia|mais dia|dia e noite)$/, re: /trabalho|elegante|discret|fresc|versatil/, evita: /caramelo|mel\b|oud|mirra/ },
      academia: { nome: "a academia", tag: /academia/, per: /^(dia|mais dia)$/, est: /verao/, re: /fresc|citric|menta|limao|bergamota|refrescante|leve/, tipo: /splash|roll/, evita: /baunilha|caramelo|oud|ambar|praline|mel\b/ },
      noite: { nome: "a noite e encontros", tag: /encontro/, per: /noite/, re: /noite|encontro|sensual|sedu|intens|marcante|envolvente|baunilha|ambar|oud/, forte: true },
      festa: { nome: "festas e eventos", tag: /festa|evento/, per: /noite/, re: /festa|ousad|marcante|intens|doce|caramelo|cereja|vibrante/, forte: true },
      calor: { nome: "dias de calor e praia", tag: /praia/, est: /verao/, re: /calor|quente|verao|praia|fresc|citric|menta|limao|bergamota|refrescante/, evita: /oud|baunilha|ambar cinzento|mirra|caramelo/ },
      frio: { nome: "dias frios", est: /inverno/, re: /frio|ameno|ambar|baunilha|especiad|canela|oud|tonka|quente e/ },
      presente: { nome: "um presente especial", tag: /presente/, re: /kit|sofistic|elegante|perfume|colonia/ }
    };
    var GENEROS = { ela: /feminino|compartilhavel|unissex/, ele: /masculino|compartilhavel|unissex/ };
    var NIVEL = { media: 2, alta: 3, intensa: 4 };
    var forca = function (p) { return Math.max(NIVEL[limpo(p.fixacao)] || 0, /perfume|colonia|parfum/.test(limpo(p.tipo)) ? 3 : /splash/.test(limpo(p.tipo)) ? 1 : 0); };

    function recomendar(pedido) {        // pedido: { quem, ocasiao, estilos[], notas[], forte, suave, tipo }
      var ok = PRODUTOS.filter(function (p) {
        if (p.vendido || p.disponivel === false) return false;
        var tp = limpo(p.tipo);
        if (pedido.tipo === "hidratante") return /cream|lotion|hidrat/.test(tp);
        if (/roll|cream|lotion|hidrat|kit/.test(tp) && pedido.ocasiao !== "presente") return false;
        if (pedido.tipo === "perfume" && !/perfume|colonia|parfum/.test(tp)) return false;
        if (pedido.quem && !GENEROS[pedido.quem].test(limpo(p.genero))) return false;
        return true;
      });
      var lista = ok.map(function (p) {
        var t = tudoDe(p), pts = 0, motivo = [];
        var notas = notasDe(p);
        (pedido.notas || []).forEach(function (n) {
          var achou = notas.filter(function (x) { var k = limpo(x); return k === n || k.indexOf(n + " ") === 0 || (n.length >= 6 && k.indexOf(n) >= 0); });
          if (achou.length) { pts += 4; motivo.push("tem " + minus(achou[0])); }
        });
        (pedido.estilos || []).forEach(function (k) {
          var e = ESTILOS[k]; if (!e) return;
          var hits = notas.filter(function (x) { return e.re.test(limpo(x)); });
          if (e.re.test(limpo(p.familia))) pts += 2;
          if (hits.length) { pts += Math.min(3, hits.length); motivo.push(e.nome + ": " + juntar(hits.slice(0, 3).map(minus))); }
        });
        var o = OCASIOES[pedido.ocasiao];
        if (o) {
          var oc = limpo(p.ocasiao), per = limpo(p.periodo), est = limpo(p.estacoes);
          var porOc = !!(o.tag && oc && o.tag.test(oc));
          var porPer = !!(o.per && per && o.per.test(per));
          var porEst = !!(o.est && est && (o.est.test(est) || /^tod/.test(est)));
          if (o.re.test(t)) { pts += 1; if (!porOc && !porPer && !porEst) motivo.push("combina com " + o.nome); }
          if (porOc) { pts += 4; motivo.push("indicado para " + o.nome); }
          if (porPer) { pts += 1.5; if (!porOc) motivo.push("vai bem " + (/noite/.test(per) && !/dia/.test(per) ? "à noite" : per === "dia e noite" ? "de dia e à noite" : "de dia")); }
          if (porEst) { pts += 2; if (!porOc) motivo.push(/^tod/.test(est) ? "funciona em todas as estações" : "brilha no " + (/verao/.test(o.est.source) ? "verão" : "inverno")); }
          if (o.est && est && !porEst) pts -= 2;
          if (o.tipo && o.tipo.test(limpo(p.tipo))) pts += 1;
          if (o.forte && forca(p) >= 3) { pts += 1.5; }
          if (o.evita && o.evita.test(t)) pts -= 2;
        }
        if (pedido.forte) { pts += forca(p) - 1; if (p.fixacao) motivo.push("fixação " + minus(p.fixacao)); }
        if (pedido.suave) { if (/splash/.test(limpo(p.tipo))) pts += 2; if (/suave|leve/.test(t)) pts += 1; }
        if (pedido.quem === "ele" && /masculino/.test(limpo(p.genero))) pts += 1;
        if (!p.emBreve) pts += 1.5;
        if (!motivo.length && p.familia) motivo.push(minus(p.familia));
        if (o && forca(p) >= 3 && o.forte && p.fixacao && motivo.join(" ").indexOf("fixação") < 0) motivo.push("fixação " + minus(p.fixacao));
        return { p: p, pts: pts, motivo: motivo };
      }).sort(function (a, b) { return b.pts - a.pts; });
      return lista;
    }

    function mostrarReceita(pedido, m) {
      var r = recomendar(pedido), top = r.slice(0, 3);
      if (!top.length) {
        return dizer(Object.assign({
          texto: "Com esse perfil eu não tenho nada no catálogo agora. Fale com a vendedora que ela procura para você!",
          extra: botaoWhats("Pedir no WhatsApp", "Olá! Procuro um perfume assim: " + descreve(pedido) + "."), opcoes: VOLTAR
        }, m));
      }
      var p1 = top[0].p, abre = sorteia([
        "Analisei as fichas e a minha escolha é ", "Pelo que você me contou, eu indicaria ", "Prontinho! Com o meu olhar de perfumista, o mais indicado é "
      ]);
      var txt = abre + p1.nome + (p1.emBreve ? " (está chegando)" : "") + ". " + porque(top[0]) +
        (top.length > 1 ? " Também separei " + (top.length === 2 ? "outra opção" : "mais duas opções") + " para você comparar." : "");
      dizer(Object.assign({
        anim: "animada", reacao: "Achei!", pensando: sorteia(["Consultando as fichas…", "Comparando as notas…", "Analisando os perfumes…"]), demora: 1300,
        texto: txt,
        extra: cartoes(top.map(function (x) { return x.p; }), top.map(function (x) { return x.motivo.slice(0, 2).join(" · "); })) +
          botaoWhats("Quero o " + p1.nome, "Olá! A " + NOME + " me indicou o " + p1.nome + " (" + (p1.marca || "") + "). Ainda tem?"),
        opcoes: [["Escolher de novo", "escolher"], ["Falar com a vendedora", "vendedora"], ["Voltar ao início", "inicio"]]
      }, m));
    }
    function porque(x) {
      var p = x.p, partes = [];
      if (x.motivo.length) partes.push("Por quê? " + juntar(x.motivo.slice(0, 3)).replace(/^./, function (c) { return c.toUpperCase(); }) + ".");
      if (p.frase) partes.push("\u201c" + p.frase + "\u201d");
      return partes.join(" ");
    }
    function descreve(pedido) {
      var d = [];
      if (pedido.quem) d.push(pedido.quem === "ele" ? "masculino" : "feminino");
      if (pedido.estilos && pedido.estilos.length) d.push(pedido.estilos.join(", "));
      if (pedido.ocasiao && OCASIOES[pedido.ocasiao]) d.push("para " + OCASIOES[pedido.ocasiao].nome);
      if (pedido.notas && pedido.notas.length) d.push("com " + pedido.notas.join(", "));
      return d.join(", ") || "do meu gosto";
    }
    /* entende o pedido escrito */
    var TODAS_NOTAS = function () {
      var set = {};
      PRODUTOS.forEach(function (p) { notasDe(p).forEach(function (n) { var k = limpo(n); if (k.length >= 3) set[k] = 1; }); });
      return Object.keys(set);
    };
    function entender(t) {
      var pedido = { estilos: [], notas: [] }, sinais = 0;
      if (/\b(ele|homem|masculin|marido|namorado|pai|filho|irmao|menino)\b/.test(t)) { pedido.quem = "ele"; sinais++; }
      else if (/\b(ela|mulher|feminin|esposa|namorada|mae|filha|irma|menina|para mim)\b/.test(t)) { pedido.quem = "ela"; sinais++; }
      var OC = [["academia", /academia|treino|treinar|malhar|esporte|corrida|crossfit/], ["noite", /noite|encontro|jantar|date|romantic/], ["festa", /festa|balada|casamento|aniversario|evento|formatura/],
        ["calor", /calor|praia|verao|piscina|quente/], ["frio", /frio|inverno/], ["trabalho", /trabalho|escritorio|reuniao|entrevista/],
        ["dia", /dia a dia|faculdade|escola|diario|todo dia|rotina|de dia/], ["presente", /presente|presentear|lembranc|natal|amigo secreto/]];
      for (var i = 0; i < OC.length; i++) if (OC[i][1].test(t)) { pedido.ocasiao = OC[i][0]; sinais++; break; }
      var ES = [["doce", /doce|adocicad|gourmand|baunilha|caramelo/], ["floral", /floral|flor|florzinha/], ["fresco", /fresc|citric|leve|limpo|refrescante/],
        ["amadeirado", /amadeirad|madeira/], ["frutado", /frutad|fruta/]];
      ES.forEach(function (e) { if (e[1].test(t)) { pedido.estilos.push(e[0]); sinais++; } });
      TODAS_NOTAS().forEach(function (n) { if (n.length >= 4 && t.indexOf(n) >= 0) { pedido.notas.push(n); sinais++; } });
      if (/forte|marcante|fixa|dur(e|a) (muito|bastante)|rastro|projet|intens/.test(t)) { pedido.forte = true; sinais++; }
      if (/suave|levinho|discret|fraco|nao enjoa/.test(t)) { pedido.suave = true; sinais++; }
      if (/hidrat|creme|cream|lotion/.test(t)) { pedido.tipo = "hidratante"; sinais++; }
      else if (/\bperfume\b/.test(t) && sinais) pedido.tipo = "perfume";
      pedido.sinais = sinais;
      return pedido;
    }
    function fichaFalada(p) {
      var n = p.notas || {}, linhas = [];
      linhas.push(p.nome + " é " + (p.tipo ? minus(p.tipo) : "uma fragrância") + (p.marca ? " da " + p.marca : "") + (p.familia ? ", da família " + minus(p.familia) : "") + (p.genero ? " (" + minus(p.genero) + ")" : "") + ".");
      if (p.descricao) linhas.push(p.descricao);
      if (n.topo && n.topo.length) linhas.push("Saída de " + juntar(n.topo.slice(0, 3).map(minus)) + (n.fundo && n.fundo.length ? ", com fundo de " + juntar(n.fundo.slice(0, 3).map(minus)) : "") + ".");
      var ocs = String(p.ocasiao || "").split(/\s*;\s*/).filter(Boolean).map(minus);
      if (ocs.length) linhas.push("Eu indico para: " + juntar(ocs) + ".");
      if (p.periodo) linhas.push({ "dia": "É um perfume de dia.", "mais dia": "Vai melhor de dia.", "dia e noite": "Vai bem de dia e à noite.", "mais noite": "Brilha mais à noite.", "noite": "É um perfume de noite." }[limpo(p.periodo)] || "");
      if (p.estacoes) { var es = limpo(p.estacoes); linhas.push(/^tod/.test(es) ? "Funciona em todas as estações." : "Melhores estações: " + juntar(String(p.estacoes).split(/\s*;\s*/).filter(Boolean).map(minus)) + "."); }
      if (p.fixacao) linhas.push("Fixação " + minus(p.fixacao) + (p.projecao ? " e projeção " + minus(p.projecao) : "") + ".");
      return linhas.filter(Boolean).join(" ");
    }
    /* "Inspirado em…" de cada Lab 8: o mesmo texto da segunda foto da ficha (LOJA.fotos2) */
    var inspiracao = function (p) { return ((LOJA.fotos2 || {})[p.id] || {}).alt || p.familia; };
    var daMarca = function (re) { return ordenar(PRODUTOS.filter(function (p) { return re.test(limpo(p.marca)) && !p.vendido && p.disponivel !== false; })); };
    var consulta = {};
    var ACOES = {
      inicio: function (m) {
        dizer(Object.assign({
          pensar: false, anim: "obrigada",
          texto: "Oi! Eu sou a " + NOME + ", a perfumista do Cantinho ✨ Me conta do que você gosta que eu acho o perfume com a sua cara.",
          opcoes: INICIO
        }, m));
      },
      disponiveis: function (m) {
        var d = disponiveis();
        dizer(Object.assign(d.length ? {
          texto: "Hoje temos " + (d.length === 1 ? "1 produto disponível" : d.length + " produtos disponíveis") + ". Toque em um para ver as notas:",
          extra: cartoes(d), opcoes: VOLTAR
        } : {
          texto: "No momento está tudo esgotado. Fale com a vendedora para saber da próxima remessa.",
          extra: botaoWhats("Chamar no WhatsApp", "Olá! Vi o catálogo e quero saber quando chegam novos produtos."), opcoes: VOLTAR
        }, m));
      },
      precos: function (m) {
        var d = disponiveis();
        dizer(Object.assign({
          texto: "Os valores de hoje:",
          extra: '<ul class="deba-lista">' + d.map(function (p) {
            return '<li><span>' + esc(p.nome) + (p.tipo && p.tipo !== "Body Splash" ? " (" + esc(p.tipo) + ")" : "") + '</span><strong>' + esc(preco(p)) + '</strong></li>';
          }).join("") + '</ul><p>Quer negociar? Fale direto com a vendedora.</p>' + botaoWhats("Negociar no WhatsApp", "Olá! Vi os preços no catálogo e quero negociar."),
          opcoes: VOLTAR
        }, m));
      },
      escolher: function (m) {
        consulta = {};
        dizer(Object.assign({
          pensar: false, anim: "animada",
          texto: "Vamos lá! São só três perguntinhas e eu encontro o aroma ideal. Primeiro: é para quem?",
          opcoes: [["Para mim (feminino)", "c:quem:ela"], ["Para ele", "c:quem:ele"], ["Tanto faz", "c:quem:"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      consulta2: function (m) {
        dizer(Object.assign({
          pensar: false,
          texto: "Anotado! E para qual ocasião?",
          opcoes: [["Dia a dia", "c:oc:dia"], ["Trabalho", "c:oc:trabalho"], ["Academia", "c:oc:academia"], ["Noite e encontros", "c:oc:noite"], ["Festas e eventos", "c:oc:festa"], ["Calor e praia", "c:oc:calor"], ["Dias frios", "c:oc:frio"], ["Presente", "c:oc:presente"]]
        }, m));
      },
      consulta3: function (m) {
        dizer(Object.assign({
          pensar: false,
          texto: "Última pergunta: que tipo de cheiro te conquista?",
          opcoes: [["Doce", "c:est:doce"], ["Floral", "c:est:floral"], ["Fresco e cítrico", "c:est:fresco"], ["Amadeirado", "c:est:amadeirado"], ["Frutado", "c:est:frutado"], ["Me surpreenda", "c:est:"]]
        }, m));
      },
      bodysplash: function (m) {
        dizer(Object.assign({
          texto: "Body splash é uma fragrância leve para o corpo todo. Tem menos concentração que um perfume, por isso é mais suave, ótima para o dia a dia, e pode ser reaplicada ao longo do dia.",
          anim: "borrifar",
          opcoes: [["Como fazer durar mais?", "dicas"], ["Perfume, colônia ou splash?", "concentracao"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      dicas: function (m) {
        dizer(Object.assign({
          tipo: "dica",
          texto: "Três cuidados para a fragrância durar mais:",
          extra: '<ul class="deba-dicas"><li>Aplique logo após o banho, com a pele hidratada.</li><li>Borrife no pescoço, nos pulsos e atrás dos joelhos.</li><li>Use o hidratante da mesma linha antes do body splash.</li><li>Borrife também nas roupas e no cabelo: o tecido segura o cheiro por mais tempo.</li><li>Não esfregue os pulsos depois de borrifar.</li></ul>',
          opcoes: [["Ver hidratante", "gosto:hidratante"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      pagamento: function (m) {
        var linhas = [];
        if (LOJA.pagamento) linhas.push("Pagamento: " + LOJA.pagamento + ".");
        if (LOJA.entrega) linhas.push("Entrega: " + LOJA.entrega + ".");
        dizer(Object.assign({
          texto: linhas.length ? linhas.join("\n") : "Pagamento e entrega são combinados direto com a vendedora, do jeito que ficar melhor para você.",
          extra: botaoWhats("Combinar no WhatsApp", "Olá! Vi o catálogo e quero combinar pagamento e entrega."), opcoes: VOLTAR
        }, m));
      },
      novidades: function (m) {
        var n = ordenar(PRODUTOS.filter(function (p) { return p.emBreve; }));
        var marcas = n.map(function (p) { return p.marca; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
        dizer(Object.assign(n.length ? {
          anim: "animada",
          texto: "Tem muita coisa chegando! São " + n.length + " novidades" + (marcas.length ? " de " + marcas.join(", ").replace(/, ([^,]*)$/, " e $1") : "") + ". Quer garantir a sua? Peça para a vendedora reservar.",
          extra: cartoes(n.slice(0, 6)) + botaoWhats("Quero reservar", "Olá! Vi as novidades do catálogo e quero reservar um produto."),
          opcoes: [["Sobre a Lab 8", "lab8"], ["Curiosidades", "curiosidade"], ["Voltar ao início", "inicio"]]
        } : {
          texto: "Por enquanto não tem novidade anunciada, mas sempre chega coisa nova. Fale com a vendedora!",
          extra: botaoWhats("Chamar no WhatsApp", "Olá! Quando chegam novidades?"), opcoes: VOLTAR
        }, m));
      },
      curiosidade: function (m) {
        var c = CURIOSIDADES[curIdx % CURIOSIDADES.length]; curIdx++;
        var prods = c[1] ? comNota(c[1]) : [];
        dizer(Object.assign({
          tipo: "dica", anim: "borrifar", pensar: false,
          texto: c[0],
          extra: prods.length ? '<p>No catálogo tem:</p>' + cartoes(prods) : "",
          opcoes: [["Outra curiosidade", "curiosidade"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      concentracao: function (m) {
        dizer(Object.assign({
          texto: "A diferença está na quantidade de essência. Body splash é o mais leve, para borrifar no corpo todo e reaplicar. Desodorante colônia é mais concentrado e dura mais. Deo parfum, como os da Lab 8, tem ainda mais essência e alta fixação: poucas borrifadas bastam.",
          opcoes: [["Ver perfumes", "gosto:perfume"], ["O que é body splash?", "bodysplash"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      piramide: function (m) {
        dizer(Object.assign({
          tipo: "dica",
          texto: "Toda fragrância evolui na pele em três etapas:",
          extra: '<ul class="deba-dicas"><li><b>Topo:</b> a primeira impressão, geralmente cítrica ou frutada. Dura poucos minutos.</li><li><b>Coração:</b> aparece depois e é a personalidade do perfume, muitas vezes floral.</li><li><b>Fundo:</b> madeiras, baunilha, âmbar e musk. É o que fica na pele por horas.</li></ul><p>Em cada produto do catálogo você vê as três!</p>',
          opcoes: [["Famílias olfativas", "familias"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      familias: function (m) {
        dizer(Object.assign({
          texto: "As famílias olfativas agrupam perfumes parecidos:",
          extra: '<ul class="deba-dicas"><li><b>Floral:</b> rosa, jasmim, flor de laranjeira. Romântico.</li><li><b>Frutado:</b> pera, frutas vermelhas, maçã. Alegre.</li><li><b>Oriental ou âmbar:</b> baunilha, âmbar, especiarias. Quente e envolvente.</li><li><b>Amadeirado:</b> cedro, sândalo, vetiver. Elegante.</li><li><b>Cítrico e aromático:</b> bergamota, limão, lavanda. Fresco.</li><li><b>Fougère e chipre:</b> clássicos, com lavanda, musgo e patchouli.</li></ul>',
          opcoes: [["Voltar ao início", "inicio"]]
        }, m));
      },
      marcas: function (m) {
        dizer(Object.assign({
          texto: "Aqui no " + LOJA.nome + " você encontra:",
          extra: '<ul class="deba-dicas"><li><b>Wepink:</b> marca brasileira de body splashes, colônias e cremes perfumados, famosa pelos frascos rosa.</li><li><b>Lab 8:</b> perfumaria brasileira com deo parfums de alta fixação, nas linhas Essencial, Niche e Árabe.</li><li><b>Aura Beauty:</b> a marca de beleza da Jade Picon, com body splashes, lotions e perfumes inspirados em deusas.</li></ul><p>Somos revenda independente: os produtos são originais, das próprias marcas.</p>',
          opcoes: [["Sobre a Lab 8", "lab8"], ["Sobre a Wepink", "wepink"], ["Sobre a Aura Beauty", "aura"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      lab8: function (m) {
        var l = daMarca(/^lab ?8/);
        dizer(Object.assign({
          anim: "borrifar",
          texto: "A Lab 8 é uma perfumaria brasileira de deo parfums de 100 ml, com alta concentração de essência. Cada criação é original e parte de uma referência olfativa: um perfume famoso que serve de inspiração para o cheiro.",
          extra: '<ul class="deba-dicas"><li><b>Essencial:</b> a linha clássica, para todo dia e toda ocasião.</li><li><b>Niche:</b> perfumaria de nicho, mais marcante e diferente.</li><li><b>Árabe:</b> densos e quentes, com oud, baunilha e especiarias.</li></ul>' +
            (l.length ? "<p>No catálogo, com a inspiração de cada um:</p>" + cartoes(l, l.map(inspiracao)) +
              '<p class="deba-aviso">As outras marcas são citadas só como referência olfativa. Não há vínculo, equivalência ou associação com elas.</p>' : ""),
          opcoes: [["🔮 Descobrir meu perfume ideal", "quiz"], ["Sobre a Wepink", "wepink"], ["Sobre a Aura Beauty", "aura"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      wepink: function (m) {
        var l = daMarca(/^wepink/).slice(0, 6);
        dizer(Object.assign({
          anim: "borrifar",
          texto: "A Wepink é a marca brasileira da Virginia Fonseca, famosa pelos body splashes e pelas linhas que combinam entre si.",
          extra: '<ul class="deba-dicas"><li><b>Body splash:</b> leve, para o corpo todo e para reaplicar durante o dia.</li><li><b>Perfume (colônia):</b> a mesma fragrância, mais concentrada.</li><li><b>Body cream:</b> hidrata e ajuda o perfume a durar mais.</li></ul>' +
            (l.length ? "<p>Alguns do catálogo:</p>" + cartoes(l) : "") + '<p class="deba-aviso">Somos revenda independente: os produtos são originais, da própria marca.</p>',
          opcoes: [["🔮 Descobrir meu perfume ideal", "quiz"], ["Sobre a Lab 8", "lab8"], ["Sobre a Aura Beauty", "aura"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      aura: function (m) {
        var l = daMarca(/^aura/), esgotada = !l.length;
        if (esgotada) l = ordenar(PRODUTOS.filter(function (p) { return /^aura/.test(limpo(p.marca)); }));
        var chegando = l.some(function (p) { return p.emBreve; });   // "chegando" e "reservar" seguem a planilha
        dizer(Object.assign({
          anim: "borrifar",
          texto: "A Aura Beauty é a marca de beleza da Jade Picon. Cada body splash é inspirado em uma deusa, e as fragrâncias foram feitas para combinar entre si.",
          extra: '<ul class="deba-dicas"><li><b>Afrodite Garden:</b> abacaxi, flor de laranjeira e um fundo cremoso de baunilha.</li><li><b>Aurora Shine:</b> flores brancas, pera e maçã, com madeiras e baunilha.</li><li><b>Radiant Hera:</b> framboesa, amêndoa e pêssego, com caramelo.</li><li><b>Athena Glow:</b> mandarina, jasmim, leite e caramelo.</li><li><b>Diana Glam:</b> água de coco, banana, gardênia e baunilha.</li></ul>' +
            (l.length ? "<p>" + (esgotada ? "Já passou por aqui:" : l.every(function (p) { return p.emBreve; }) ? ((LOJA.novidadeTrilogias || {}).chegada || "Em breve") + ":" : "No catálogo:") + "</p>" + cartoes(l) : "") +
            (chegando || esgotada ? botaoWhats("Quero reservar", "Olá! Vi o catálogo e quero reservar um produto da Aura Beauty.") : "") +
            '<p class="deba-aviso">Somos revenda independente: os produtos são originais, da própria marca.</p>',
          opcoes: [["🔮 Descobrir meu perfume ideal", "quiz"], ["Sobre a Lab 8", "lab8"], ["Sobre a Wepink", "wepink"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      vendedora: function (m) {
        dizer(Object.assign({
          pensar: false,
          texto: "É só tocar no botão abaixo para conversar e negociar direto com a vendedora pelo WhatsApp.",
          extra: botaoWhats("Abrir WhatsApp da vendedora", "Olá! Vi o catálogo e quero falar sobre os produtos."),
          opcoes: [["Voltar ao início", "inicio"]]
        }, m));
      }
    };

    function gosto(chave, m) {
      var g = GOSTOS[chave], achados = ordenar(PRODUTOS.filter(g[1]));
      if (!achados.length) {
        return dizer(Object.assign({
          texto: "Ainda não tenho nada nessa linha no catálogo. Fale com a vendedora, ela pode conseguir para você.",
          extra: botaoWhats("Pedir no WhatsApp", 'Olá! Procuro uma opção "' + g[0] + '". Tem alguma?'), opcoes: VOLTAR
        }, m));
      }
      dizer(Object.assign({
        texto: chave === "perfume" ? "Os perfumes do catálogo:" : chave === "hidratante" ? "Para hidratar e perfumar:" : "Minha seleção de perfumista para quem gosta de " + g[0].toLowerCase() + ":",
        extra: cartoes(achados),
        opcoes: [["Outro tipo de cheiro", "escolher"], ["Falar com a vendedora", "vendedora"], ["Voltar ao início", "inicio"]]
      }, m));
    }

    function executar(acao, m) {
      if (acao === "quiz") { if (window.Quiz) Quiz.abrir(); else location.href = "cartao.html#quiz"; return; }   // quiz em janela própria, sem sair do catálogo
      if (acao.indexOf("c:") === 0) {
        var pp = acao.split(":");
        if (pp[1] === "quem") { consulta = { quem: pp[2] || "" }; return ACOES.consulta2(m); }
        if (pp[1] === "oc") { consulta.ocasiao = pp[2]; return ACOES.consulta3(m); }
        if (pp[1] === "est") {
          consulta.estilos = pp[2] ? [pp[2]] : [];
          if (consulta.ocasiao === "noite" || consulta.ocasiao === "festa") consulta.forte = true;
          return mostrarReceita(consulta, m);
        }
      }
      if (acao.indexOf("gosto:") === 0) return gosto(acao.slice(6), m);
      (ACOES[acao] || ACOES.inicio)(m);
    }

    var PALAVRAS = [
      [/\b(oi|ola|bom dia|boa tarde|boa noite)\b/, "inicio"],
      [/preco|valor|quanto|custa/, "precos"],
      [/lab ?8/, "lab8"],
      [/wepink|we pink|virginia/, "wepink"],
      [/\baura\b|jade picon|deusa/, "aura"],
      [/dispon|estoque|tem o que|quais/, "disponiveis"],
      [/entrega|frete|pagamento|pagar|pix|cartao|parcel/, "pagamento"],
      [/durar|fixa|duracao/, "dicas"],
      [/body splash|o que e/, "bodysplash"],
      [/hidrat|creme|cream/, "gosto:hidratante"],
      [/doce|adocicad/, "gosto:doce"],
      [/flor/, "gosto:floral"],
      [/fresc|citric|leve/, "gosto:fresco"],
      [/amadeirad|madeira/, "gosto:amadeirado"],
      [/mascul|homem|marido|namorado|para ele/, "gosto:ele"],
      [/escolh|indica|sugest|presente/, "escolher"],
      [/novidad|chegando|em breve|lancament|reserv/, "novidades"],
      [/curios|sabia/, "curiosidade"],
      [/marca|original/, "marcas"],
      [/coloni|parfum|concentra|diferenca/, "concentracao"],
      [/piramide|notas de topo|topo e coracao/, "piramide"],
      [/familia/, "familias"],
      [/perfume/, "gosto:perfume"],
      [/comprar|quero|pedir|whats|vendedor|negoci|desconto/, "vendedora"]
    ];
    function responder(pergunta) {
      var t = limpo(pergunta), v = { voce: pergunta };
      var porNome = PRODUTOS.filter(function (p) { return t.indexOf(limpo(p.nome)) >= 0; });
      if (porNome.length) {
        porNome.sort(function (a, b) { return limpo(b.nome).length - limpo(a.nome).length; });
        var p = porNome[0];
        return dizer({
          voce: pergunta, reacao: "Boa escolha!", anim: "animada", pensando: "Abrindo a ficha…",
          texto: fichaFalada(p) + (p.emBreve ? " Ele está chegando: dá para reservar com a vendedora." : p.vendido || p.disponivel === false ? " Esse está esgotado no momento, mas a vendedora pode encomendar." : ""),
          extra: cartoes([p]) + botaoWhats("Quero o " + p.nome, "Olá! Tenho interesse em: " + [p.tipo, p.nome].filter(Boolean).join(" ") + " (" + p.marca + ")."),
          opcoes: VOLTAR
        });
      }
      var FAQ = /preco|valor|quanto|custa|entrega|frete|pagamento|pagar|pix|cartao|parcel|o que e|diferenca|piramide|familia|curios|novidad|chegando|em breve|marca|lab ?8|wepink|we pink|virginia|\baura\b|jade picon|deusa|original|vendedor|whats/;
      var pedido = entender(t);
      if (!FAQ.test(t) && !/como (fazer|usar|aplicar|fixar)/.test(t) && pedido.sinais >= 1) {
        pedido.voce = pergunta;
        return mostrarReceita(pedido, v);
      }
      for (var i = 0; i < PALAVRAS.length; i++) if (PALAVRAS[i][0].test(t)) return executar(PALAVRAS[i][1], v);
      if (pedido.sinais) return mostrarReceita(pedido, v);
      var termos = t.split(/[^a-z0-9]+/).filter(function (x) { return x.length >= 4; });
      var porNota = PRODUTOS.filter(function (p) { var tx = textoDe(p); return termos.some(function (x) { return tx.indexOf(x) >= 0; }); });
      if (porNota.length) return dizer({ voce: pergunta, texto: "Encontrei isso no catálogo:", extra: cartoes(ordenar(porNota)), opcoes: VOLTAR });
      dizer({
        voce: pergunta, demora: 1100,
        texto: "Essa eu não sei responder, mas a vendedora sabe. Toque abaixo que a sua pergunta já vai escrita no WhatsApp.",
        extra: botaoWhats("Perguntar à vendedora", "Olá! Vi o catálogo e tenho uma dúvida: " + pergunta), opcoes: VOLTAR
      });
    }

    /* ---------- abrir, fechar e convite ---------- */
    function visto() { try { sessionStorage.setItem("deb-visto", "1"); } catch (e) {} }
    function abrir() {
      if (mini) return;
      visto();
      if (estado === "aberta") return;
      if (!iniciou || estado === "convite") { iniciou = true; ACOES.inicio(); }
      else { balao.hidden = false; raiz.classList.add("aberta", "ativa"); estado = "aberta"; elDeb.setAttribute("aria-expanded", "true"); }
      elDeb.setAttribute("aria-label", "Fechar a assistente virtual " + NOME);
    }
    function fechar() {
      vez++; digitando = null;
      if (estado === "convite") iniciou = false;
      balao.hidden = true; raiz.classList.remove("aberta", "ativa"); estado = "fechada";
      elDeb.setAttribute("aria-expanded", "false");
      elDeb.setAttribute("aria-label", "Abrir a assistente virtual " + NOME);
      deb.estado("parada");
    }
    function convidar() {
      if (estado !== "fechada" || mini) return;
      visto();
      var id = ++vez;
      estado = "convite";
      balao.hidden = false; tipoBalao("convite"); raiz.classList.add("ativa");
      elVoce.hidden = true; elDica.hidden = true; elPontos.hidden = true; form.hidden = true;
      elExtra.innerHTML = ""; elOpcoes.innerHTML = "";
      deb.estado("obrigada");   // cumprimento: a reverência
      escreve("Oi! Eu sou a " + NOME + " 💕 Seja bem-vinda(o) ao Cantinho da " + NOME + "! Posso ajudar?", id);
    }

    /* ---------- minimizar: ela dá tchau, desce reto para baixo da tela e fica só o botãozinho com o rosto ---------- */
    var mini = false;                     // true desde o toque em minimizar até ela voltar por inteiro
    function lembrarMini(sim) { try { sim ? sessionStorage.setItem("deb-mini", "1") : sessionStorage.removeItem("deb-mini"); } catch (e) {} }
    function animar(el, quadros, ms, atraso) {      // resolve no fim; sem animação se o aparelho pede menos movimento
      if (calmo || !el.animate) return Promise.resolve();
      return new Promise(function (ok) {
        var a = el.animate(quadros, { duration: ms, delay: atraso || 0, fill: "both" });
        a.onfinish = function () { ok(); setTimeout(function () { a.cancel(); }, 0); };
      });
    }
    function guardada() {                 // estado final de quem está minimizada
      raiz.classList.remove("saindo"); raiz.classList.add("mini");
      elVolta.hidden = false; deb.pausar(true);
    }
    function minimizar() {
      if (mini) return;
      visto(); fechar(); mini = true; lembrarMini(true);
      var comFoco = document.activeElement === elMin;
      elMin.hidden = true; raiz.classList.add("saindo");
      if (!calmo) deb.estado("ola");
      animar(deb.elemento, [
        { transform: "none", easing: "ease-in-out" },
        { transform: "translateY(75%)" }
      ], 700, 850).then(function () {
        guardada();
        if (comFoco) elVolta.focus({ preventScroll: true });
        animar(elVolta, [{ transform: "translateY(80px) scale(.5)", easing: "cubic-bezier(.3, 1.4, .5, 1)" }, { transform: "none" }], 350);
      });
    }
    function voltar() {
      if (!raiz.classList.contains("mini") || elVolta.hidden) return;
      var comFoco = document.activeElement === elVolta;
      lembrarMini(false);
      elVolta.hidden = true; raiz.classList.remove("mini"); raiz.classList.add("saindo");
      deb.pausar(false); deb.estado("ola");
      animar(deb.elemento, [
        { transform: "translateY(75%)", easing: "ease-out" },
        { transform: "none" }
      ], 600).then(function () {
        raiz.classList.remove("saindo"); mini = false; elMin.hidden = false;
        if (comFoco) elDeb.focus({ preventScroll: true });
      });
    }
    elMin.addEventListener("click", minimizar);
    elVolta.addEventListener("click", voltar);

    elDeb.addEventListener("click", function () { estado === "aberta" ? fechar() : abrir(); });
    elDeb.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); estado === "aberta" ? fechar() : abrir(); }
    });
    q(".deba-x").addEventListener("click", function (e) { e.stopPropagation(); visto(); fechar(); });
    balao.addEventListener("click", function (e) {
      if (estado === "convite") return abrir();
      if (digitando && !e.target.closest("button, a, input")) digitando();   // toque no balão: mostra o texto todo
    });
    elOpcoes.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-acao]");
      if (b) executar(b.dataset.acao);
    });
    elExtra.addEventListener("click", function (e) {
      if (e.target.closest(".deba-prod")) return fechar();                    // a ficha do produto abre por cima
      if (e.target.closest(".deba-whats")) { reagir("Obrigada!"); deb.estado("obrigada"); }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = campo.value.trim();
      if (!t) return;
      campo.value = ""; campo.blur();
      responder(t);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && estado !== "fechada") fechar(); });

    var jaViu = false;
    try { jaViu = sessionStorage.getItem("deb-visto") === "1"; } catch (e) {}
    // quem chega pelo cartão de visita (ou pelo quiz) já foi recebido pela Béca lá: aqui ela só cumprimenta, sem abrir o balão
    if (/\/cartao\.html/.test(document.referrer || "")) { jaViu = true; visto(); }
    // ao entrar no site, só um balãozinho de boas-vindas (uma vez por visita); a janela completa abre quando a pessoa toca na Béca ou no balãozinho
    var eraMini = false;
    try { eraMini = sessionStorage.getItem("deb-mini") === "1"; } catch (e) {}
    if (eraMini) { mini = true; elMin.hidden = true; guardada(); }      // continua minimizada na mesma visita
    else if (!jaViu && opc.convite !== false) setTimeout(convidar, opc.esperaConvite || 1500);
    else setTimeout(function () { if (estado === "fechada" && !mini) deb.estado("obrigada"); }, 1500);   // ao abrir o site, cumprimenta com a reverência

    return { deb: deb, abrir: abrir, fechar: fechar, minimizar: minimizar, voltar: voltar, convidar: convidar, dizer: dizer, reagir: reagir, executar: executar, responder: responder, cartoes: cartoes, botaoWhats: botaoWhats };
  }

  window.DebAssistente = { iniciar: iniciar };
})();
