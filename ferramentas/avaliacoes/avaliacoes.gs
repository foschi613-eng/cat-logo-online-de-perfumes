/** @OnlyCurrentDoc  O script só enxerga esta planilha, nenhuma outra do Drive */
/* =====================================================================
   AVALIAÇÕES DAS CLIENTES — Cantinho da Béca
   Roda dentro de uma planilha Google PRIVADA (Extensões > Apps Script).
   - doPost: recebe a avaliação enviada por avaliar.html e grava uma linha.
   - doGet: devolve ao site só as linhas com "Publicar" = Sim e autorização da cliente.
   Passo a passo da instalação: LEIA-ME.md, nesta pasta.
   ===================================================================== */
var ABA = "Avaliações";
var AVISAR = true;          // e-mail para o dono da planilha a cada avaliação nova
var LIMITE_HORA = 60;       // trava contra robô: máximo de avaliações gravadas por hora
var COLUNAS = ["Publicar", "Data", "Nome", "Produto", "Estrelas do produto", "Opinião do produto",
               "Estrelas da loja", "Opinião da loja", "Autoriza publicar", "Código do produto", "Protocolo"];

/* Rode uma vez pelo editor: cria a aba e pede as permissões */
function preparar() {
  var aba = abaAvaliacoes();
  MailApp.getRemainingDailyQuota();
  Logger.log("Pronto. Aba: " + aba.getName());
}

function abaAvaliacoes() {
  var pl = SpreadsheetApp.getActiveSpreadsheet(), aba = pl.getSheetByName(ABA);
  if (aba) return aba;
  aba = pl.insertSheet(ABA, 0);
  aba.getRange(1, 1, 1, COLUNAS.length).setValues([COLUNAS]).setFontWeight("bold").setBackground("#f7efe0");
  aba.setFrozenRows(1);
  aba.getRange("A2:A").setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(["Sim", "Não"], true).build());
  aba.getRange("B2:B").setNumberFormat("dd/mm/yyyy hh:mm");
  aba.getRange("F2:F").setWrap(true); aba.getRange("H2:H").setWrap(true);
  aba.setColumnWidth(6, 320); aba.setColumnWidth(8, 320);
  return aba;
}

function texto(v, max) {
  return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);
}
/* O apóstrofo guarda como texto: "=1+1" não vira fórmula e "10/10" não vira data */
function celula(s) { return s ? "'" + s : ""; }
function estrelas(v) { var n = Math.round(Number(v)); return n >= 1 && n <= 5 ? n : ""; }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return json({ ok: false, erro: "formato" }); }
  if (!d || typeof d !== "object") return json({ ok: false, erro: "formato" });
  if (d.site) return json({ ok: true });      // campo escondido: só robô preenche
  var nota = estrelas(d.nota), nome = texto(d.nome, 40), produto = texto(d.produto, 90), protocolo = texto(d.protocolo, 40);
  if (!nota || !nome || !produto || !protocolo) return json({ ok: false, erro: "campos" });

  var trava = LockService.getScriptLock();
  try { trava.waitLock(15000); } catch (x) { return json({ ok: false, erro: "ocupado" }); }
  try {
    var aba = abaAvaliacoes();
    // a mesma avaliação reenviada (internet caiu no meio) não é gravada duas vezes
    if (aba.getRange("K:K").createTextFinder(protocolo).matchEntireCell(true).findNext()) return json({ ok: true });
    var cache = CacheService.getScriptCache(), hora = "h" + Math.floor(Date.now() / 36e5), n = Number(cache.get(hora) || 0);
    if (n >= LIMITE_HORA) return json({ ok: false, erro: "limite" });
    cache.put(hora, String(n + 1), 3700);
    aba.appendRow(["", new Date(), celula(nome), celula(produto), nota, celula(texto(d.opiniao, 600)), estrelas(d.notaLoja), celula(texto(d.opiniaoLoja, 600)),
                   d.autoriza === true ? "Sim" : "Não", celula(texto(d.produtoId, 80)), celula(protocolo)]);
    SpreadsheetApp.flush();
  } finally { trava.releaseLock(); }

  if (AVISAR) try {
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "Nova avaliação: " + produto + " (" + nota + " de 5)",
      nome + " avaliou " + produto + ": " + nota + " de 5\n" + (d.opiniao ? texto(d.opiniao, 600) + "\n" : "") +
      (estrelas(d.notaLoja) ? "\nLoja: " + estrelas(d.notaLoja) + " de 5\n" : "") + (d.opiniaoLoja ? texto(d.opiniaoLoja, 600) + "\n" : "") +
      "\n" + (d.autoriza === true ? "Para aparecer no site, marque Sim na coluna Publicar:" : "A cliente não autorizou publicar. Fica só para vocês:") +
      "\n" + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  } catch (x) {}
  return json({ ok: true });
}

function doGet() {
  var linhas = abaAvaliacoes().getDataRange().getValues(), saida = [];
  for (var i = linhas.length - 1; i > 0 && saida.length < 200; i--) {   // mais novas primeiro
    var l = linhas[i];
    if (l[0] !== "Sim" || l[8] !== "Sim") continue;
    saida.push({ data: l[1] instanceof Date ? Utilities.formatDate(l[1], "America/Sao_Paulo", "yyyy-MM-dd") : "", nome: String(l[2]), produto: String(l[3]),
                 nota: l[4], opiniao: String(l[5]), notaLoja: l[6], opiniaoLoja: String(l[7]), produtoId: String(l[9]) });
  }
  return json({ ok: true, avaliacoes: saida });
}
