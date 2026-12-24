/* Béca — assistente virtual do Cantinho da Béca: rig estilo Live2D em WebGL (v5: peças encaixadas sobre a
   imagem de referência). Respira, pisca, vira a cabeça e acompanha o cursor com os olhos, cabelo/saia/laços com
   física, mangas presas no ombro, cotovelo que dobra e animações por keyframes. Desenhada em <canvas>: o modo
   escuro forçado de alguns navegadores (Samsung Internet) não altera as cores dela.
   Uso:  const deb = Deb.criar(elemento, { altura: 420 });
         deb.estado("ola");   // parada | falando | pensando | ola | acenar | animada | obrigada | borrifar
         deb.falar(2500);     // fala por 2,5 s e volta a ficar parada */
(function () {
  'use strict';
  const PASTA = ((document.currentScript && document.currentScript.src) || '').replace(/js\/[^/]*$/, '') + 'beca/';
  const calmo = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let carga = null;
  function carrega(pasta) {   // rig.json + folha de peças (uma imagem só), fatiada em um canvas por peça
    if (carga) return carga;
    carga = fetch(pasta + 'rig.json').then(r => { if (!r.ok) throw new Error('rig.json'); return r.json(); }).then(rig => new Promise((ok, erro) => {
      const im = new Image();
      im.onload = () => {
        const IMG = {};
        for (const n in rig.atlas.rects) {
          const [x, y, w, h] = rig.atlas.rects[n], c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); IMG[n] = c;
        }
        ok({ rig, IMG });
      };
      im.onerror = erro; im.src = pasta + rig.atlas.arquivo;
    }));
    carga.catch(() => { carga = null; });
    return carga;
  }

  function criar(alvo, opc) {
  opc = opc || {};
  const raiz = document.createElement('div');
  raiz.className = 'deb deb5'; raiz.setAttribute('role', 'img'); raiz.setAttribute('aria-label', 'Béca, a assistente virtual');
  if (opc.altura) raiz.style.setProperty('--deb-h', opc.altura + 'px');
  const cv = document.createElement('canvas'); cv.className = 'deb-tela'; cv.setAttribute('aria-hidden', 'true');
  raiz.appendChild(cv); alvo.appendChild(raiz);
  let RIG = null, W = 880, H = 1520, HS = 1, BS = 1;
  let IMG = {}; const LAY = {};

  // ---------------- parâmetros (como no Cubism) ----------------
  const P = { angX: 0, angY: 0, angZ: 0, corpoZ: 0, resp: 0, olhoE: 1, olhoD: 1, gx: 0, gy: 0, fala: 0 };
  const mola = (k, d) => ({ x: 0, v: 0, k, d });
  const M = { cabelo: mola(30, 4.2), mecha: mola(24, 3.2), saia: mola(26, 3.8), laco: mola(40, 4), braco: mola(45, 6), pulo: mola(60, 7) };
  const passo = (m, alvo, dt) => { m.v += (-m.k * (m.x - alvo) - m.d * m.v) * dt; m.x += m.v * dt; };
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------------- estado / animações ----------------
  const PADRAO = { poseE: 'braco_solto', poseD: 'braco_perfume', par: '', objeto: '', angE: 0, angD: 0, dobE: 0, dobD: 0, olhos: 'normal', boca: 'sorriso',
    sobr: 'normal', sobrY: 0, cabZ: 0, cabY: 0, cabX: 0, pulo: 0, curva: 0, olharX: 0, olharY: 0, olharW: 0, fx: '' };
  const NUM = ['angE', 'angD', 'dobE', 'dobD', 'sobrY', 'cabZ', 'cabY', 'cabX', 'pulo', 'curva', 'olharX', 'olharY', 'olharW'];
  // keyframes inspirados nas folhas enviadas (tempos em segundos)
  const SEQ = {
    ola: { dur: 2.0, k: [
      { t: 0 },
      { t: 0.25, poseE: 'braco_acenando', angE: -8, olhos: 'feliz', boca: 'aberta', cabZ: 4, pulo: 14 },
      { t: 0.45, angE: 0, fx: 'aceno', pulo: 0 },
      { t: 1.45, fx: 'aceno', cabZ: 4 },
      { t: 1.65, fx: '', olhos: 'normal', boca: 'sorriso', angE: -6 },
      { t: 1.85, poseE: 'braco_solto', angE: 0, cabZ: 0 },
      { t: 2.0 }] },
    pensando: { dur: 0.5, fica: true, k: [
      { t: 0 },
      { t: 0.25, par: 'bracos_pensativa', boca: 'o', olharX: 0.5, olharY: -0.7, olharW: 1, cabZ: -6, cabX: -4 },
      { t: 0.5, olharX: 0.5, olharY: -0.7, olharW: 1, cabZ: -6, cabX: -4 }] },
    borrifar: { dur: 2.8, k: [
      { t: 0 },
      { t: 0.4, angD: 6, dobD: 8, cabZ: 4, olharX: 0.7, olharY: 0.2, olharW: 0.7 },
      { t: 0.65, olhos: 'fechado', fx: 'nevoa', cabZ: 6 },
      { t: 1.5, fx: '', olhos: 'feliz', boca: 'aberta' },
      { t: 1.9, fx: 'brilhos' },
      { t: 2.4, angD: 0, dobD: 0, cabZ: 0, olharW: 0, fx: '', olhos: 'normal', boca: 'sorriso' },
      { t: 2.8 }] },
    acenar: { dur: 3.0, k: [
      { t: 0 },
      { t: 0.35, poseE: 'braco_acenando', angE: -10, boca: 'aberta', olhos: 'normal', cabZ: 2 },
      { t: 0.6, angE: 0, fx: 'aceno', cabZ: 4 },
      { t: 2.2, angE: 0, fx: 'aceno', cabZ: 4 },
      { t: 2.5, angE: -8, fx: '', boca: 'sorriso', cabZ: 1 },
      { t: 2.8, poseE: 'braco_solto', angE: 0, cabZ: 0 },
      { t: 3.0 }] },
    empolgada: { dur: 3.4, k: [
      { t: 0 },
      { t: 0.3, poseE: 'braco_acenando', angE: -6, boca: 'aberta', pulo: -14, curva: 0.15, olhos: 'feliz2' },
      { t: 0.55, poseE: 'braco_paz', angE: 6, pulo: 70, curva: 0, olhos: 'estrela', fx: 'estrelas', cabZ: -5 },
      { t: 0.85, pulo: 80, angE: 2 },
      { t: 1.15, pulo: 0, curva: 0.2, fx: 'estrelas confete', cabZ: 3 },
      { t: 1.35, curva: 0, pulo: 0 },
      { t: 2.6, fx: 'estrelas confete', olhos: 'estrela', boca: 'aberta', angE: 0, cabZ: 3 },
      { t: 2.9, fx: '', olhos: 'normal', boca: 'sorriso', poseE: 'braco_paz', cabZ: 0 },
      { t: 3.2, poseE: 'braco_solto' },
      { t: 3.4 }] },
    pensativa: { dur: 4.6, k: [
      { t: 0 },
      { t: 0.35, par: 'bracos_pensativa', boca: 'o', sobr: 'triste', olharX: 0.5, olharY: -0.7, olharW: 1, cabZ: -6, cabX: -4 },
      { t: 0.9, cabZ: -8, fx: 'balao' },
      { t: 3.0, cabZ: -8, fx: 'balao', boca: 'lado' },
      { t: 3.2, boca: 'aberta', sobr: 'normal', olharX: 0, olharY: -0.2, olhos: 'normal', cabZ: 4, cabX: 0, fx: 'ideia' },
      { t: 4.1, olharW: 0, fx: 'ideia', boca: 'sorriso', cabZ: 2 },
      { t: 4.4, par: '', fx: '', cabZ: 0 },
      { t: 4.6 }] },
    agradecer: { dur: 3.8, k: [
      { t: 0 },
      { t: 0.35, par: 'bracos_juntos', olhos: 'feliz', boca: 'sorriso', cabZ: 3 },
      { t: 0.9, olhos: 'fechado', curva: 0.6, cabY: 26, olharY: 0.8, olharW: 1, cabZ: 0 },
      { t: 1.6, curva: 1, cabY: 40, fx: 'brilhos' },
      { t: 2.3, curva: 1, cabY: 40, fx: 'brilhos' },
      { t: 2.9, curva: 0, cabY: 0, olharW: 0, olhos: 'feliz', fx: '' },
      { t: 3.5, olhos: 'normal', par: '', objeto: '' },
      { t: 3.8 }] }
  };
  let seq = null, seqT = 0, expr = 'normal', exprAte = 0;
  function estado() {
    const s = Object.assign({}, PADRAO);
    if (!seq) return s;
    const ks = SEQ[seq].k; let a = ks[0], b = ks[ks.length - 1];
    // discretos: último key <= t ; numéricos: interpola entre os keys que definem o campo
    for (const k of ks) { if (k.t > seqT) break; for (const f in k) if (f !== 't' && !NUM.includes(f)) s[f] = k[f]; }
    for (const f of NUM) {
      let k0 = { t: 0, v: PADRAO[f] }, k1 = null;
      for (const k of ks) { const v = f in k ? k[f] : null; if (k.t <= seqT) { if (v != null) k0 = { t: k.t, v }; } else if (v != null || k === ks[ks.length - 1]) { k1 = { t: k.t, v: v != null ? v : PADRAO[f] }; break; } }
      if (!k1) { s[f] = k0.v; continue; }
      const u = ss(0, 1, (seqT - k0.t) / Math.max(1e-3, k1.t - k0.t)); s[f] = lerp(k0.v, k1.v, u);
    }
    return s;
  }
  function tocar(nome, t0) { seq = nome; seqT = t0 || 0; marca(); }
  function marca() {}

  // ---------------- geometria ----------------
  let CAB = null, ROSTO = null, PESC = null, CINT = 0, QUAD = 0, PES = null, OLHO = {}, LACO = {};
  const mul = (m, x, y) => [m[0][0] * x + m[0][1] * y + m[0][2], m[1][0] * x + m[1][1] * y + m[1][2]];
  const rotA = (a, px, py) => { const c = Math.cos(a), s = Math.sin(a); return (x, y) => [px + c * (x - px) + s * (y - py), py - s * (x - px) + c * (y - py)]; };

  // corpo: respiração, reverência (tronco dobra), pulo, saia
  let S = PADRAO, pul = 0;
  function defCorpo(x, y, semSaia) {
    const r = P.resp, sup = ss(CINT + 40 * BS, CINT - 260 * BS, y);
    let dx = (x - ROSTO.x) * r * 0.008 * sup, dy = -r * 3.2 * BS * sup;
    if (S.curva > 0 && y < CINT + 30 * BS) { const k = ss(CINT + 30 * BS, CINT - 200 * BS, y); dy += (CINT - y) * 0.07 * S.curva * k + 8 * BS * S.curva * k; dx += (x - ROSTO.x) * 0.02 * S.curva * k; }
    if (y > QUAD && !semSaia) { const t = Math.min(1, (y - QUAD) / (200 * BS)); const lado = (x - ROSTO.x) / (260 * BS); dx += M.saia.x * BS * t * t + lado * Math.max(0, -M.pulo.x) * 0.03 * t; }
    const a = P.corpoZ * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const X = x + dx - PES.x, Y = y + dy - PES.y;
    return [PES.x + c * X - s * Y, PES.y + s * X + c * Y - pul];
  }
  // cabeça presa ao pescoço do corpo; inclinação, reverência e giro
  function baseCabeca(x, y) {
    const n = defCorpo(PESC.x, PESC.y), a = (P.angZ) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const X = x - PESC.x + S.cabX * HS, Y = y - PESC.y + S.cabY * HS * 0.35;
    const k = 1 - S.curva * 0.04;
    return [n[0] + c * X - s * Y * k, n[1] + s * X + c * Y * k + S.cabY * HS * 0.65];
  }
  function giro(prof) {
    const ax = P.angX / 30, ay = P.angY / 30;
    return (x, y) => baseCabeca(x + ax * 15 * HS * prof, y + ay * 10 * HS * prof);
  }
  function defRosto(x, y) {
    const ax = P.angX / 30, ay = P.angY / 30, qx = (x - ROSTO.x) / (170 * HS), qy = (y - ROSTO.y) / (200 * HS), f = Math.max(0, 1 - qx * qx - qy * qy);
    return baseCabeca(x + ax * HS * (9 * f * f + 2) - ax * HS * 4 * qx * Math.max(0, 1 - Math.abs(qy)), y + ay * HS * (7 * f * f + 2));
  }
  function defCabeloTras(x, y) {
    const baixo = ss(CAB.y + 150 * HS, CAB.y + 430 * HS, y);
    return giro(-0.45)(x + M.cabelo.x * HS * baixo * 1.2, y + Math.abs(M.cabelo.x) * 0.1 * baixo);
  }
  function defMecha(lado) {
    return (x, y) => { const b = ss(CAB.y + 60 * HS, CAB.y + 330 * HS, y); return giro(0.25)(x + M.mecha.x * HS * b * b * 1.3 * (lado === 'esq' ? 1 : 0.9), y); };
  }
  function defFranja(x, y) { const b = ss(CAB.y + 120 * HS, CAB.y + 300 * HS, y); return giro(0.6)(x + M.cabelo.x * HS * 0.25 * b, y); }
  function defLaco(lado) {
    const c = LACO[lado]; const a = M.laco.x * 0.012 * (lado === 'esq' ? 1 : -1);
    return (x, y) => { const p = rotA(a, c[0], c[1] - 20 * HS)(x, y); return giro(0.35)(p[0], p[1]); };
  }

  // ---------------- WebGL ----------------
  let gl = null, prog, loc = {}, bufP, bufU, bufI, ctx2 = null;
  function initGL() {
    const op = { premultipliedAlpha: true, antialias: true, stencil: true, alpha: true };
    gl = cv.getContext('webgl2', op) || cv.getContext('webgl', op);
    if (!gl) return false;
    const vs = 'attribute vec2 p;attribute vec2 u;uniform vec2 S;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0.,1.);}';
    const fs = 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float a;uniform float c;void main(){vec4 k=texture2D(t,v);if(k.a<c)discard;gl_FragColor=k*a;}';
    const sh = (tp, src) => { const s = gl.createShader(tp); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(prog);
    for (const n of ['p', 'u']) loc[n] = gl.getAttribLocation(prog, n);
    for (const n of ['S', 'a', 'c', 't']) loc[n] = gl.getUniformLocation(prog, n);
    bufP = gl.createBuffer(); bufU = gl.createBuffer(); bufI = gl.createBuffer();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.uniform1f(loc.c, -1);
    return true;
  }
  function textura(img) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    const pot = n => (n & (n - 1)) === 0, gl2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (gl2 || (pot(img.width) && pot(img.height))) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }
  const MALHA = {};
  function malha(nome, cols, lins) {
    const n = (cols + 1) * (lins + 1), uv = new Float32Array(n * 2), idx = new Uint16Array(cols * lins * 6); let k = 0;
    for (let j = 0; j <= lins; j++) for (let i = 0; i <= cols; i++) { uv[k++] = i / cols; uv[k++] = j / lins; }
    k = 0;
    for (let j = 0; j < lins; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1; idx.set([a, b, c, b, d, c], k); k += 6; }
    return { cols, lins, uv, idx, pos: new Float32Array(n * 2), tex: gl ? textura(IMG[nome]) : null };
  }
  // desenha a imagem "nome" com matriz m (imagem->palco) passando cada vértice pela deformação def
  function desenha(nome, m, def, alfa, corte) {
    const L = LAY[nome] || {}, img = IMG[nome]; if (!img) return;
    const w = img.width, h = img.height;
    if (!gl) return desenha2D(img, m, def, alfa);
    let g = MALHA[nome]; if (!g) { const gg = L.malha || [2, 2]; g = MALHA[nome] = malha(nome, gg[0], gg[1]); }
    let k = 0;
    for (let j = 0; j <= g.lins; j++) for (let i = 0; i <= g.cols; i++) {
      const s = mul(m, w * i / g.cols, h * j / g.lins), p = def(s[0], s[1]); g.pos[k++] = p[0]; g.pos[k++] = p[1];
    }
    gl.bindTexture(gl.TEXTURE_2D, g.tex);
    gl.uniform1f(loc.a, alfa == null ? 1 : alfa); gl.uniform1f(loc.c, corte == null ? -1 : corte);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufP); gl.bufferData(gl.ARRAY_BUFFER, g.pos, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(loc.p); gl.vertexAttribPointer(loc.p, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufU); gl.bufferData(gl.ARRAY_BUFFER, g.uv, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc.u); gl.vertexAttribPointer(loc.u, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.idx, gl.STATIC_DRAW);
    gl.drawElements(gl.TRIANGLES, g.idx.length, gl.UNSIGNED_SHORT, 0);
  }
  // reserva sem WebGL: cada camada vira um quadrilátero rígido (sem deformar a malha)
  let ESC = 1;
  function desenha2D(img, m, def, alfa) {
    const w = img.width, h = img.height, a = def(...mul(m, 0, 0)), b = def(...mul(m, w, 0)), c = def(...mul(m, 0, h));
    ctx2.save(); ctx2.globalAlpha = alfa == null ? 1 : alfa;
    ctx2.setTransform((b[0] - a[0]) / w * ESC, (b[1] - a[1]) / w * ESC, (c[0] - a[0]) / h * ESC, (c[1] - a[1]) / h * ESC, a[0] * ESC, a[1] * ESC);
    ctx2.drawImage(img, 0, 0); ctx2.restore();
  }
  function camada(nome, def, alfa) { const L = LAY[nome]; if (L) desenha(nome, L.M, def, alfa); }

  // ---------------- olhos ----------------
  function olho(lado, ab, def) {
    const o = OLHO[lado];
    const tipo = S.olhos === 'piscadinha' ? (lado === 'dir' ? 'feliz' : 'normal') : S.olhos;
    const sob = (S.sobr === 'triste' ? 'sobrancelha_triste_' : 'sobrancelha_') + lado;
    const yS = (S.sobrY + (tipo === 'surpresa' ? -8 : 0) + (S.sobr === 'triste' ? -3 : 0) + (1 - ab) * 4) * HS;
    if (tipo === 'feliz' || tipo === 'feliz2' || tipo === 'fechado' || ab < 0.28) {
      let n = (tipo === 'feliz' ? 'olho_feliz_' : tipo === 'feliz2' ? 'olho_feliz2_' : 'olho_fechado_') + lado;
      if (!LAY[n]) n = 'olho_feliz_' + lado;
      camada(n, def);
    } else {
      const yb = o.yb, sq = (x, y) => def(x, yb - (yb - y) * ab);
      const ir = (tipo === 'estrela' ? 'iris_dourada_' : 'iris_rosa_') + lado;
      const gx = P.gx * 7 * HS, gy = P.gy * 5 * HS;
      if (gl) {
        desenha('branco_' + lado, LAY['branco_' + lado].M, sq);
        gl.enable(gl.STENCIL_TEST); gl.clear(gl.STENCIL_BUFFER_BIT);
        gl.stencilFunc(gl.ALWAYS, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.colorMask(false, false, false, false);
        desenha('branco_' + lado, LAY['branco_' + lado].M, sq, 1, 0.5);
        gl.colorMask(true, true, true, true); gl.stencilFunc(gl.EQUAL, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
        desenha(ir, LAY[ir].M, (x, y) => sq(x + gx, y + gy));
        gl.disable(gl.STENCIL_TEST);
      } else {
        camada('branco_' + lado, sq); desenha(ir, LAY[ir].M, (x, y) => sq(x + gx * 0.5, y + gy * 0.5));
      }
      const desce = (1 - ab) * o.desce;
      camada('cilios_' + lado, (x, y) => def(x, y + desce));
      camada('vinco_' + lado, (x, y) => def(x, y + desce * 0.4));
    }
    camada(sob, (x, y) => def(x, y + yS));
  }

  // ---------------- efeitos (texturas geradas) ----------------
  const FX = {};
  function geraFX() {
    const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
    const cores = ['#f7a1c0', '#ffd36e', '#9fd8f0', '#b9e3a5', '#c9a7f2', '#ffffff'];
    cores.forEach((cor, i) => { FX['confete' + i] = mk(18, 10, (g, w, h) => { g.fillStyle = cor; g.strokeStyle = 'rgba(160,80,110,.35)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(1, 1, w - 2, h - 2, 3) : g.rect(1, 1, w - 2, h - 2); g.fill(); g.stroke(); }); });
    FX.coracao = mk(48, 44, (g) => { g.fillStyle = '#f48fb1'; g.strokeStyle = '#b04a72'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(24, 40); g.bezierCurveTo(2, 26, 2, 6, 14, 5); g.bezierCurveTo(20, 4, 24, 10, 24, 13); g.bezierCurveTo(24, 10, 28, 4, 34, 5); g.bezierCurveTo(46, 6, 46, 26, 24, 40); g.fill(); g.stroke(); });
    FX.balao = mk(300, 250, (g) => {
      g.fillStyle = '#fff'; g.strokeStyle = '#c77f9b'; g.lineWidth = 4;
      const nuvem = (cx, cy, rx, ry) => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; g.moveTo(x + 28, y); g.arc(x, y, 28, 0, Math.PI * 2); } };
      g.beginPath(); g.ellipse(170, 100, 118, 82, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.arc(60, 205, 18, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.arc(28, 238, 10, 0, Math.PI * 2); g.fill(); g.stroke();
      void nuvem;
    });
    FX.ideia = mk(90, 90, (g) => { g.strokeStyle = '#f2b544'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5; g.beginPath(); g.moveTo(45 + Math.cos(a) * 18, 80 + Math.sin(a) * 18); g.lineTo(45 + Math.cos(a) * 42, 80 + Math.sin(a) * 42); g.stroke(); } });
    FX.nevoa = mk(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(236,120,170,.95)'); r.addColorStop(.4, 'rgba(244,160,200,.65)'); r.addColorStop(1, 'rgba(250,200,225,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    for (const k in FX) { IMG['fx_' + k] = FX[k]; }
  }
  function quad(nome, x, y, w, h, ang, alfa) {
    const img = IMG[nome]; if (!img) return;
    const sx = w / img.width, sy = h / img.height, c = Math.cos(ang || 0), s = Math.sin(ang || 0);
    const m = [[c * sx, -s * sy, x - (c * w / 2 - s * h / 2)], [s * sx, c * sy, y - (s * w / 2 + c * h / 2)]];
    desenha(nome, m, (a, b) => [a, b], alfa);
  }
  const confs = [], nevoas = []; let emite = 0;
  function efeitos(dt) {
    const f = S.fx || '', cab = baseCabeca(ROSTO.x, CAB.y);
    if (f.includes('nevoa') && !calmo && RIG.bracos.braco_perfume_dir.bico) {
      emite -= dt;
      if (emite <= 0) { emite = 0.03; const b = noBraco('dir', RIG.bracos.braco_perfume_dir.bico); for (let i = 0; i < 3; i++) nevoas.push({ x: b[0], y: b[1], vx: -(170 + Math.random() * 200) * BS, vy: (-60 + Math.random() * 80) * BS, v: 1, s: 18 + Math.random() * 14 }); }
    }
    for (let i = nevoas.length - 1; i >= 0; i--) {
      const p = nevoas[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.6; p.vy -= 25 * dt; p.v -= dt * 1.1; p.s += dt * 80;
      if (p.v <= 0) nevoas.splice(i, 1); else quad('fx_nevoa', p.x, p.y, p.s * BS, p.s * BS, 0, Math.min(1, p.v * 1.2) * 0.9);
    }
    if (calmo) confs.length = 0;
    if (f.includes('confete') && !calmo) { if (confs.length < 70 && Math.random() < 0.9) for (let i = 0; i < 3; i++) confs.push({ x: Math.random() * W, y: -20 - Math.random() * 60, vx: (Math.random() - 0.5) * 60, vy: 120 + Math.random() * 140, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, c: (Math.random() * 6) | 0, v: 1 }); }
    for (let i = confs.length - 1; i >= 0; i--) { const p = confs[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.vx += Math.sin(T * 3 + i) * 20 * dt; if (!f.includes('confete')) p.v -= dt * 1.5; if (p.y > H * 0.75 || p.v <= 0) confs.splice(i, 1); else quad('fx_confete' + p.c, p.x, p.y, 18, 10, p.r, Math.min(1, p.v)); }
    if (f.includes('estrelas') || f.includes('brilhos')) {
      const pts = f.includes('estrelas') ? [[-200, 40, 1], [210, 10, 0.8], [-150, -60, 0.6], [180, 160, 0.7]] : [[-190, 120, 0.8], [200, 90, 0.7], [0, -90, 0.6]];
      pts.forEach((p, i) => { const tw = 0.55 + 0.45 * Math.sin(T * 6 + i * 2.1); quad(i % 2 ? 'brilho_p' : 'brilho_g', cab[0] + p[0] * HS, cab[1] + p[1] * HS + Math.sin(T * 2 + i) * 6, (60 * p[2] * tw + 20) * HS, (74 * p[2] * tw + 24) * HS, 0, tw); });
    }
    if (f.includes('estrelas')) for (let i = 0; i < 3; i++) { const u = ((T * 0.7 + i / 3) % 1); quad('fx_coracao', cab[0] + (190 + Math.sin(i * 7) * 50) * HS + Math.sin(T * 3 + i) * 10, cab[1] + (150 - u * 160) * HS, 40 * HS, 37 * HS, Math.sin(T * 2 + i) * 0.3, 1 - u); }
    if (f.includes('balao')) {
      const e = Math.min(1, seqT - 0.9 > 0 ? (seqT - 0.9) * 3 : 0), bx = cab[0] + 210 * HS, by = cab[1] - (10 + (1 - e) * 20) * HS;
      quad('fx_balao', bx, by, 300 * HS * (0.6 + 0.4 * e), 250 * HS * (0.6 + 0.4 * e), 0, e);
      quad('perfume', bx + 20 * HS, by - 30 * HS + Math.sin(T * 3) * 4, 100 * HS * e, 116 * HS * e, Math.sin(T * 2) * 0.08, e);
    }
    if (f.includes('ideia')) { const e = 0.6 + 0.4 * Math.sin(T * 10); quad('fx_ideia', cab[0] + 170 * HS, cab[1] - 10 * HS, 90 * HS, 90 * HS, 0.2, e); quad('brilho_g', cab[0] + 235 * HS, cab[1] + 40 * HS, 50 * HS, 62 * HS, 0, e); }
    if (f.includes('aceno')) { /* linhas de movimento junto à mão */ }
  }

  // ---------------- braços (braço atrás do corpete, manga por cima; par = os dois braços numa peça) ----------------
  function angBraco(lado) {
    const pose = lado === 'esq' ? S.poseE : S.poseD;
    let ang = (lado === 'esq' ? S.angE : S.angD) + M.braco.x * (lado === 'esq' ? 1 : -1) * 3;
    if ((S.fx || '').includes('aceno') && pose === 'braco_acenando') ang += Math.sin(seqT * 10 - 0.9) * 2.5;
    if (pose === 'braco_perfume') ang += Math.sin(T * 1.6) * 1.5;
    return ang;
  }
  // dobra do cotovelo (antebraço gira em torno do cotovelo): aceno e "paz"
  function dobra(lado, pose) {
    let d = lado === 'esq' ? S.dobE : S.dobD;
    if (pose === 'braco_acenando' && (S.fx || '').includes('aceno')) d += Math.sin(seqT * 10) * 16;
    if (pose === 'braco_paz') d += Math.sin(T * 7) * 4;
    return d;
  }
  function noBraco(lado, p) {
    const pose = lado === 'esq' ? S.poseE : S.poseD, B = RIG.bracos[pose + '_' + lado]; if (!B || S.par) return p;
    const pv = RIG.mangas[lado].pivo, sh = desloc(pv), D = B.dobra, db = D ? dobra(lado, pose) * Math.PI / 180 : 0;
    let x = p[0], y = p[1];
    if (db) { const w = ss(-D.r, D.r, (x - D.E[0]) * D.n[0] + (y - D.E[1]) * D.n[1]); const q = rotA(db * w, D.E[0], D.E[1])(x, y); x = q[0]; y = q[1]; }
    const q = rotA(angBraco(lado) * Math.PI / 180, pv[0], pv[1])(x, y); return [q[0] + sh[0], q[1] + sh[1]];
  }
  function desloc(pv) { const o = defCorpo(pv[0], pv[1]); return [o[0] - pv[0], o[1] - pv[1]]; }
  function braco(lado) {
    if (S.par && RIG.pares[S.par]) return;
    const pose = lado === 'esq' ? S.poseE : S.poseD, nome = pose + '_' + lado, B = RIG.bracos[nome]; if (!B) return;
    const pv = RIG.mangas[lado].pivo, sh = desloc(pv), g = rotA(angBraco(lado) * Math.PI / 180, pv[0], pv[1]);
    const D = B.dobra, db = D ? dobra(lado, pose) * Math.PI / 180 : 0;
    desenha(nome, B.M, (x, y) => {
      if (db) { const w = ss(-D.r, D.r, (x - D.E[0]) * D.n[0] + (y - D.E[1]) * D.n[1]); const q = rotA(db * w, D.E[0], D.E[1])(x, y); x = q[0]; y = q[1]; }
      const p = g(x, y); return [p[0] + sh[0], p[1] + sh[1]];
    });
  }
  function par() {
    const Q = S.par && RIG.pares[S.par]; if (!Q) return;
    desenha(S.par, Q.M, defCorpo);
    if (S.objeto === 'perfume') {
      // frasco seguro pelas duas mãos: na frente dos antebraços, atrás das mãos
      const m = defCorpo(Q.mao[0], Q.mao[1]), im = IMG.perfume, pw = 118 * BS, ph = pw * im.height / im.width;
      quad('perfume', m[0] + 2 * BS, m[1] - ph * 0.36, pw, ph, Math.sin(T * 2) * 0.03, 1);
      if (Q.maos) desenha(Q.maos, Q.M, defCorpo);
    }
  }
  function manga(lado) {
    const MG = RIG.mangas[lado], pv = MG.pivo, sh = desloc(pv), Q = S.par && RIG.pares[S.par];
    const pose = lado === 'esq' ? S.poseE : S.poseD, B = RIG.bracos[pose + '_' + lado];
    const ang = Q ? Q.theta[lado] : angBraco(lado) + (B ? B.theta : 0);
    // manga presa no ombro: a costura fica, o punho acompanha o braço (par: gira inteira para cobrir o ombro)
    const ex = MG.eixo[0] - pv[0], ey = MG.eixo[1] - pv[1], L2 = ex * ex + ey * ey, a = ang * Math.PI / 180;
    desenha('manga_' + lado, MG.M, (x, y) => {
      const w = Q ? 1 : 0.12 + 0.88 * ss(0.05, 0.95, ((x - pv[0]) * ex + (y - pv[1]) * ey) / L2);
      const p = rotA(a * w, pv[0], pv[1])(x, y); return [p[0] + sh[0], p[1] + sh[1]];
    });
  }

  // ---------------- quadro ----------------
  let T = 0, tAnt = 0, angAnt = 0, piscaEm = 1.5, piscaT = -1, alvoX = 0, alvoY = 0, toque = -1e9, falaT = 0;
  function quadro(agora) {
    if (!vivo) return;
    if (pausado) { laco = false; return; }      // minimizada: não gasta bateria desenhando
    const ocupado = seq || falando || falaT > 0 || confs.length || nevoas.length || trocaT < 0.4 || agora - toque < 1500;
    if (perdido || (!ocupado && tAnt && agora - tAnt < 31)) { requestAnimationFrame(quadro); return; }   // parada: ~30 quadros/s
    const dt = Math.min(0.05, tAnt ? (agora - tAnt) / 1000 : 0.016); tAnt = agora; T += dt;
    if (seq) { seqT += dt; if (seqT >= SEQ[seq].dur) { if (SEQ[seq].fica) seqT = SEQ[seq].dur; else { seq = null; if (estadoAtual !== 'falando') muda('parada'); } } }
    S = estado();
    if (trocaT < 0.4) { const u = ss(0, 0.4, trocaT); for (const f of NUM) S[f] = lerp(Sv[f], S[f], u); trocaT += dt; }
    Sult = S;
    if (!seq && expr !== 'normal') {
      if (expr === 'feliz') { S.olhos = 'feliz'; S.boca = 'aberta'; S.fx = 'brilhos'; }
      if (expr === 'piscadinha') { S.olhos = 'piscadinha'; S.boca = 'sorriso'; S.cabZ = 5; }
      if (expr === 'surpresa') { S.olhos = 'surpresa'; S.boca = 'o'; S.sobrY = -6; }
      if (exprAte && T > exprAte) { expr = 'normal'; exprAte = 0; marca(); }
    }
    // olhar/cabeça: segue o ponteiro; parado, passeia devagar
    let ax = alvoX, ay = alvoY;
    if (agora - toque > 3500) { ax = Math.sin(T * 0.37) * 10 + Math.sin(T * 0.91) * 4; ay = Math.sin(T * 0.53) * 5 - 2; }
    if (S.olharW > 0) { ax = lerp(ax, S.olharX * 30, S.olharW); ay = lerp(ay, S.olharY * 30, S.olharW); }
    P.angX += (ax - P.angX) * Math.min(1, dt * 4); P.angY += (ay - P.angY) * Math.min(1, dt * 4);
    P.gx += (ax / 30 - P.gx) * Math.min(1, dt * 9); P.gy += (ay / 30 - P.gy) * Math.min(1, dt * 9);
    P.angZ = -P.angX * 0.12 + Math.sin(T * 0.8) * 1.0 + S.cabZ;
    P.corpoZ = P.angX * 0.035 + Math.sin(T * 0.6) * 0.3;
    P.resp = (Math.sin(T * 2.1) + 1) / 2;
    // piscar
    piscaEm -= dt; if (piscaEm < 0 && piscaT < 0) { piscaT = 0; piscaEm = 2 + Math.random() * 3.5; }
    let ab = 1; if (piscaT >= 0) { piscaT += dt; const u = piscaT / 0.18; ab = u < 1 ? Math.abs(1 - 2 * u) : 1; if (u >= 1) piscaT = -1; }
    if (S.olhos === 'surpresa') ab = Math.min(1, ab * 1.0);
    P.olhoE = P.olhoD = ab;
    // falar: boca alterna
    if (falando || falaT > 0) { falaT -= dt; const v = (Math.sin(T * 16) * 0.5 + 0.5) * (0.6 + 0.4 * Math.sin(T * 5.1)); S.boca = v > 0.6 ? 'aberta' : v > 0.3 ? 'o' : 'sorriso'; }
    // física
    const vel = (P.angX - angAnt) / Math.max(dt, 1e-3); angAnt = P.angX;
    passo(M.pulo, S.pulo, dt); pul = M.pulo.x;
    passo(M.cabelo, -P.angZ * 1.6 - vel * 0.25 + Math.sin(T * 1.3) * 2 + M.pulo.v * 0.0, dt);
    passo(M.mecha, -P.angZ * 2.2 - vel * 0.35 + Math.sin(T * 1.1 + 1) * 2.5, dt);
    passo(M.saia, -P.corpoZ * 8 + Math.sin(T * 1.05) * 1.6 - M.pulo.v * 0.03, dt);
    passo(M.laco, -vel * 0.3 + M.pulo.v * 0.08 + Math.sin(T * 1.7) * 2, dt);
    passo(M.braco, -vel * 0.004 + M.pulo.v * 0.0012, dt);
    desenhaTudo(dt);
    if (!pintou) { pintou = true; raiz.classList.add('deb--pronta'); }
    // parada: de tempos em tempos borrifa o perfume sozinha (como a Béca antiga)
    if (estadoAtual === 'parada' && !seq && !calmo && opc.borrifaSozinha !== false && T > proxBorrifo) { tocar('borrifar'); proxBorrifo = T + 16 + Math.random() * 10; }
    requestAnimationFrame(quadro);
  }
  function desenhaTudo(dt) {
    if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); }
    else { ctx2.setTransform(1, 0, 0, 1, 0, 0); ctx2.clearRect(0, 0, cv.width, cv.height); }
    const dRosto = giro(0.7), olhoDef = { esq: giro(0.75), dir: giro(0.75) };
    for (const c of RIG.camadas) {
      const n = c.nome, g = c.grupo;
      if (n === '#braco_esq') { braco('esq'); continue; }
      if (n === '#braco_dir') { braco('dir'); continue; }
      if (n === '#par') { par(); continue; }
      if (n === '#manga_esq') { manga('esq'); continue; }
      if (n === '#manga_dir') { manga('dir'); continue; }
      if (g === 'olho_esq' || g === 'olho_dir' || g === 'sobr_esq' || g === 'sobr_dir') {
        if (n === 'branco_esq') olho('esq', P.olhoE, olhoDef.esq);
        if (n === 'branco_dir') olho('dir', P.olhoD, olhoDef.dir);
        continue;
      }
      if (g === 'boca') { if (n === 'boca_' + S.boca) camada(n, giro(0.85)); continue; }
      if (n === 'nariz') { camada(n, giro(1.0)); continue; }
      if (n === 'cabelo_tras') camada(n, defCabeloTras);
      else if (n === 'pescoco') camada(n, (x, y) => { const t = ss(PESC.y + 30 * HS, PESC.y - 40 * HS, y); const a = defCorpo(x, y), b = baseCabeca(x, y); return [lerp(a[0], b[0], t * 0.6), lerp(a[1], b[1], t * 0.6)]; });
      else if (n === 'saia' || n === 'corpete' || n === 'forro_mangas' || n === 'corpo') camada(n, defCorpo);
      else if (n === 'perna_esq' || n === 'perna_dir') camada(n, (x, y) => defCorpo(x, y, true));
      else if (n === 'rosto') camada(n, defRosto);
      else if (n === 'mecha_esq' || n === 'mecha_dir') camada(n, defMecha(n.slice(-3)));
      else if (n === 'franja') camada(n, defFranja);
      else if (n === 'touca') camada(n, giro(0.4));
      else if (n === 'laco_esq' || n === 'laco_dir') camada(n, defLaco(n.slice(-3)));
      else if (!c.oculto) camada(n, giro(0.5));
    }
    void dRosto;
    efeitos(dt);
  }

  // ---------------- entrada ----------------
  function ajusta() {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(cv.clientWidth * r); cv.height = Math.round(cv.clientWidth * r * H / W); ESC = cv.width / W;
    if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(loc.S, W, H); }
  }
  addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const fx = r.left + r.width * ROSTO.x / W, fy = r.top + r.height * ROSTO.y / H;
    alvoX = Math.max(-1, Math.min(1, (e.clientX - fx) / (r.width * 0.8))) * 30;
    alvoY = Math.max(-1, Math.min(1, (e.clientY - fy) / (r.height * 0.45))) * 30;
    toque = performance.now();
  });

  // ---------------- carga ----------------
  let okPronto; const pronto = new Promise(ok => { okPronto = ok; });
  carrega(opc.pasta || PASTA).then(d => {
    if (!vivo) return;
    RIG = d.rig; W = RIG.W; H = RIG.H; IMG = Object.assign({}, d.IMG);
    for (const c of RIG.camadas) if (c.M) LAY[c.nome] = c;
    for (const k in RIG.bracos) LAY[k] = RIG.bracos[k];
    for (const k in (RIG.pares || {})) { const q = RIG.pares[k]; LAY[k] = q; if (q.maos) LAY[q.maos] = q; }
    for (const l of ['esq', 'dir']) LAY['manga_' + l] = RIG.mangas[l];
    comeca(); pronta = true; okPronto(true);
  }).catch(() => { raiz.classList.add('deb--sem-rig'); okPronto(false); });
  function comeca() {
    const A = RIG.ancoras;
    HS = A.esc_cab || 1; BS = A.esc_corpo || 1;
    CAB = { x: A.cab_topo[0], y: A.cab_topo[1] }; ROSTO = { x: A.rosto[0], y: A.rosto[1] }; PESC = { x: A.pescoco[0], y: A.pescoco[1] };
    CINT = A.cint; QUAD = A.quad; PES = { x: A.pes[0], y: A.pes[1] };
    for (const lado of ['esq', 'dir']) {
      const b = LAY['branco_' + lado], img = IMG['branco_' + lado];
      const yb = mul(b.M, 0, img.height)[1] - 2; const ci = LAY['cilios_' + lado], ih = IMG['cilios_' + lado].height * ci.M[1][1];
      OLHO[lado] = { yb, desce: Math.max(0, yb - (ci.M[1][2] + ih) ) * 0.8 + ih * 0.35 };
    }
    for (const lado of ['esq', 'dir']) { const l = LAY['laco_' + lado], im = IMG['laco_' + lado]; LACO[lado] = mul(l.M, im.width / 2, im.height / 2); }
    if (!initGL()) ctx2 = cv.getContext('2d');
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); perdido = true; });
    cv.addEventListener('webglcontextrestored', () => { for (const k in MALHA) delete MALHA[k]; initGL(); ajusta(); perdido = false; });
    geraFX();
    ajusta();
    if (window.ResizeObserver) new ResizeObserver(ajusta).observe(cv); else addEventListener('resize', ajusta);
    laco = true; requestAnimationFrame(quadro);
  }
  function pausar(sim) {
    pausado = !!sim;
    if (!pausado && RIG && !laco && pronta) { laco = true; tAnt = 0; requestAnimationFrame(quadro); }
  }

  // ---------------- API (a mesma da assistente antiga) ----------------
  const MAPA = { ola: 'ola', acenar: 'acenar', animada: 'empolgada', obrigada: 'agradecer', borrifar: 'borrifar', pensando: 'pensando' };
  const ouvintes = [];
  let pintou = false, proxBorrifo = 14;
  let estadoAtual = '', falando = false, vivo = true, pausado = false, laco = false, pronta = false, perdido = false, trocaT = 1, Sv = PADRAO, Sult = PADRAO, vezFala = 0;
  function muda(nome) {
    if (nome !== 'falando' && !MAPA[nome]) nome = 'parada';
    if (estadoAtual) raiz.classList.remove('deb--' + estadoAtual);
    raiz.classList.add('deb--' + nome); estadoAtual = nome;
    Sv = Object.assign({}, Sult); trocaT = 0; proxBorrifo = T + 12 + Math.random() * 12;
    falando = nome === 'falando';
    if (MAPA[nome]) tocar(MAPA[nome]); else seq = null;
    ouvintes.forEach(f => f(nome));
  }
  function falar(ms) {
    muda('falando'); const id = ++vezFala;
    setTimeout(() => { if (id === vezFala && estadoAtual === 'falando') muda('parada'); }, ms || 2000);
  }
  muda(opc.estado || 'parada');
  return {
    elemento: raiz, estado: muda, falar, pausar, pronto,
    aoMudar: f => { ouvintes.push(f); },
    destruir: () => { vivo = false; raiz.remove(); }
  };
  }

  window.Deb = { criar };
})();
