// Gera js/deb-arte.js a partir da arte vetorizada da Déb (perfume-nurse-vector.svg, peça única).
// A arte vem como 2.094 formas empilhadas, sem separação por parte do corpo. Este script a recorta
// em partes (cabeça, olhos, braço e antebraço, mangas, frasco, tampa, bulbo, dedos) usando as regiões abaixo,
// para o js/deb.js animar cada parte.
//   Uso (na raiz do repositório):  node ferramentas/deb/gera-arte.js
const fs = require('fs'), path = require('path');
const SRC = process.argv[2] || path.join(__dirname, 'perfume-nurse-vector.svg');
const OUT = process.argv[3] || path.join(__dirname, '..', '..', 'js', 'deb-arte.js');
const DEC = +(process.argv[4] || 0);   // casas decimais das coordenadas (0 já fica idêntico na tela)
const svg = fs.readFileSync(SRC, 'utf8');
const paths = [...svg.matchAll(/<path id="shape-(\d+)" d="([^"]*)"\s*fill="([^"]+)"\s*\/>/g)].map((m, i) => ({ i, d: m[2], f: m[3].toLowerCase() }));
if (!paths.length) throw new Error('nenhum traçado encontrado em ' + SRC);

// ---- reduz a precisão dos traçados sem acumular erro e mede a caixa de cada um ----
function enxuga(d, cx) {
  const tok = d.match(/[MmCcZz]|-?(?:\d+\.?\d*|\.\d+)/g);
  const K = Math.pow(10, DEC);
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, rx = 0, ry = 0, out = '';
  const num = () => parseFloat(tok[i++]);
  const fmt = v => { let s = (v / K).toString(); if (s.startsWith('0.')) s = s.slice(1); else if (s.startsWith('-0.')) s = '-' + s.slice(2); return s; };
  const junta = a => { let s = ''; a.forEach((v, k) => { const t = fmt(v); s += (k && t[0] !== '-' ? ' ' : '') + t; }); return s; };
  const R = v => Math.round(v * K);
  const ve = (px, py) => { if (px < cx[0]) cx[0] = px; if (py < cx[1]) cx[1] = py; if (px > cx[2]) cx[2] = px; if (py > cx[3]) cx[3] = py; };
  while (i < tok.length) {
    if (/[MmCcZz]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'Z' || cmd === 'z') { out += 'z'; x = sx; y = sy; rx = R(sx); ry = R(sy); continue; }
    if (cmd === 'M' || cmd === 'm') {
      let nx = num(), ny = num(); if (cmd === 'm') { nx += x; ny += y; }
      x = sx = nx; y = sy = ny; ve(x, y); out += 'M' + junta([R(x), R(y)]); rx = R(x); ry = R(y);
      cmd = cmd === 'M' ? 'L' : 'l'; continue;
    }
    if (cmd === 'C' || cmd === 'c') {
      const p = [num(), num(), num(), num(), num(), num()];
      if (cmd === 'c') for (let k = 0; k < 6; k += 2) { p[k] += x; p[k + 1] += y; }
      const q = p.map(R); x = p[4]; y = p[5]; ve(p[0], p[1]); ve(p[2], p[3]); ve(x, y);
      const rel = [q[0] - rx, q[1] - ry, q[2] - rx, q[3] - ry, q[4] - rx, q[5] - ry];
      rx = q[4]; ry = q[5];
      if (rel.every(v => v === 0)) continue;
      out += 'c' + junta(rel); continue;
    }
    throw new Error('comando inesperado ' + cmd + ' em ' + d.slice(0, 40));
  }
  return out;
}
paths.forEach(p => { const c = [1e9, 1e9, -1e9, -1e9]; p.d = enxuga(p.d, c); p.b = { x: c[0], y: c[1], w: c[2] - c[0], h: c[3] - c[1] }; });

// ---- regiões (coordenadas da arte, 830 x 1530) ----
const G = 900, T = -40;
const R = {
  cabeca: [[T,T],[G,T],[G,500],[700,520],[696,545],[696,566],[686,580],[660,596],[646,612],[600,614],[560,610],[520,603],[458,592],[452,578],[362,578],[355,592],[300,603],[215,613],[100,625],[T,640]],
  cabecaFuro: [[T,T],[G,T],[G,490],[700,510],[690,545],[690,560],[680,572],[655,588],[640,588],[600,590],[560,588],[520,585],[462,582],[456,568],[358,568],[351,582],[300,585],[215,588],[100,598],[T,612]],
  bracoE: [[196,750],[264,780],[265,786],[250,819],[230,854],[215,874],[196,892],[182,906],[180,912],[168,930],[156,950],[138,975],[125,1000],[T,1000],[T,860],[140,780],[190,745]],
  bracoEFuro: [[192,752],[260,782],[261,786],[246,819],[226,854],[211,874],[192,892],[178,906],[176,912],[164,930],[152,950],[134,975],[121,1000],[T,1000],[T,860],[136,780],[186,747]],
  mangaE: [[190,700],[200,650],[216,616],[272,640],[284,700],[285,790],[266,786],[263,783],[195,753],[190,735]],
  bracoD: [[503,786],[583,750],[600,720],[640,660],[646,612],[660,596],[686,580],[696,566],[696,545],[700,520],[G,500],[G,880],[620,880],[560,856],[547,843],[533,822],[520,806]],
  bomba: [[692,612],[692,572],[696,566],[696,545],[700,520],[G,500],[G,604],[737,604],[737,612]],
  tampa: [[692,612],[692,572],[696,566],[696,545],[700,520],[739,515],[739,612]],
  bulbo: [[736,500],[G,500],[G,604],[736,604]],
  dedos: [[706,722],[713,712],[722,702],[732,692],[746,685],[760,680],[770,677],[775,665],[790,665],[790,730],[706,730]],
  mangaD: [[500,700],[520,640],[560,612],[590,650],[589,740],[585,753],[506,787],[500,770]],
  olhoE: [[241,374],[262,366],[272,366],[278,369],[300,368],[318,371],[330,376],[345,379],[354,386],[354,468],[250,468],[241,440]],
  olhoD: [[441,387],[447,381],[465,370.5],[497,368],[521,364.5],[540,374],[551,384],[551,468],[441,468]]
};
const PELE = '#fce6d9', LINHA = '#844954';
const PIVO = { cabeca: [405, 585], bracoE: [249, 737], cotovelo: [195, 834], bracoD: [546, 728], bomba: [713, 580], bulbo: [742, 571], frasco: [712, 660], olhoE: [297, 418], olhoD: [497, 418], pes: [415, 1500] };
// folhas: caixa [x, y, w, h] de cada camada
const FOLHAS = {
  corpo: [80, 555, 640, 975], cabeca: [80, 8, 650, 640], olhoE: [236, 360, 122, 112], olhoD: [437, 360, 118, 112],
  bracoE: [140, 698, 150, 182], anteE: [12, 788, 240, 216], bracoD: [505, 540, 320, 345], frasco: [646, 600, 132, 122], dedos: [702, 660, 92, 74], tampa: [686, 512, 54, 104], bulbo: [732, 536, 88, 72],
  mangaE: [186, 610, 104, 184], mangaD: [496, 608, 98, 184]
};

const pol = p => 'M' + p.map(q => q.join(' ')).join('L') + 'Z';
const cx = p => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const fora = 'M-100 -100H1000V1700H-100Z';
// o braço livre é cortado no cotovelo, por uma reta perpendicular ao eixo do braço
const EIXO = [-0.546, 0.837], NORMAL = [0.837, 0.546];
function metade(lado, folga) {   // lado -1 = do cotovelo para o ombro, +1 = do cotovelo para a mão
  const c = [PIVO.cotovelo[0] + EIXO[0] * folga, PIVO.cotovelo[1] + EIXO[1] * folga];
  const a = [c[0] + NORMAL[0] * 400, c[1] + NORMAL[1] * 400], b = [c[0] - NORMAL[0] * 400, c[1] - NORMAL[1] * 400];
  const f = q => [Math.round(q[0] + EIXO[0] * 600 * lado), Math.round(q[1] + EIXO[1] * 600 * lado)];
  return [a.map(Math.round), b.map(Math.round), f(b), f(a)];
}
const ELIPSE = 'M651 660.5a61 54.5 0 1 0 122 0a61 54.5 0 1 0 -122 0Z';
const ELIPSE_FURO = 'M654 660.5a58 51.5 0 1 0 116 0a58 51.5 0 1 0 -116 0Z';
function toca(b, c) { return b.x < c[2] && b.x + b.w > c[0] && b.y < c[3] && b.y + b.h > c[1]; }
function inter(a, b) { return [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]; }
const cxFolha = n => { const f = FOLHAS[n]; return [f[0], f[1], f[0] + f[2], f[1] + f[3]]; };

// quais traçados cada folha usa (caixa do traçado x caixa da região, limitada à caixa da folha)
const usa = {
  corpo: cxFolha('corpo'),
  cabeca: inter(cx(R.cabeca), cxFolha('cabeca')),
  olhoE: cx(R.olhoE), olhoD: cx(R.olhoD),
  bracoE: inter(cx(R.bracoE), cxFolha('bracoE')), anteE: inter(cx(R.bracoE), cxFolha('anteE')), bracoD: inter(cx(R.bracoD), cxFolha('bracoD')),
  frasco: cxFolha('frasco'), dedos: cx(R.dedos),
  tampa: inter(cx(R.tampa), cxFolha('tampa')), bulbo: inter(cx(R.bulbo), cxFolha('bulbo')),
  mangaE: cx(R.mangaE), mangaD: cx(R.mangaD)
};
const conta = paths.map(() => 0), lista = {};
const BASE_OLHO = 2;   // nos olhos, só o que está da pele para cima (evita borda escura no recorte)
for (const n in usa) { lista[n] = paths.filter(p => toca(p.b, usa[n]) && !(n.startsWith('olho') && p.i < BASE_OLHO)); lista[n].forEach(p => conta[p.i]++); }
const tag = p => `<path fill="${p.f}" d="${p.d}"/>`;
const arte = n => lista[n].map(p => conta[p.i] > 1 ? `<use href="#deb-s${p.i}"/>` : tag(p)).join('');

let defs = '';
paths.forEach(p => { if (conta[p.i] > 1) defs += `<path id="deb-s${p.i}" fill="${p.f}" d="${p.d}"/>`; });
// máscara (e não clip-path): o grupo é desenhado inteiro e só depois recortado; com clip-path o navegador
// suaviza a borda forma por forma e o contorno escuro de baixo vaza como uma linha fina na emenda
// mask-type:alpha: a máscara vale pela transparência, não pela cor. Assim o modo escuro forçado de alguns
// navegadores (que troca o branco da máscara por preto) não deixa a personagem apagada.
const clip = (id, d) => `<mask id="deb-c-${id}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1100" height="1800"><path fill="#fff" fill-rule="evenodd" d="${d}"/></mask>`;
defs += clip('cabeca', pol(R.cabeca)) + clip('semCabeca', fora + pol(R.cabecaFuro)) + clip('semBracoE', fora + pol(R.bracoEFuro)) + clip('semBracoD', fora + pol(R.bracoD)) +
  clip('bracoE', pol(R.bracoE)) + clip('acimaCotovelo', pol(metade(-1, 8))) + clip('abaixoCotovelo', pol(metade(1, 0))) + clip('bracoD', pol(R.bracoD)) + clip('semBomba', fora + pol(R.bomba)) + clip('tampa', pol(R.tampa)) + clip('bulbo', pol(R.bulbo)) +
  clip('frasco', ELIPSE) + clip('semFrasco', fora + ELIPSE_FURO) + clip('dedos', pol(R.dedos)) + clip('mangaE', pol(R.mangaE)) + clip('mangaD', pol(R.mangaD)) + clip('olhoE', pol(R.olhoE)) + clip('olhoD', pol(R.olhoD));
const g = (c, s) => `<g mask="url(#deb-c-${c})">${s}</g>`;
const disco = (p, r) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${PELE}" stroke="${LINHA}" stroke-width="5"/>`;
const grupos = {
  corpo: g('semCabeca', g('semBracoE', g('semBracoD', arte('corpo')))),
  cabeca: g('cabeca', arte('cabeca')) + `<path fill="${PELE}" d="${pol(R.olhoE)}${pol(R.olhoD)}"/>`,
  olhoE: g('olhoE', arte('olhoE')), olhoD: g('olhoD', arte('olhoD')),
  bracoE: disco(PIVO.bracoE, 31) + disco(PIVO.cotovelo, 29) + g('bracoE', g('acimaCotovelo', arte('bracoE'))),
  anteE: g('bracoE', g('abaixoCotovelo', arte('anteE'))),
  bracoD: disco(PIVO.bracoD, 28) + g('bracoD', g('semBomba', g('semFrasco', arte('bracoD')))),
  frasco: g('frasco', '<g id="deb-a-frasco">' + arte('frasco') + '</g>') + g('dedos', g('frasco', '<g transform="translate(1424 0) scale(-1 1)"><use href="#deb-a-frasco"/></g>')),
  dedos: g('dedos', g('frasco', arte('dedos'))),
  tampa: g('tampa', arte('tampa')), bulbo: g('bulbo', arte('bulbo')),
  mangaE: g('mangaE', arte('mangaE')), mangaD: g('mangaD', arte('mangaD'))
};
for (const n in grupos) defs += `<g id="deb-f-${n}">${grupos[n]}</g>`;

const js = '/* Déb — arte original vetorizada, recortada em partes para animação. Arquivo gerado: não editar à mão. */\n' +
  'window.DEB_ARTE = ' + JSON.stringify({ w: 830, h: 1530, folhas: FOLHAS, pivo: PIVO, defs }) + ';\n';
fs.writeFileSync(OUT, js);
const rep = {}; for (const n in lista) rep[n] = lista[n].length;
console.log(path.relative(process.cwd(), OUT) + ':', js.length, 'bytes;', paths.length, 'traçados,', conta.filter(c => c > 1).length, 'compartilhados; por parte:', JSON.stringify(rep));
