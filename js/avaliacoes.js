/* =====================================================================
   AVALIAÇÕES DAS CLIENTES NO CATÁLOGO
   Lê as avaliações aprovadas (LOJA.avaliacoes = endereço do Apps Script, ver
   ferramentas/avaliacoes/LEIA-ME.md) e mostra na seção #avaliacoes e na ficha
   de cada produto. Sem endereço, ou sem nenhuma aprovada, nada aparece.
   ===================================================================== */
(function () {
  "use strict";
  var lista = [];
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var nota = function (v) { var n = Math.round(Number(v)); return n >= 1 && n <= 5 ? n : 0; };
  var estrelas = function (n) {
    return '<span class="av-estrelas" role="img" aria-label="' + n + ' de 5 estrelas">' + "★★★★★".slice(0, n) + "<i>" + "★★★★★".slice(n) + "</i></span>";
  };
  var media = function (notas) { return notas.reduce(function (a, b) { return a + b; }, 0) / notas.length; };
  var num = function (n) { return n.toFixed(1).replace(".", ","); };
  var total = function (n) { return n + (n === 1 ? " avaliação" : " avaliações"); };
  var quando = function (d) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || ""); return m ? m[3] + "/" + m[2] + "/" + m[1] : ""; };

  function cartao(a, naFicha) {
    var achado = PRODUTOS.some(function (p) { return p.id === a.produtoId; });
    var produto = naFicha ? "" : achado ? '<a href="#' + encodeURIComponent(a.produtoId) + '">' + esc(a.produto) + "</a>" : "<span>" + esc(a.produto) + "</span>";
    return '<article class="av-cartao">' + estrelas(a.nota) +
      (a.opiniao ? "<p>" + esc(a.opiniao) + "</p>" : "") +
      (!naFicha && a.opiniaoLoja ? '<p class="av-loja"><b>Sobre a loja:</b> ' + esc(a.opiniaoLoja) + "</p>" : "") +
      "<footer><b>" + esc(a.nome) + "</b>" + produto + (quando(a.data) ? "<small>" + quando(a.data) + "</small>" : "") + "</footer></article>";
  }

  function secao() {
    var el = document.getElementById("avaliacoes");
    if (!el) return;
    el.hidden = !lista.length;
    if (!lista.length) return;
    var loja = lista.map(function (a) { return a.notaLoja; }).filter(Boolean);
    document.getElementById("av-resumo").innerHTML = loja.length
      ? "<b>" + num(media(loja)) + "</b> de 5 para a loja, em " + total(loja.length) : total(lista.length);
    document.getElementById("av-lista").innerHTML = lista.slice(0, 20).map(function (a) { return cartao(a); }).join("");
  }

  window.Avaliacoes = {
    /* bloco da ficha do produto (js/app.js) */
    ficha: function (id) {
      var minhas = lista.filter(function (a) { return a.produtoId === id; });
      if (!minhas.length) return "";
      return '<h3>Quem comprou, conta</h3><p class="av-media"><b>' + num(media(minhas.map(function (a) { return a.nota; }))) + "</b> de 5, em " + total(minhas.length) + "</p>" +
        '<div class="av-ficha">' + minhas.slice(0, 6).map(function (a) { return cartao(a, true); }).join("") + "</div>";
    }
  };

  var url = String(LOJA.avaliacoes || "");
  if (!/^https:\/\//.test(url) || !window.fetch) return;
  fetch(url).then(function (r) { return r.json(); }).then(function (r) {
    lista = ((r && r.avaliacoes) || []).filter(function (a) { return a && a.nome && nota(a.nota); });
    lista.forEach(function (a) { a.nota = nota(a.nota); a.notaLoja = nota(a.notaLoja); });
    secao();
    var aberta = document.getElementById("ficha-avaliacoes");   // ficha aberta antes de as avaliações chegarem
    if (aberta) aberta.innerHTML = Avaliacoes.ficha(aberta.dataset.id);
  }).catch(function () {});
})();
