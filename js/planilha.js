/* =====================================================================
   PRODUTOS PELA PLANILHA GOOGLE
   Se LOJA.planilha tiver o código de uma planilha Google (compartilhada como
   "qualquer pessoa com o link pode ver"), o catálogo passa a mostrar os
   produtos da aba "Produtos" dela. A lista de js/produtos.js fica de reserva:
   é ela que aparece se a planilha não responder.

   Colunas reconhecidas (pelo título, em qualquer ordem):
   Nome · Situação · Preço · Quantidade · Marca · Tipo · Volume (ml) · Gênero ·
   Família olfativa · Frase · Descrição · Notas de topo · Notas de coração ·
   Notas de fundo · Ativos · Foto · Destaque · Lançamento (Sim/Não) · Código · Fixação · Projeção ·
   Ocasião (etiquetas separadas por ";") · Pontos fortes · Acordes ·
   Período (Dia, Mais dia, Dia e noite, Mais noite, Noite) · Estações ("Todas" ou lista com ";")
   ===================================================================== */
(function () {
  "use strict";

  var id = String((typeof LOJA !== "undefined" && LOJA.planilha) || "").trim();
  var m = id.match(/\/d\/([\w-]{20,})/); // aceita também o link inteiro da planilha
  if (m) id = m[1];
  if (!/^[\w-]{20,}$/.test(id)) return;

  var ABA = (LOJA.planilhaAba || "Produtos");
  var CHAVE = "catalogo-planilha-1";
  var ESPERA = 1200; // ms que a primeira visita espera pela planilha antes de mostrar a lista de reserva
  var RESERVA = PRODUTOS.slice();
  var ultima = "";

  var limpo = function (s) {
    return String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  };
  var texto = function (v) { return v == null ? "" : String(v).replace(/\s+/g, " ").trim(); };
  var lista = function (v) { return texto(v).split(/\s*[,;\n]\s*/).filter(Boolean); };
  var numero = function (v) {
    if (typeof v === "number") return isFinite(v) ? v : null;
    var s = texto(v).replace(/[^\d.,-]/g, "");
    if (!s) return null;
    if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
    var n = parseFloat(s);
    return isFinite(n) ? n : null;
  };
  var sim = function (v) { return v === true || /^(s|sim|x|1|true|verdadeiro)$/.test(limpo(v)); };
  var codigo = function (s) { return limpo(s).replace(/ /g, "-"); };

  /* Foto: arquivo do próprio site (img/...), link https ou link de compartilhamento do Google Drive. */
  function foto(v) {
    var s = texto(v);
    if (!s) return "";
    var d = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{20,})/);
    if (d) return "https://lh3.googleusercontent.com/d/" + d[1] + "=w800";
    if (/^https:\/\/[^\s"'<>]+$/.test(s)) return s;
    if (/^img\/[\w.\-\/]+$/.test(s)) return s;
    if (/^[\w.\-]+\.(webp|jpe?g|png|avif)$/i.test(s)) return "img/" + s;
    return "";
  }

  /* Título da coluna -> campo */
  function campoDe(titulo) {
    var t = limpo(titulo);
    if (!t) return "";
    if (t === "cor") return "cor";
    var regras = [
      ["topo", "topo"], ["coracao", "coracao"], ["fundo", "fundo"],
      ["codigo", "id"], ["situacao", "situacao"], ["status", "situacao"], ["preco", "preco"], ["valor", "preco"],
      ["quantidade", "quantidade"], ["estoque", "quantidade"], ["nome", "nome"], ["marca", "marca"], ["tipo", "tipo"],
      ["volume", "ml"], ["genero", "genero"], ["familia", "familia"], ["concentracao", "concentracao"],
      ["frase", "frase"], ["descricao", "descricao"], ["ativos", "ativos"], ["foto", "imagem"], ["imagem", "imagem"],
      ["destaque", "destaque"], ["lancamento", "lancamento"],
      ["fixacao", "fixacao"], ["projecao", "projecao"], ["ocasiao", "ocasiao"], ["pontos fortes", "pontos"], ["acordes", "acordes"],
      ["periodo", "periodo"], ["estac", "estacoes"], ["clima", "estacoes"],
      ["promo", "promo"]   // "Promoção (R$)": preço promocional (o preço normal aparece riscado)
    ];
    for (var i = 0; i < regras.length; i++) {
      // "Notas de topo / coração / fundo": a palavra pode vir no meio; as demais, no começo do título
      if (t.indexOf(regras[i][0]) === 0 || (i < 3 && t.indexOf(" " + regras[i][0]) >= 0)) return regras[i][1];
    }
    return "";
  }

  /* linhas: [[títulos], [células], ...] -> lista de produtos */
  function monta(linhas) {
    var campos = (linhas[0] || []).map(campoDe);
    if (campos.indexOf("nome") < 0) return null;
    var tem = function (c) { return campos.indexOf(c) >= 0; };
    var usados = {}, saida = [];
    for (var r = 1; r < linhas.length; r++) {
      var L = {};
      campos.forEach(function (c, k) { if (c && !(c in L)) L[c] = linhas[r][k]; });
      var nome = texto(L.nome);
      if (!nome) continue;
      var sit = limpo(L.situacao);
      if (sit.indexOf("ocult") === 0) continue;

      var pid = codigo(L.id) || codigo(nome);
      if (!pid) continue;
      for (var base = pid, k2 = 2; usados[pid]; k2++) pid = base + "-" + k2;
      usados[pid] = true;

      var antigo = null;
      for (var a = 0; a < RESERVA.length; a++) if (RESERVA[a].id === pid) antigo = RESERVA[a];
      var p = {};
      if (antigo) for (var ch in antigo) p[ch] = antigo[ch];
      delete p.vendido; delete p.emBreve; delete p.disponivel;

      p.id = pid;
      p.nome = nome;
      ["marca", "tipo", "genero", "familia", "frase", "descricao", "concentracao", "fixacao", "projecao", "ocasiao", "periodo", "estacoes"].forEach(function (c) { if (tem(c)) p[c] = texto(L[c]); });
      if (/^unissex$/i.test(p.genero || "")) p.genero = "Compartilhável";   // unissex = compartilhável
      if (tem("topo") || tem("coracao") || tem("fundo")) {
        var n = { topo: lista(L.topo), coracao: lista(L.coracao), fundo: lista(L.fundo) };
        if (n.topo.length || n.coracao.length || n.fundo.length) p.notas = n; else delete p.notas;
      }
      ["pontos", "acordes"].forEach(function (c) {
        if (!tem(c)) return;
        var v = texto(L[c]).split(c === "pontos" ? /\s*;\s*/ : /\s*[;,]\s*/).filter(Boolean);
        if (v.length) p[c] = v; else delete p[c];
      });
      if (tem("ativos")) { var at = lista(L.ativos); if (at.length) p.ativos = at; else delete p.ativos; }
      if (tem("ml") || tem("preco")) {
        var velho = (antigo && antigo.tamanhos && antigo.tamanhos[0]) || {};
        var t = {};
        var ml = tem("ml") ? numero(L.ml) : velho.ml;
        var preco = tem("preco") ? numero(L.preco) : velho.preco;
        if (ml != null) t.ml = ml;
        if (typeof preco === "number" && preco > 0) t.preco = preco;
        p.tamanhos = t.ml != null || t.preco != null ? [t] : [];
      }
      delete p.precoDe; delete p.promo;
      if (tem("promo") && p.tamanhos && p.tamanhos[0]) {
        var promo = numero(L.promo), cheio = p.tamanhos[0].preco;
        if (typeof promo === "number" && promo > 0 && (!cheio || promo < cheio)) {
          if (cheio) p.precoDe = cheio;
          p.tamanhos[0].preco = promo;
          p.promo = true;
        }
      }
      var f = foto(L.imagem);
      if (f) p.imagem = f;
      if (tem("cor") && /^#[0-9a-f]{3,8}$/i.test(texto(L.cor))) p.cor = texto(L.cor);
      if (tem("destaque")) { if (sim(L.destaque)) p.destaque = true; else delete p.destaque; }
      if (tem("lancamento")) { if (sim(L.lancamento)) p.lancamento = true; else delete p.lancamento; }

      delete p.quantidade;
      if (tem("quantidade") && texto(L.quantidade) !== "") p.quantidade = numero(L.quantidade);
      if (sit.indexOf("vend") === 0) p.vendido = true;
      else if (sit.indexOf("esgot") === 0) p.disponivel = false;
      else if (sit.indexOf("breve") >= 0) p.emBreve = true;
      else if (tem("quantidade") && texto(L.quantidade) !== "" && numero(L.quantidade) === 0) p.vendido = true;

      saida.push(p);
    }
    return saida.length ? saida : null;
  }

  function aplica(linhas) {
    var novos;
    try { novos = monta(linhas); } catch (e) { novos = null; }
    if (!novos) return false;
    var marca = JSON.stringify(novos);
    if (marca === ultima) return true;
    ultima = marca;
    PRODUTOS.length = 0;
    Array.prototype.push.apply(PRODUTOS, novos);
    if (window.Catalogo) Catalogo.atualizar();
    return true;
  }

  /* 1) Última leitura guardada neste aparelho: aparece na hora. */
  var temGuardada = false;
  try {
    var g = JSON.parse(localStorage.getItem(CHAVE) || "null");
    if (g && g.id === id && Array.isArray(g.linhas)) temGuardada = aplica(g.linhas);
  } catch (e) {}

  /* 2) Leitura da planilha (script do próprio Google; não depende de permissões do navegador). */
  var vez = 0, lendo = false, lidaEm = 0;
  function le() {
    if (lendo) return Promise.resolve(false);
    lendo = true;
    return new Promise(function (resolve) {
      var nome = "__planilha" + (++vez), s = document.createElement("script"), fim = false;
      var acaba = function (ok) {
        if (fim) return;
        fim = true; lendo = false;
        try { delete window[nome]; } catch (e) { window[nome] = undefined; }
        if (s.parentNode) s.parentNode.removeChild(s);
        resolve(ok);
      };
      window[nome] = function (resp) {
        var ok = false;
        try {
          if (resp && resp.status !== "error" && resp.table) {
            var cols = resp.table.cols || [];
            var linhas = [cols.map(function (c) { return c.label || ""; })];
            (resp.table.rows || []).forEach(function (row) {
              linhas.push(cols.map(function (c, k) { var cel = row.c && row.c[k]; return cel ? (cel.v == null ? (cel.f || "") : cel.v) : ""; }));
            });
            ok = aplica(linhas);
            if (ok) {
              lidaEm = Date.now();
              try { localStorage.setItem(CHAVE, JSON.stringify({ id: id, linhas: linhas })); } catch (e) {}
            }
          }
        } catch (e) {}
        acaba(ok);
      };
      s.onerror = function () { acaba(false); };
      setTimeout(function () { acaba(false); }, 15000);
      s.src = "https://docs.google.com/spreadsheets/d/" + id + "/gviz/tq?tqx=out:json;responseHandler:" + nome +
        "&headers=1&sheet=" + encodeURIComponent(ABA) + "&_=" + Date.now();
      document.head.appendChild(s);
    });
  }

  var leitura = le();
  window.Planilha = {
    /* Na primeira visita (sem leitura guardada) o catálogo espera um instante pela planilha. */
    esperar: temGuardada ? null : Promise.race([leitura, new Promise(function (r) { setTimeout(function () { r(false); }, ESPERA); })]),
    ler: le
  };

  /* Quem volta para a aba depois de um tempo vê a lista atualizada. */
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && Date.now() - lidaEm > 60000) le();
  });
})();
