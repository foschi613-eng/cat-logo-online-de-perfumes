/* =====================================================================
   CENA DE DIÁLOGO DA BÉCA (estilo jogo: retrato de meio corpo + caixa de fala embaixo)
   Usada na página de boas-vindas (cartao.html) e no quiz (js/quiz.js).
   - Uma Béca animada só (js/beca-rig.js), levada para o retrato que estiver em uso.
   - Texto aparece letra por letra (toque na caixa para completar na hora).
   ===================================================================== */
(function () {
  "use strict";
  var calmo = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var deb = null, retratoAtual = null;
  var CORTE = 0.56;   // quanto da altura da Béca aparece no retrato (cabeça até a cintura)

  function altura(retrato) {
    var w = retrato.clientWidth || 340, max = +retrato.dataset.max || 620;
    if (innerWidth >= 900 && retrato.id === "retrato") max = Math.min(max, innerHeight - 350);   // no computador, a caixa de fala cabe na primeira tela
    /* data-caber: no celular, a Béca encolhe para que esse elemento (ex.: o botão do catálogo) apareça na primeira tela */
    var alvo = innerWidth < 900 && retrato.dataset.caber && document.querySelector(retrato.dataset.caber);
    if (alvo) {
      var resto = alvo.getBoundingClientRect().bottom + scrollY - retrato.offsetHeight;
      max = Math.min(max, (innerHeight - 14 - resto) / CORTE);
    }
    /* data-frac: o retrato ocupa essa fração da altura do palco (janela do quiz, que tem tamanho fixo) */
    var palco = retrato.dataset.frac && retrato.closest("[data-palco]");
    if (palco && palco.clientHeight) max = Math.min(max, palco.clientHeight * +retrato.dataset.frac / CORTE);
    return Math.max(300, Math.min(max, Math.round(w * 0.95 * 1520 / 880)));
  }

  /* Coloca a Béca no retrato (cria na primeira vez; depois só muda de lugar) */
  function beca(retrato) {
    retratoAtual = retrato;
    var h = altura(retrato);
    retrato.style.height = Math.round(h * CORTE) + "px";
    if (window.Deb) {
      if (!deb) deb = Deb.criar(retrato, { altura: h });
      else if (deb.elemento.parentNode !== retrato) retrato.appendChild(deb.elemento);
      deb.elemento.style.setProperty("--deb-h", h + "px");
    } else if (!retrato.querySelector("img.parada")) {
      var i = new Image(); i.className = "parada"; i.alt = "Béca"; i.src = "beca/parada.webp";
      i.style.height = h + "px"; retrato.appendChild(i);
    }
    return deb;
  }
  /* no celular a barra de endereço some/aparece ao rolar (muda só a altura): aí a Béca não muda de tamanho */
  var largura = innerWidth;
  window.addEventListener("resize", function () {
    if (innerWidth === largura && innerWidth < 900) return;
    largura = innerWidth;
    if (retratoAtual && retratoAtual.offsetParent) beca(retratoAtual);
  });

  /* Texto letra por letra. pronto() é chamado quando termina.
     opc: ms = tempo entre passos; letras = quantas aparecem por passo; pausa = quantas vezes o ms na pontuação */
  var vez = 0, pular = null;
  function escreve(el, html, pronto, opc) {
    opc = opc || {};
    var id = ++vez;
    var leitor = el.parentNode && el.parentNode.querySelector(".leitor");   // texto inteiro para leitores de tela
    if (leitor) leitor.textContent = html.replace(/<[^>]+>/g, "");
    var fim = function () { if (id !== vez) return; pular = null; el.innerHTML = html; el.classList.add("pronto"); if (pronto) pronto(); };
    el.classList.remove("pronto");
    if (calmo) { fim(); return; }
    var pedacos = [];
    html.split(/(<[^>]+>|&\w+;)/).forEach(function (s) {
      if (!s) return;
      if (s.charAt(0) === "<" || s.charAt(0) === "&") pedacos.push(s); else Array.from(s).forEach(function (c) { pedacos.push(c); });
    });
    var n = 0, ms = opc.ms || 24, letras = opc.letras || 1, pausa = opc.pausa || 6;
    if (deb && opc.falar !== false) deb.falar(pedacos.length * ms / letras + 250);
    pular = fim;
    (function passo() {
      if (id !== vez || pular !== fim) return;
      n += letras;
      while (n < pedacos.length && pedacos[n - 1].charAt(0) === "<") n++;   // tags aparecem de uma vez
      el.innerHTML = pedacos.slice(0, n).join("");
      if (n >= pedacos.length) fim(); else setTimeout(passo, /[.!?…,]/.test(pedacos[n - 1]) ? ms * pausa : ms);
    })();
  }
  /* Tocar na caixa completa o texto que está sendo escrito */
  document.addEventListener("click", function (e) {
    if (pular && e.target.closest && e.target.closest(".caixa") && !e.target.closest("button, a")) pular();
  });

  window.Cena = {
    beca: beca,
    escreve: escreve,
    pular: function () { if (pular) pular(); },
    deb: function () { return deb; },
    estado: function (n) { if (deb) deb.estado(n); }
  };
})();
