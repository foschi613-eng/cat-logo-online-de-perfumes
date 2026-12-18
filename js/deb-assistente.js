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
        '<span class="deba-nome">' + NOME + '</span>' +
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
          '<input type="text" maxlength="200" placeholder="Escreva sua dúvida…" aria-label="Escreva sua dúvida" autocomplete="off">' +
          '<button type="submit" aria-label="Enviar">➜</button>' +
        '</form>' +
        '<span class="deba-rabo" aria-hidden="true"><i></i><i></i></span>' +
      '</section>' +
      '<div class="deba-reacao" aria-hidden="true" hidden><span></span></div>' +
      '<div class="deba-deb" role="button" tabindex="0" aria-expanded="false" aria-label="Abrir a assistente virtual ' + NOME + '"></div>';
    document.body.appendChild(raiz);

    var q = function (s) { return raiz.querySelector(s); };
    var balao = q(".deba-balao"), conteudo = q(".deba-conteudo"), elVoce = q(".deba-voce"), elDica = q(".deba-dica-topo");
    var elTexto = q(".deba-texto"), elPontos = q(".deba-pontos"), elExtra = q(".deba-extra"), elOpcoes = q(".deba-opcoes");
    var form = q(".deba-form"), campo = form.querySelector("input"), elReacao = q(".deba-reacao"), elDeb = q(".deba-deb");
    var deb = window.Deb.criar(elDeb);

    /* ---------- produtos ---------- */
    var situacao = function (p) { return p.emBreve ? "Em breve" : p.vendido ? "Vendido" : p.disponivel === false ? "Esgotado" : ""; };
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
    var cartoes = function (lista) {
      return '<div class="deba-prods">' + lista.map(function (p) {
        return '<a class="deba-prod" href="' + esc(catalogo) + '#' + esc(p.id) + '">' +
          (p.imagem ? '<img src="' + esc(p.imagem) + '" alt="" loading="lazy">' : '<span class="deba-prod-sem"></span>') +
          '<span><strong>' + esc(p.nome) + '</strong><small>' + esc(p.tipo || "") + ' · ' + esc(situacao(p) || preco(p)) + '</small></span><em>ver</em></a>';
      }).join("") + '</div>';
    };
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
        return '<button type="button" data-acao="' + esc(b[1]) + '"' + (b[1] === "inicio" ? ' class="volta"' : "") + '>' + esc(b[0]) + '</button>';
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
      ["Ver disponíveis", "disponiveis"],
      ["Me ajude a escolher", "escolher"],
      ["Preços", "precos"],
      ["O que é body splash?", "bodysplash"],
      ["Pagamento e entrega", "pagamento"],
      ["Falar com a vendedora", "vendedora"]
    ];
    var VOLTAR = [["Me ajude a escolher", "escolher"], ["Falar com a vendedora", "vendedora"], ["Voltar ao início", "inicio"]];
    var fam = function (p) { return limpo(p.familia); };
    var fundo = function (p) { return limpo(((p.notas || {}).fundo || []).join(" ")); };
    var GOSTOS = {
      doce: ["Doce", function (p) { return /oriental|frutado|gourmand/.test(fam(p)) || /praline|baunilha/.test(fundo(p)); }],
      floral: ["Floral", function (p) { return /floral/.test(fam(p)); }],
      fresco: ["Fresco e cítrico", function (p) { return /citric|aromatic/.test(fam(p)); }],
      amadeirado: ["Amadeirado", function (p) { return /amadeirad|ambar/.test(fam(p)); }],
      ele: ["Para ele", function (p) { return /masculino|unissex|compartilhavel/.test(limpo(p.genero)); }],
      hidratante: ["Hidratante", function (p) { return /cream|hidratante/.test(limpo(p.tipo)); }]
    };

    var ACOES = {
      inicio: function (m) {
        dizer(Object.assign({
          pensar: false, anim: "ola",
          texto: "Oi! Eu sou a " + NOME + ", a enfermeira dos perfumes 💕 Que bom ter você aqui no " + LOJA.nome + "! Qual fragrância combina com você hoje? Posso te receitar o aroma perfeito!",
          opcoes: INICIO
        }, m));
      },
      disponiveis: function (m) {
        var d = disponiveis();
        dizer(Object.assign(d.length ? {
          texto: "Hoje temos " + (d.length === 1 ? "1 produto disponível" : d.length + " produtos disponíveis") + ". Toque em um para ver as notas:",
          extra: cartoes(d), opcoes: VOLTAR
        } : {
          texto: "No momento está tudo vendido. Fale com a vendedora para saber da próxima remessa.",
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
        dizer(Object.assign({
          pensar: false,
          texto: "Vamos à consulta! Que tipo de cheiro você prefere?",
          opcoes: Object.keys(GOSTOS).map(function (k) { return [GOSTOS[k][0], "gosto:" + k]; }).concat([["Voltar ao início", "inicio"]])
        }, m));
      },
      bodysplash: function (m) {
        dizer(Object.assign({
          texto: "Body splash é uma fragrância leve para o corpo todo. Tem menos concentração que um perfume, por isso é mais suave, ótima para o dia a dia, e pode ser reaplicada ao longo do dia.",
          anim: "borrifar",
          opcoes: [["Como fazer durar mais?", "dicas"], ["Ver disponíveis", "disponiveis"], ["Voltar ao início", "inicio"]]
        }, m));
      },
      dicas: function (m) {
        dizer(Object.assign({
          tipo: "dica",
          texto: "Três cuidados para a fragrância durar mais:",
          extra: '<ul class="deba-dicas"><li>Aplique logo após o banho, com a pele hidratada.</li><li>Borrife no pescoço, nos pulsos e atrás dos joelhos.</li><li>Use o hidratante da mesma linha antes do body splash.</li></ul>',
          opcoes: [["Ver hidratante", "gosto:hidratante"], ["Ver disponíveis", "disponiveis"], ["Voltar ao início", "inicio"]]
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
      vendedora: function (m) {
        dizer(Object.assign({
          pensar: false,
          texto: "É só tocar no botão abaixo para conversar e negociar direto com a vendedora pelo WhatsApp.",
          extra: botaoWhats("Abrir WhatsApp da vendedora", "Olá! Vi o catálogo e quero falar sobre os produtos."),
          opcoes: [["Ver disponíveis", "disponiveis"], ["Voltar ao início", "inicio"]]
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
        texto: "Minha receita para quem gosta de " + g[0].toLowerCase() + ":",
        extra: cartoes(achados),
        opcoes: [["Outro tipo de cheiro", "escolher"], ["Falar com a vendedora", "vendedora"], ["Voltar ao início", "inicio"]]
      }, m));
    }

    function executar(acao, m) {
      if (acao.indexOf("gosto:") === 0) return gosto(acao.slice(6), m);
      (ACOES[acao] || ACOES.inicio)(m);
    }

    var PALAVRAS = [
      [/\b(oi|ola|bom dia|boa tarde|boa noite)\b/, "inicio"],
      [/preco|valor|quanto|custa/, "precos"],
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
      [/comprar|quero|pedir|whats|vendedor|negoci|desconto/, "vendedora"]
    ];
    function responder(pergunta) {
      var t = limpo(pergunta), v = { voce: pergunta };
      var porNome = PRODUTOS.filter(function (p) { return t.indexOf(limpo(p.nome)) >= 0; });
      if (porNome.length) {
        var p = porNome[0];
        return dizer({
          voce: pergunta, reacao: "Boa escolha!", anim: "animada",
          texto: "Achei! Toque para ver as notas e os detalhes:",
          extra: cartoes(ordenar(porNome)) + botaoWhats("Quero o " + p.nome, "Olá! Tenho interesse em: " + [p.tipo, p.nome].filter(Boolean).join(" ") + " (" + p.marca + ")."),
          opcoes: VOLTAR
        });
      }
      for (var i = 0; i < PALAVRAS.length; i++) if (PALAVRAS[i][0].test(t)) return executar(PALAVRAS[i][1], v);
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
      if (estado !== "fechada") return;
      var id = ++vez;
      estado = "convite";
      balao.hidden = false; tipoBalao("convite"); raiz.classList.add("ativa");
      elVoce.hidden = true; elDica.hidden = true; elPontos.hidden = true; form.hidden = true;
      elExtra.innerHTML = ""; elOpcoes.innerHTML = "";
      deb.estado("ola");
      escreve("Oi! Sou a " + NOME + " 💕 Posso ajudar você a escolher?", id);
    }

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
    if (!jaViu && opc.convite !== false) setTimeout(convidar, opc.esperaConvite || 2500);

    return { deb: deb, abrir: abrir, fechar: fechar, convidar: convidar, dizer: dizer, reagir: reagir, executar: executar, responder: responder, cartoes: cartoes, botaoWhats: botaoWhats };
  }

  window.DebAssistente = { iniciar: iniciar };
})();
