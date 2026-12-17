/* Assistente virtual do catálogo: respostas prontas + link para a vendedora no WhatsApp. */
(function () {
  "use strict";

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const limpo = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const NOME = LOJA.assistente || "Lis";
  const whats = (texto) =>
    LOJA.whatsapp ? `https://wa.me/${LOJA.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}` : "";

  /* ---------- Bonequinha (frasco de perfume) ---------- */
  const mascote = (id) => `
<svg class="lis" viewBox="0 0 80 96" aria-hidden="true">
  <defs>
    <linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbdde4"/><stop offset="1" stop-color="#e9a3b6"/>
    </linearGradient>
    <linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e6cf9c"/><stop offset="1" stop-color="#b8975a"/>
    </linearGradient>
  </defs>
  <g class="lis-brilhos" fill="#c9a96e">
    <path d="M62 6l1.6 4.2L68 12l-4.4 1.6L62 18l-1.6-4.4L56 12l4.4-1.8z"/>
    <path d="M17 10l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z"/>
  </g>
  <g class="lis-corpo">
    <path class="lis-braco" d="M64 58c7-1 11-6 10-13" fill="none" stroke="#e9a3b6" stroke-width="6" stroke-linecap="round"/>
    <path d="M16 60c-6 1-9 6-8 11" fill="none" stroke="#e9a3b6" stroke-width="6" stroke-linecap="round"/>
    <rect x="31" y="3" width="18" height="14" rx="3" fill="url(#${id}t)"/>
    <rect x="35" y="16" width="10" height="9" fill="#a8864a"/>
    <rect x="13" y="23" width="54" height="64" rx="19" fill="url(#${id}c)" stroke="#fff" stroke-width="2"/>
    <path d="M22 40c0-6 4-10 9-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <g class="lis-olhos" fill="#3a2c18">
      <ellipse cx="30" cy="52" rx="3.8" ry="4.8"/><ellipse cx="50" cy="52" rx="3.8" ry="4.8"/>
    </g>
    <circle cx="31.4" cy="50.2" r="1.3" fill="#fff"/><circle cx="51.4" cy="50.2" r="1.3" fill="#fff"/>
    <circle cx="23" cy="61" r="4" fill="#f08aa4" opacity=".45"/><circle cx="57" cy="61" r="4" fill="#f08aa4" opacity=".45"/>
    <path d="M34 62q6 6 12 0" fill="none" stroke="#3a2c18" stroke-width="2.2" stroke-linecap="round"/>
  </g>
</svg>`;

  /* ---------- Estrutura ---------- */
  const raiz = document.createElement("div");
  raiz.className = "assist";
  raiz.innerHTML = `
<div class="assist-balao" hidden>
  <button type="button" class="assist-balao-x" aria-label="Dispensar aviso">×</button>
  <p>Oi! Posso ajudar você a escolher?</p>
</div>
<button type="button" class="assist-botao" aria-expanded="false" aria-controls="assist-painel" aria-label="Abrir assistente virtual">${mascote("lb")}</button>
<section class="assist-painel" id="assist-painel" role="dialog" aria-label="Assistente virtual ${esc(NOME)}" hidden>
  <header class="assist-topo">
    <span class="assist-avatar">${mascote("lt")}</span>
    <p><strong>${esc(NOME)}</strong><small>assistente virtual · respostas automáticas</small></p>
    <button type="button" class="assist-fechar" aria-label="Fechar assistente">×</button>
  </header>
  <div class="assist-msgs" aria-live="polite"></div>
  <div class="assist-opcoes"></div>
  <form class="assist-form">
    <input type="text" maxlength="200" placeholder="Escreva sua dúvida…" aria-label="Escreva sua dúvida" autocomplete="off">
    <button type="submit" aria-label="Enviar">➜</button>
  </form>
</section>`;
  document.body.appendChild(raiz);

  const q = (s) => raiz.querySelector(s);
  const balao = q(".assist-balao"), botao = q(".assist-botao"), painel = q(".assist-painel");
  const msgs = q(".assist-msgs"), opcoes = q(".assist-opcoes"), form = q(".assist-form"), campo = form.querySelector("input");

  /* ---------- Produtos ---------- */
  const situacao = (p) => (p.emBreve ? "Em breve" : p.vendido ? "Vendido" : p.disponivel === false ? "Esgotado" : "");
  const disponiveis = () => PRODUTOS.filter((p) => !situacao(p));
  const preco = (p) => {
    const v = (p.tamanhos || []).map((t) => t.preco).filter((x) => typeof x === "number");
    return v.length ? brl.format(Math.min(...v)) : "consulte o valor";
  };
  const texto = (p) => {
    const n = p.notas || {};
    return limpo([p.nome, p.tipo, p.familia, p.genero, ...(n.topo || []), ...(n.coracao || []), ...(n.fundo || []), ...(p.ativos || [])].join(" "));
  };
  const cartoes = (lista) =>
    `<div class="assist-prods">${lista
      .map(
        (p) => `
<a class="assist-prod" href="#${esc(p.id)}">
  ${p.imagem ? `<img src="${esc(p.imagem)}" alt="" loading="lazy">` : `<span class="assist-prod-sem"></span>`}
  <span><strong>${esc(p.nome)}</strong><small>${esc(p.tipo || "")} · ${esc(situacao(p) || preco(p))}</small></span>
  <em>ver</em>
</a>`
      )
      .join("")}</div>`;
  const botaoWhats = (rotulo, mensagem) => {
    const link = whats(mensagem);
    return link ? `<a class="assist-whats" href="${esc(link)}" target="_blank" rel="noopener">${esc(rotulo)}</a>` : "";
  };
  // disponíveis primeiro; os demais aparecem com o aviso de situação
  const ordenar = (lista) => [...lista].sort((a, b) => Number(!!situacao(a)) - Number(!!situacao(b)));

  /* ---------- Conversa ---------- */
  const rolar = () => (msgs.scrollTop = msgs.scrollHeight);
  function falaCliente(t) {
    msgs.insertAdjacentHTML("beforeend", `<div class="msg cliente">${esc(t)}</div>`);
    rolar();
  }
  function falaLis(html, botoes) {
    opcoes.innerHTML = "";
    const espera = document.createElement("div");
    espera.className = "msg lisfala digitando";
    espera.innerHTML = "<i></i><i></i><i></i>";
    msgs.appendChild(espera);
    rolar();
    setTimeout(() => {
      espera.className = "msg lisfala";
      espera.innerHTML = html;
      const topo = espera.offsetTop - 10;
      opcoes.innerHTML = (botoes || INICIO)
        .map((b) => `<button type="button" data-acao="${esc(b[1])}">${esc(b[0])}</button>`)
        .join("");
      msgs.scrollTop = Math.min(topo, msgs.scrollHeight); // mostra o começo da resposta
    }, 550);
  }

  const INICIO = [
    ["Ver disponíveis", "disponiveis"],
    ["Me ajude a escolher", "escolher"],
    ["Preços", "precos"],
    ["O que é body splash?", "bodysplash"],
    ["Pagamento e entrega", "pagamento"],
    ["Falar com a vendedora", "vendedora"]
  ];
  const VOLTAR = [["Me ajude a escolher", "escolher"], ["Falar com a vendedora", "vendedora"], ["Voltar ao início", "inicio"]];
  // cada gosto: [rótulo, teste sobre o produto] — usa o caminho olfativo, não notas soltas
  const fam = (p) => limpo(p.familia);
  const fundo = (p) => limpo(((p.notas || {}).fundo || []).join(" "));
  const GOSTOS = {
    doce: ["Doce", (p) => /oriental|frutado/.test(fam(p)) || /praline|baunilha/.test(fundo(p))],
    floral: ["Floral", (p) => /floral/.test(fam(p))],
    fresco: ["Fresco e cítrico", (p) => /citric|aromatic/.test(fam(p))],
    amadeirado: ["Amadeirado", (p) => /amadeirad|ambar/.test(fam(p))],
    ele: ["Para ele", (p) => /masculino|unissex/.test(limpo(p.genero))],
    hidratante: ["Hidratante", (p) => /cream|hidratante/.test(limpo(p.tipo))]
  };

  const ACOES = {
    inicio: () =>
      falaLis(`Oi! Eu sou a <strong>${esc(NOME)}</strong>, assistente virtual da ${esc(LOJA.nome)}. Como posso ajudar?`, INICIO),
    disponiveis: () => {
      const d = disponiveis();
      falaLis(
        d.length
          ? `Hoje temos ${d.length === 1 ? "1 produto disponível" : d.length + " produtos disponíveis"}. Toque em um para ver as notas:${cartoes(d)}`
          : `No momento está tudo vendido. Fale com a vendedora para saber da próxima remessa.${botaoWhats("Chamar no WhatsApp", "Olá! Vi o catálogo e quero saber quando chegam novos produtos.")}`,
        VOLTAR
      );
    },
    precos: () => {
      const d = disponiveis();
      falaLis(
        `Os valores de hoje:<ul class="assist-lista">${d.map((p) => `<li><span>${esc(p.nome)}${p.tipo && p.tipo !== "Body Splash" ? " (" + esc(p.tipo) + ")" : ""}</span><strong>${esc(preco(p))}</strong></li>`).join("")}</ul>Todos têm 200 ml. Quer negociar? Fale direto com a vendedora.${botaoWhats("Negociar no WhatsApp", "Olá! Vi os preços no catálogo e quero negociar.")}`,
        VOLTAR
      );
    },
    escolher: () =>
      falaLis("Claro! Que tipo de cheiro você prefere?", [...Object.entries(GOSTOS).map(([k, v]) => [v[0], "gosto:" + k]), ["Voltar ao início", "inicio"]]),
    bodysplash: () =>
      falaLis(
        "Body splash é uma fragrância leve para o corpo todo. Tem menos concentração que um perfume, por isso é mais suave, ótima para o dia a dia e pode ser reaplicada ao longo do dia.",
        [["Como fazer durar mais?", "dicas"], ["Ver disponíveis", "disponiveis"], ["Voltar ao início", "inicio"]]
      ),
    dicas: () =>
      falaLis(
        `Três dicas para a fragrância durar mais:<ul class="assist-dicas"><li>Aplique logo após o banho, com a pele hidratada.</li><li>Borrife no pescoço, pulsos e atrás dos joelhos.</li><li>Use o hidratante da mesma linha antes do body splash.</li></ul>`,
        [["Ver hidratante", "gosto:hidratante"], ["Ver disponíveis", "disponiveis"], ["Voltar ao início", "inicio"]]
      ),
    pagamento: () =>
      falaLis(
        `${LOJA.pagamento ? "<strong>Pagamento:</strong> " + esc(LOJA.pagamento) + ".<br>" : ""}${LOJA.entrega ? "<strong>Entrega:</strong> " + esc(LOJA.entrega) + ".<br>" : ""}${!LOJA.pagamento && !LOJA.entrega ? "Pagamento e entrega são combinados direto com a vendedora, do jeito que ficar melhor para você." : ""}${botaoWhats("Combinar no WhatsApp", "Olá! Vi o catálogo e quero combinar pagamento e entrega.")}`,
        VOLTAR
      ),
    vendedora: () =>
      falaLis(
        `É só tocar no botão abaixo para conversar e negociar direto com a vendedora pelo WhatsApp.${botaoWhats("Abrir WhatsApp da vendedora", "Olá! Vi o catálogo e quero falar sobre os produtos.")}`,
        [["Ver disponíveis", "disponiveis"], ["Voltar ao início", "inicio"]]
      )
  };

  function gosto(chave) {
    const [rotulo, regra] = GOSTOS[chave];
    const achados = ordenar(PRODUTOS.filter(regra));
    if (!achados.length)
      return falaLis(`Ainda não tenho nada nessa linha no catálogo. Fale com a vendedora, ela pode conseguir para você.${botaoWhats("Pedir no WhatsApp", `Olá! Procuro uma opção "${rotulo}". Tem alguma?`)}`, VOLTAR);
    falaLis(`Para quem gosta de <strong>${esc(rotulo.toLowerCase())}</strong>, eu indicaria:${cartoes(achados)}`, [
      ["Outro tipo de cheiro", "escolher"],
      ["Falar com a vendedora", "vendedora"],
      ["Voltar ao início", "inicio"]
    ]);
  }

  function executar(acao) {
    if (acao.startsWith("gosto:")) return gosto(acao.slice(6));
    (ACOES[acao] || ACOES.inicio)();
  }

  /* ---------- Pergunta escrita ---------- */
  const PALAVRAS = [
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
    const t = limpo(pergunta);
    const porNome = PRODUTOS.filter((p) => t.includes(limpo(p.nome)));
    if (porNome.length) {
      const p = porNome[0];
      return falaLis(
        `Achei! Toque para ver as notas e os detalhes:${cartoes(ordenar(porNome))}${botaoWhats("Quero o " + p.nome, `Olá! Tenho interesse em: ${[p.tipo, p.nome].filter(Boolean).join(" ")} (${p.marca}).`)}`,
        VOLTAR
      );
    }
    const regra = PALAVRAS.find(([r]) => r.test(t));
    if (regra) return executar(regra[1]);
    const termos = t.split(/[^a-z0-9]+/).filter((x) => x.length >= 4);
    const porNota = PRODUTOS.filter((p) => termos.some((x) => texto(p).includes(x)));
    if (porNota.length) return falaLis(`Encontrei isso no catálogo:${cartoes(ordenar(porNota))}`, VOLTAR);
    falaLis(
      `Essa eu não sei responder, mas a vendedora sabe. Toque abaixo que sua pergunta já vai escrita no WhatsApp.${botaoWhats("Perguntar à vendedora", "Olá! Vi o catálogo e tenho uma dúvida: " + pergunta)}`,
      VOLTAR
    );
  }

  /* ---------- Abrir e fechar ---------- */
  let iniciou = false;
  function abrir() {
    balao.hidden = true;
    painel.hidden = false;
    raiz.classList.add("aberto");
    botao.setAttribute("aria-expanded", "true");
    botao.setAttribute("aria-label", "Fechar assistente virtual");
    if (!iniciou) {
      iniciou = true;
      ACOES.inicio();
    }
    try { sessionStorage.setItem("assist-visto", "1"); } catch (e) {}
  }
  function fechar() {
    painel.hidden = true;
    raiz.classList.remove("aberto");
    botao.setAttribute("aria-expanded", "false");
    botao.setAttribute("aria-label", "Abrir assistente virtual");
  }

  botao.addEventListener("click", () => (painel.hidden ? abrir() : fechar()));
  q(".assist-fechar").addEventListener("click", () => { fechar(); botao.focus(); });
  balao.querySelector("p").addEventListener("click", abrir);
  q(".assist-balao-x").addEventListener("click", () => {
    balao.hidden = true;
    try { sessionStorage.setItem("assist-visto", "1"); } catch (e) {}
  });
  opcoes.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-acao]");
    if (!b) return;
    falaCliente(b.textContent);
    executar(b.dataset.acao);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const t = campo.value.trim();
    if (!t) return;
    campo.value = "";
    falaCliente(t);
    responder(t);
  });
  msgs.addEventListener("click", (e) => {
    if (e.target.closest(".assist-prod")) fechar(); // a ficha do produto abre por cima
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !painel.hidden) { fechar(); botao.focus(); }
  });

  let visto = false;
  try { visto = sessionStorage.getItem("assist-visto") === "1"; } catch (e) {}
  if (!visto) setTimeout(() => { if (painel.hidden) balao.hidden = false; }, 2500);
})();
