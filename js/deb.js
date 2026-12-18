/* Déb — personagem da assistente virtual: arte original em vetor, recortada em partes (js/deb-arte.js),
   pintada em camadas de canvas e animada por código.
   Uso:  const deb = Deb.criar(elemento, { altura: 420 });
         deb.estado("acenar");   // parada | falando | acenar | ola | borrifar | pensando | animada | obrigada
         deb.falar(2500);        // fala por 2,5 s e volta a ficar parada
*/
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var A = window.DEB_ARTE;
  var W = A.w, H = A.h, PV = A.pivo;
  var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- montagem ---------- */

  /* A arte é pintada em <canvas>, uma camada por parte. Desenho vetorial solto na página seria recolorido
     pelo modo escuro forçado de alguns navegadores (Samsung Internet); o que está num canvas eles não alteram. */

  function pc(v, t) { return (v / t * 100).toFixed(3) + "%"; }
  function caixa(f) { return 'left:' + pc(f[0], W) + ';top:' + pc(f[1], H) + ';width:' + pc(f[2], W) + ';height:' + pc(f[3], H); }

  // o que não existe na arte: rubor extra, olhos de alegria, pálpebras fechadas, boca aberta
  var EXTRA = (function () {
    var e = PV.olhoE, d = PV.olhoD;
    function feliz(c) { return 'M' + (c[0] - 40) + ' ' + (c[1] + 12) + ' Q' + c[0] + ' ' + (c[1] - 36) + ' ' + (c[0] + 40) + ' ' + (c[1] + 12); }
    function fechado(c, s) {   // pálpebra fechada, com dois cílios no canto de fora (s = -1 esquerda, 1 direita)
      var x = c[0] + s * 43, y = c[1] + 12;
      return 'M' + (c[0] - 43) + ' ' + y + ' Q' + c[0] + ' ' + (c[1] + 42) + ' ' + (c[0] + 43) + ' ' + y +
        'M' + x + ' ' + y + ' l' + (s * 13) + ' -4 M' + (x - s * 9) + ' ' + (y + 9) + ' l' + (s * 12) + ' 3';
    }
    return {
      corar: { f: [250, 466, 288, 42], d: '<g fill="#f58fa0"><ellipse cx="290" cy="487" rx="34" ry="15"/><ellipse cx="497" cy="487" rx="34" ry="15"/></g>' },
      felizes: { f: [245, 394, 304, 46], d: '<g fill="none" stroke="#693534" stroke-width="10" stroke-linecap="round"><path d="' + feliz(e) + '"/><path d="' + feliz(d) + '"/></g>' },
      fechados: { f: [230, 416, 334, 40], d: '<g fill="none" stroke="#693534" stroke-width="8" stroke-linecap="round"><path d="' + fechado(e, -1) + '"/><path d="' + fechado(d, 1) + '"/></g>' },
      bocaFundo: { f: [354, 500, 80, 26], d: '<rect x="354" y="500" width="80" height="26" fill="#fce6d9"/>' },
      bocaForma: { f: [370, 494, 48, 40], d: '<ellipse cx="394" cy="514" rx="19" ry="15" fill="#8a3b47" stroke="#693534" stroke-width="3.5"/><ellipse cx="394" cy="523" rx="11" ry="6" fill="#ee8e9c"/>' }
    };
  })();
  function caixaDe(nome) { return A.folhas[nome] || EXTRA[nome].f; }
  function conteudo(nome) { return A.folhas[nome] ? '<use href="#deb-f-' + nome + '"/>' : EXTRA[nome].d; }

  // todas as partes lado a lado numa imagem só (uma "folha de figurinhas"), de onde cada camada é copiada
  var FOLHA = (function () {
    var nomes = Object.keys(A.folhas).concat(Object.keys(EXTRA));
    nomes.sort(function (a, b) { return caixaDe(b)[3] - caixaDe(a)[3]; });
    var pos = {}, x = 0, y = 0, alturaLinha = 0, larg = 0, LIM = 1500, FOLGA = 6;
    nomes.forEach(function (n) {
      var f = caixaDe(n);
      if (x && x + f[2] > LIM) { x = 0; y += alturaLinha + FOLGA; alturaLinha = 0; }
      pos[n] = [x, y]; x += f[2] + FOLGA; larg = Math.max(larg, x); alturaLinha = Math.max(alturaLinha, f[3]);
    });
    return { nomes: nomes, pos: pos, w: larg, h: y + alturaLinha };
  })();
  var imagens = {};   // altura em pixels -> promessa da imagem com todas as partes
  function imagemDasPartes(alt) {
    if (imagens[alt]) return imagens[alt];
    var s = alt / H, svg = '<svg xmlns="' + NS + '" width="' + Math.ceil(FOLHA.w * s) + '" height="' + Math.ceil(FOLHA.h * s) + '" viewBox="0 0 ' + FOLHA.w + ' ' + FOLHA.h + '"><defs>' + A.defs + '</defs>';
    FOLHA.nomes.forEach(function (n) {
      var f = caixaDe(n), p = FOLHA.pos[n];
      svg += '<svg x="' + p[0] + '" y="' + p[1] + '" width="' + f[2] + '" height="' + f[3] + '" viewBox="' + f.join(" ") + '" overflow="hidden">' + conteudo(n) + '</svg>';
    });
    svg += '</svg>';
    return (imagens[alt] = new Promise(function (ok, falha) {
      var url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })), im = new Image();
      im.onload = function () { URL.revokeObjectURL(url); ok(im); };
      im.onerror = function () { URL.revokeObjectURL(url); delete imagens[alt]; falha(new Error("arte não carregou")); };
      im.src = url;
    }));
  }
  function instalaArte() {   // reserva: traçados na própria página, se a imagem das partes não puder ser usada
    if (document.getElementById("deb-arte")) return;
    var d = document.createElement("div");
    d.innerHTML = '<svg id="deb-arte" xmlns="' + NS + '" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>' + A.defs + '</defs></svg>';
    document.body.insertBefore(d.firstChild, document.body.firstChild);
  }

  function folha(nome, estilo) {
    return '<canvas class="deb-f" data-f="' + nome + '" style="' + caixa(caixaDe(nome)) + (estilo || "") + '" aria-hidden="true"></canvas>';
  }
  function grupo(nome, pivo, dentro, estilo) {
    return '<div class="deb-g" data-j="' + nome + '" style="transform-origin:' + pc(pivo[0], W) + ' ' + pc(pivo[1], H) + (estilo || "") + '">' + dentro + '</div>';
  }
  function rosto() {
    return folha("corar", ";opacity:0") + folha("felizes", ";display:none") + folha("fechados", ";display:none") +
      grupo("boca", [394, 514], folha("bocaFundo") + folha("bocaForma"), ";display:none");
  }
  function desenho() {
    return grupo("tudo", PV.pes,
      folha("corpo") +
      grupo("cabeca", PV.cabeca,
        folha("cabeca") +
        grupo("olhoE", PV.olhoE, folha("olhoE")) +
        grupo("olhoD", PV.olhoD, folha("olhoD")) +
        rosto()) +
      grupo("bracoD", PV.bracoD, folha("bracoD")) +
      folha("mangaD") +
      grupo("maoD", PV.bracoD,                       // frasco e dedos: acompanham o braço, por cima da manga
        grupo("frasco", PV.frasco,
          folha("frasco") +
          grupo("bomba", PV.bomba,
            folha("tampa") +
            grupo("bulbo", PV.bulbo, folha("bulbo")))) +
        folha("dedos")) +
      grupo("bracoE", PV.bracoE,
        folha("bracoE") +
        grupo("anteE", PV.cotovelo, folha("anteE"))) +
      folha("mangaE"));
  }

  /* ---------- poses ---------- */
  // ângulos em graus (positivo = sentido horário na tela); deslocamentos em unidades da arte (830 x 1530)
  var BASE = {
    pulo: 0, incl: 0, esc: 0,
    cab: 0, caby: 0,
    be: 0, bex: 0, bey: 0, bes: 1,   // braço livre (à esquerda na tela): giro, deslize do ombro e esticada
    bc: 0,                           // cotovelo do braço livre
    bd: 0, bdx: 0, bdy: 0,        // braço do frasco
    fr: 0, vira: 1, bulbo: 0,     // frasco: giro na mão, lado do bulbo (1 = original, -1 = virado) e aperto
    olhos: 1, boca: 0, corar: 0
  };
  var POSES = {
    parada: {},
    falando: { bd: -5, be: 3, bc: 7 },
    acenar: { be: 40, bc: 77, cab: -3, bd: -3 },
    borrifar: { bd: -4, bdx: -40, fr: -60, vira: -1, cab: 3 },
    pensando: { cab: 6, be: -6, bd: 4 },
    animada: { be: 62, bc: 72, bd: -17, corar: .5 },
    obrigada: { be: -9, bd: 5, olhos: 0, corar: .6 }
  };
  POSES.ola = POSES.acenar;
  var VELOC = { olhos: 42, boca: 30, pulo: 20, esc: 20, bulbo: 34, corar: 6, caby: 9, vira: 13, fr: 10, be: 9, bc: 10, bd: 9 };
  var OSCILA = {
    parada: { cab: [1.3, .13], pulo: [5, .26], be: [1.6, .26], bc: [1.4, .2], bd: [1.1, .2] },
    falando: { cab: [1.8, .45], pulo: [4, .9], bd: [2.2, .7], be: [1.5, .4], bc: [3.5, .7] },
    acenar: { bc: [15, 2.2], be: [2.5, 2.2], cab: [1.2, .6], pulo: [3, .5] },
    borrifar: { cab: [.5, .2] },
    pensando: { cab: [1.5, .22], pulo: [3, .26] },
    animada: { bc: [13, 3], be: [4, 3], bd: [4, 3], cab: [1.8, 1.5] },
    obrigada: {}
  };
  OSCILA.ola = OSCILA.acenar;
  var CONTINUOS = { parada: 1, falando: 1, pensando: 1 };
  var PEGA = [66, 952];           // ponto da mão livre que encosta no bulbo
  var BULBO = [772, 572];         // centro do bulbo na arte
  var BICO = [729, 566];          // de onde sai a névoa (lado oposto ao bulbo)

  function sorteia(a, b) { return a + Math.random() * (b - a); }
  function gira(p, c, graus) {
    var a = graus * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1];
    return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
  }
  function noFrasco(v, p) {       // ponto do borrifador (na arte) -> onde ele está agora
    var q = [PV.bomba[0] + (p[0] - PV.bomba[0]) * (v.vira < 0 ? -1 : 1), p[1]];
    q = gira(q, PV.frasco, v.fr);
    q = gira(q, PV.bracoD, v.bd);
    return [q[0] + v.bdx, q[1] + v.bdy];
  }

  /* ---------- criação ---------- */

  function criar(alvo, opc) {
    opc = opc || {};
    var raiz = document.createElement("div");
    raiz.className = "deb";
    raiz.setAttribute("role", "img");
    raiz.setAttribute("aria-label", "Déb, a assistente virtual");
    if (opc.altura) raiz.style.setProperty("--deb-h", opc.altura + "px");
    raiz.innerHTML = '<div class="deb-corpo">' + desenho() + '</div>' +
      '<div class="deb-fx"><div class="deb-pensa"><i></i><i></i><i></i></div></div>';
    alvo.appendChild(raiz);
    var fx = raiz.querySelector(".deb-fx");

    function j(nome) { return raiz.querySelector('[data-j="' + nome + '"]'); }
    var el = {
      tudo: j("tudo"), cabeca: j("cabeca"), olhoE: j("olhoE"), olhoD: j("olhoD"),
      bracoE: j("bracoE"), anteE: j("anteE"), bracoD: j("bracoD"), maoD: j("maoD"), frasco: j("frasco"), bomba: j("bomba"), bulbo: j("bulbo"),
      boca: j("boca")
    };
    function f(nome) { return raiz.querySelector('[data-f="' + nome + '"]'); }
    el.corar = f("corar"); el.felizes = f("felizes"); el.fechados = f("fechados"); el.bocaForma = f("bocaForma");

    /* pinta as partes nos canvas, na resolução da tela */
    var pintada = 0;
    function pinta() {
      var alt = Math.max(120, Math.round((raiz.offsetHeight || 300) * Math.min(window.devicePixelRatio || 1, 3)));
      if (pintada && Math.abs(alt - pintada) / pintada < .12) return Promise.resolve();
      pintada = alt;
      var s = alt / H;
      return imagemDasPartes(alt).then(function (im) {
        if (pintada !== alt) return;
        [].forEach.call(raiz.querySelectorAll("canvas[data-f]"), function (c) {
          var n = c.getAttribute("data-f"), cx = caixaDe(n), p = FOLHA.pos[n];
          c.width = Math.max(1, Math.round(cx[2] * s)); c.height = Math.max(1, Math.round(cx[3] * s));
          c.getContext("2d").drawImage(im, p[0] * s, p[1] * s, cx[2] * s, cx[3] * s, 0, 0, c.width, c.height);
        });
      }).catch(function () {          // reserva: desenho vetorial na própria página
        instalaArte();
        [].forEach.call(raiz.querySelectorAll("canvas[data-f]"), function (c) {
          var n = c.getAttribute("data-f"), d = document.createElement("div");
          d.innerHTML = '<svg class="deb-f" data-f="' + n + '" viewBox="' + caixaDe(n).join(" ") + '" aria-hidden="true" focusable="false">' + conteudo(n) + '</svg>';
          d.firstChild.style.cssText = c.style.cssText;
          c.parentNode.replaceChild(d.firstChild, c);
        });
        el.corar = f("corar"); el.felizes = f("felizes"); el.fechados = f("fechados"); el.bocaForma = f("bocaForma");
      });
    }
    var pronto = pinta();

    var val = {}, alvoP = {}, amp = {}, ampAlvo = {}, freq = {}, k;
    for (k in BASE) { val[k] = BASE[k]; alvoP[k] = BASE[k]; amp[k] = 0; ampAlvo[k] = 0; freq[k] = 1; }
    var olhoEstilo = "fechado";   // como os olhos ficam quando fechados: "fechado" (piscada) ou "feliz" (^ ^)
    var visto = {};               // últimos valores aplicados no rosto (evita redesenhar à toa)

    function pose(nome, extra) {
      var p = POSES[nome] || {}, o = OSCILA[nome] || {};
      for (var k in BASE) {
        alvoP[k] = (extra && k in extra) ? extra[k] : (k in p ? p[k] : BASE[k]);
        ampAlvo[k] = (o[k] && !calmo) ? o[k][0] : 0;
        if (o[k]) freq[k] = o[k][1];
      }
    }
    function px(v) { return (v * escala).toFixed(2) + "px"; }
    function muda(e, chave, valor, atributo) {
      if (visto[chave] === valor) return;
      visto[chave] = valor;
      e.style[atributo] = valor;
    }

    var escala = 1, t0 = performance.now(), anterior = t0, quadroId = 0, ativo = true;
    function mede() { escala = (raiz.clientHeight || 300) / H; if (pintada) pinta(); }
    mede();
    window.addEventListener("resize", mede);

    function quadro(agora) {
      quadroId = 0;
      if (!raiz.isConnected) return;
      var dt = Math.min(.05, (agora - anterior) / 1000); anterior = agora;
      var t = (agora - t0) / 1000, v = {}, k;
      for (k in BASE) {
        var r = VELOC[k] || 11;
        val[k] += (alvoP[k] - val[k]) * (1 - Math.exp(-dt * r));
        amp[k] += (ampAlvo[k] - amp[k]) * (1 - Math.exp(-dt * 6));
        v[k] = val[k] + (amp[k] > .01 ? amp[k] * Math.sin(t * freq[k] * 6.2832) : 0);
      }
      el.tudo.style.transform = "translateY(" + px(v.pulo) + ") rotate(" + v.incl.toFixed(2) + "deg) scale(" + (1 - v.esc * .5).toFixed(4) + "," + (1 + v.esc).toFixed(4) + ")";
      el.cabeca.style.transform = "translateY(" + px(v.caby) + ") rotate(" + v.cab.toFixed(2) + "deg)";
      el.bracoE.style.transform = "translate(" + px(v.bex) + "," + px(v.bey) + ") rotate(" + v.be.toFixed(2) + "deg) scale(" + v.bes.toFixed(3) + ")";
      el.anteE.style.transform = "rotate(" + v.bc.toFixed(2) + "deg)";
      el.bracoD.style.transform = el.maoD.style.transform = "translate(" + px(v.bdx) + "," + px(v.bdy) + ") rotate(" + v.bd.toFixed(2) + "deg)";
      el.frasco.style.transform = "rotate(" + v.fr.toFixed(2) + "deg)";
      el.bomba.style.transform = "scaleX(" + v.vira.toFixed(3) + ")";
      el.bulbo.style.transform = "scale(" + (1 - v.bulbo * .3).toFixed(3) + "," + (1 - v.bulbo * .42).toFixed(3) + ")";

      var feliz = olhoEstilo === "feliz" && v.olhos < .5;
      var fechado = !feliz && v.olhos < .22;            // quase fechado: troca o olho achatado pela pálpebra desenhada
      var ey = (feliz || fechado) ? "scaleY(0)" : "scaleY(" + v.olhos.toFixed(3) + ")";
      muda(el.fechados, "fc", fechado ? "block" : "none", "display");
      muda(el.olhoE, "oe", ey, "transform"); muda(el.olhoD, "od", ey, "transform");
      muda(el.felizes, "fz", feliz ? "block" : "none", "display");
      var aberta = v.boca > .07;
      muda(el.boca, "bc", aberta ? "block" : "none", "display");
      if (aberta) muda(el.bocaForma, "bf", "scale(" + (.8 + v.boca * .25).toFixed(2) + "," + (.3 + v.boca * .75).toFixed(2) + ")", "transform");
      muda(el.corar, "cr", Math.max(0, Math.min(1, v.corar)).toFixed(2), "opacity");

      atual.v = v;
      if (ativo) quadroId = requestAnimationFrame(quadro);
    }
    var atual = { v: BASE };
    function liga() { if (!quadroId && ativo) { anterior = performance.now(); quadroId = requestAnimationFrame(quadro); } }
    function visivel() { ativo = !document.hidden; if (ativo) liga(); }
    document.addEventListener("visibilitychange", visivel);

    /* ---------- efeitos ---------- */

    function particula(tipo, x, y, dx, dy, dur, texto) {
      if (calmo) return;
      var e = document.createElement("span");
      e.className = "deb-p " + tipo;
      if (texto) e.textContent = texto;
      e.style.left = pc(x, W);
      e.style.top = pc(y, H);
      e.style.setProperty("--dx", px(dx));
      e.style.setProperty("--dy", px(dy));
      e.style.setProperty("--giro", sorteia(-50, 50) + "deg");
      e.style.setProperty("--dur", dur + "ms");
      fx.appendChild(e);
      setTimeout(function () { e.remove(); }, dur + 60);
    }
    function brilhos(n) {
      for (var i = 0; i < n; i++) {
        var cor = Math.random() < .35;
        particula(cor ? "coracao" : "brilho", sorteia(40, 790), sorteia(60, 620), sorteia(-50, 50), sorteia(-190, -80), sorteia(900, 1500), cor ? "♥" : "✦");
      }
    }
    function coracoes(n) {
      for (var i = 0; i < n; i++) particula("coracao", sorteia(230, 600), sorteia(150, 400), sorteia(-70, 70), sorteia(-230, -120), sorteia(1100, 1700), "♥");
    }
    function nevoa() {   // sai do bico, para o lado contrário ao do bulbo
      var v = atual.v, b = noFrasco(v, BICO), lado = v.vira < 0 ? 1 : -1;
      var d = gira([lado, 0], [0, 0], v.bd + v.fr);
      for (var i = 0; i < 7; i++) {
        var f = sorteia(90, 230), s = sorteia(-.45, .45);
        particula("nevoa", b[0] + sorteia(-6, 6), b[1] + sorteia(-6, 6), (d[0] - d[1] * s) * f, (d[1] + d[0] * s) * f - sorteia(10, 50), sorteia(650, 1150));
      }
    }

    /* ---------- roteiros ---------- */

    var vez = 0, estadoAtual = "", ouvintes = [];
    function espera(ms, id) { return new Promise(function (ok) { setTimeout(function () { if (id === vez) ok(); }, ms); }); }
    async function pisca(id) {
      alvoP.olhos = 0; await espera(120, id); alvoP.olhos = 1;
      if (Math.random() < .2) { await espera(170, id); alvoP.olhos = 0; await espera(110, id); alvoP.olhos = 1; }
    }
    function alcanca() {   // leva a mão livre até o bulbo: gira o braço e desliza o ombro o que faltar
      var p = POSES.borrifar;
      var b = noFrasco({ vira: p.vira, fr: p.fr, bd: p.bd, bdx: p.bdx, bdy: p.bdy || 0 }, BULBO);
      var o = PV.bracoE, dx = b[0] - o[0], dy = b[1] - o[1];
      var dist = Math.sqrt(dx * dx + dy * dy);
      var mx = PEGA[0] - o[0], my = PEGA[1] - o[1], raio = Math.sqrt(mx * mx + my * my);
      var ang = (Math.atan2(dy, dx) - Math.atan2(my, mx)) * 180 / Math.PI;
      while (ang > 0) ang -= 360;                      // passa pela frente do corpo
      var estica = Math.min(1.12, Math.max(1, dist / raio));          // estica um pouco o braço...
      var falta = Math.min(16, Math.max(0, dist - raio * estica));    // ...e o resto vem do ombro
      return { be: ang, bes: estica, bex: dx / dist * falta, bey: dy / dist * falta };
    }
    async function borrifa(id) {
      olhoEstilo = "fechado";
      pose("borrifar");                                 // ergue o frasco e vira o bulbo para dentro
      await espera(260, id);
      var m = alcanca();
      alvoP.be = m.be; alvoP.bes = m.bes; alvoP.bex = m.bex; alvoP.bey = m.bey;   // a outra mão vai até o bulbo
      await espera(620, id);
      for (var i = 0; i < 2; i++) {
        alvoP.bulbo = 1; alvoP.be = m.be + 3; if (i === 1) alvoP.olhos = 0;   // aperta
        await espera(90, id); nevoa();
        await espera(170, id);
        alvoP.bulbo = 0; alvoP.be = m.be;                                      // solta
        await espera(330, id);
      }
      await espera(250, id); alvoP.olhos = 1;
      await espera(200, id);
    }

    var ROTEIROS = {
      parada: async function (id) {
        var voltas = 0, proximo = Math.round(sorteia(3, 5));
        for (;;) {
          pose("parada");
          await espera(sorteia(2200, 5000), id);
          await pisca(id);
          if (++voltas >= proximo && !calmo && opc.borrifaSozinha !== false) {
            voltas = 0; proximo = Math.round(sorteia(4, 6));
            await espera(sorteia(500, 1200), id);
            await borrifa(id);
          }
        }
      },
      borrifar: async function (id) { await borrifa(id); },
      falando: async function (id) {
        pose("falando");
        var n = 0;
        for (;;) {
          alvoP.boca = sorteia(.45, 1); await espera(sorteia(90, 170), id);
          alvoP.boca = Math.random() < .3 ? .25 : 0; await espera(sorteia(70, 140), id);
          if (++n % 7 === 0) { alvoP.boca = 0; await espera(sorteia(200, 380), id); if (Math.random() < .6) await pisca(id); }
        }
      },
      acenar: async function (id) {
        pose("acenar");
        await espera(1500, id); await pisca(id); await espera(700, id);
      },
      ola: async function (id) {
        pose("ola");
        await espera(280, id);
        for (var i = 0; i < 9; i++) {
          alvoP.boca = sorteia(.5, 1); await espera(sorteia(100, 170), id);
          alvoP.boca = 0; await espera(sorteia(70, 130), id);
        }
        alvoP.boca = 0; await pisca(id); await espera(450, id);
      },
      pensando: async function (id) {
        pose("pensando");
        for (;;) { await espera(sorteia(2600, 4800), id); await pisca(id); }
      },
      animada: async function (id) {
        olhoEstilo = "feliz";
        pose("animada"); alvoP.boca = 1;
        for (var i = 0; i < 4; i++) {
          alvoP.esc = -.035; await espera(110, id);
          alvoP.esc = .03; alvoP.pulo = -55; brilhos(4); await espera(210, id);
          alvoP.pulo = 0; alvoP.esc = -.03; await espera(170, id);
          alvoP.esc = 0; if (i === 1) { alvoP.olhos = 0; } if (i === 2) { alvoP.olhos = 1; }
          await espera(120, id);
        }
        alvoP.boca = .6; await espera(450, id);
      },
      obrigada: async function (id) {
        olhoEstilo = "feliz";
        pose("obrigada");
        await espera(350, id);
        for (var i = 0; i < 2; i++) {
          alvoP.caby = 14; alvoP.cab = 5; alvoP.incl = 2.5; await espera(520, id);
          coracoes(3);
          alvoP.caby = 0; alvoP.cab = 0; alvoP.incl = 0; await espera(480, id);
        }
        await espera(250, id);
      }
    };

    function estado(nome, depois) {
      if (!ROTEIROS[nome]) nome = "parada";
      var id = ++vez;
      fx.querySelectorAll(".deb-p").forEach(function (e) { e.remove(); });
      if (estadoAtual) raiz.classList.remove("deb--" + estadoAtual);
      raiz.classList.add("deb--" + nome);
      estadoAtual = nome;
      if (nome !== "animada" && nome !== "obrigada") olhoEstilo = "fechado";
      ouvintes.forEach(function (f) { f(nome); });
      ROTEIROS[nome](id).then(function () {
        if (id === vez && !CONTINUOS[nome]) estado(depois || "parada");
      });
    }
    function falar(ms) {
      estado("falando");
      var id = vez;
      setTimeout(function () { if (id === vez) estado("parada"); }, ms || 2000);
    }

    estado(opc.estado || "parada");
    quadro(performance.now());
    liga();

    return {
      elemento: raiz,
      estado: estado,
      falar: falar,
      aoMudar: function (f) { ouvintes.push(f); },
      pronto: pronto,
      destruir: function () {
        vez++; ativo = false;
        document.removeEventListener("visibilitychange", visivel);
        window.removeEventListener("resize", mede);
        raiz.remove();
      }
    };
  }

  window.Deb = { criar: criar };
})();
