/* Déb — personagem da assistente virtual, desenhada em vetor (SVG) e animada por código.
   Uso:  const deb = Deb.criar(elemento, { altura: 220 });
         deb.estado("acenar");   // parada | falando | acenar | ola | borrifar | pensando | animada | obrigada
         deb.falar(2500);        // fala por 2,5 s e volta a ficar parada
*/
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var serie = 0;

  var C = {
    pele: "#fde8d6", peleS: "#f9d6c4", peleL: "#d3998b",
    cab: "#f7b4bf", cabS: "#ee9eac", cabC: "#fdd9de", cabL: "#c5707f",
    bco: "#fffaf6", bcoS: "#f7e5e1", bcoL: "#dd9fac",
    rosa: "#f9bcc8", rosaS: "#f2a3b4", rosaL: "#d07d90",
    laco: "#f59db1", cruz: "#f08ca4", cilio: "#57262f", boca: "#b55a68",
    ouro: "#e6ba5e", ouroL: "#b88a38"
  };

  var OMBRO = { e: [153, 250], d: [247, 250] };

  /* ---------- desenho ---------- */

  function olho(cx, cy, s, id) {
    function p(x, y) { return (cx + s * x) + " " + (cy + y); }
    return '' +
      '<g class="deb-olho" transform="translate(' + cx + ' ' + cy + ') scale(1.14) translate(' + (-cx) + ' ' + (-cy) + ')">' +
        '<g data-j="olho" data-cx="' + cx + '" data-cy="' + (cy + 6) + '">' +
          '<clipPath id="' + id + '"><ellipse cx="' + cx + '" cy="' + cy + '" rx="15" ry="17.5"/></clipPath>' +
          '<ellipse cx="' + cx + '" cy="' + cy + '" rx="15" ry="17.5" fill="#fff"/>' +
          '<g clip-path="url(#' + id + ')">' +
            '<g data-j="iris">' +
              '<ellipse cx="' + cx + '" cy="' + (cy + 1) + '" rx="13.2" ry="17" fill="url(#deb-iris)"/>' +
              '<ellipse cx="' + cx + '" cy="' + (cy - 1) + '" rx="5.4" ry="8" fill="#4a1423"/>' +
              '<ellipse cx="' + cx + '" cy="' + (cy + 12) + '" rx="8.5" ry="4.2" fill="#ffd3cd" opacity=".8"/>' +
              '<path data-j="estrela" opacity="0" fill="#ffe08a" d="M' + cx + ' ' + (cy - 9) + ' q1.6 7 8 9 q-6.4 2 -8 9 q-1.6 -7 -8 -9 q6.4 -2 8 -9z"/>' +
            '</g>' +
            '<path d="M' + (cx - 17) + ' ' + (cy - 19) + ' h34 v10 q-17 -7 -34 0z" fill="' + C.cilio + '" opacity=".32"/>' +
          '</g>' +
          '<ellipse cx="' + (cx - s * 5) + '" cy="' + (cy - 8) + '" rx="4.4" ry="5.6" fill="#fff" transform="rotate(' + (-18 * s) + ' ' + (cx - s * 5) + ' ' + (cy - 8) + ')"/>' +
          '<circle cx="' + (cx + s * 6) + '" cy="' + (cy + 7) + '" r="2.1" fill="#fff"/>' +
          '<path d="M' + p(-18, -3) + ' C' + p(-15, -20) + ' ' + p(10, -23) + ' ' + p(16.5, -9) + '" fill="none" stroke="' + C.cilio + '" stroke-width="4.6" stroke-linecap="round"/>' +
          '<path d="M' + p(-18, -3) + ' l' + (-5 * s) + ' 3.5 M' + p(-16.5, -10) + ' l' + (-6 * s) + ' .5" fill="none" stroke="' + C.cilio + '" stroke-width="2.4" stroke-linecap="round"/>' +
          '<path d="M' + p(-11, 16) + ' Q' + p(0, 19.5) + ' ' + p(11, 15) + '" fill="none" stroke="#a85c6a" stroke-width="1.3" stroke-linecap="round"/>' +
        '</g>' +
        '<g data-j="olho-fechado" display="none" fill="none" stroke="' + C.cilio + '" stroke-linecap="round">' +
          '<path stroke-width="3.4" d="M' + p(-15, 4) + ' Q' + p(0, 15) + ' ' + p(15, 4) + '"/>' +
          '<path stroke-width="2.2" d="M' + p(-15, 4) + ' l' + (-5 * s) + ' -2 M' + p(-12, 8) + ' l' + (-5 * s) + ' 1.5"/>' +
        '</g>' +
        '<g data-j="olho-feliz" display="none" fill="none" stroke="' + C.cilio + '" stroke-linecap="round">' +
          '<path stroke-width="3.8" d="M' + p(-14, 8) + ' Q' + p(0, -9) + ' ' + p(14, 8) + '"/>' +
        '</g>' +
        '<path data-j="sobr" d="M' + p(-12, -30) + ' Q' + p(0, -34.5) + ' ' + p(11, -31) + '" fill="none" stroke="' + C.cabL + '" stroke-width="1.9" stroke-linecap="round" opacity=".85"/>' +
      '</g>';
  }

  function lacoCabelo(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ' 1)" stroke="' + C.rosaL + '" stroke-width="1.8" stroke-linejoin="round">' +
      '<path d="M-3 6 C-10 18 -12 30 -9 42 L-3 36 C-3 26 -1 16 2 8z" fill="' + C.laco + '"/>' +
      '<path d="M4 6 C6 18 9 28 14 38 L16 30 C13 22 10 14 8 6z" fill="' + C.laco + '"/>' +
      '<path d="M0 0 C-7 -15 -25 -15 -24 -1 C-25 12 -7 13 0 0z" fill="' + C.laco + '"/>' +
      '<path d="M0 0 C7 -14 23 -13 22 0 C23 12 7 12 0 0z" fill="' + C.laco + '"/>' +
      '<path d="M-17 -3 Q-10 -4 -5 0 M16 -2 Q10 -3 5 0" fill="none" stroke-width="1.2" opacity=".7"/>' +
      '<rect x="-5.5" y="-6.5" width="11" height="13" rx="4.5" fill="#f7a9ba"/>' +
      '</g>';
  }

  function mao(passo) {   // passo "c" = contorno, "p" = preenchimento
    var cor = passo === "c" ? C.peleL : C.pele, e = passo === "c" ? 2 : 0;
    function elip(cx, cy, rx, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx + e) + '" ry="' + (ry + e) + '"/>'; }
    function dedo(x1, y1, x2, y2, w) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke-width="' + (w + 2 * e) + '"/>'; }
    return '<g fill="' + cor + '" stroke="' + cor + '" stroke-linecap="round">' +
      '<g data-m="mit" stroke="none">' + elip(0, 7, 9.5, 10.5) + '</g>' +
      '<g data-m="punho" display="none" stroke="none">' + elip(0, 6, 10.5, 10) + '</g>' +
      '<g data-m="aberta" display="none">' +
        dedo(-7.6, 11, -10.6, 21.5, 6.4) + dedo(-2.7, 13, -3.6, 25.5, 6.6) + dedo(2.7, 13, 3.6, 25.5, 6.6) + dedo(7.6, 11, 10.6, 21.5, 6.4) +
        '<g data-j="polegar">' + dedo(-7, 5, -15.5, 7, 6.6) + '</g>' +
        '<g stroke="none">' + elip(0, 6.5, 10, 9.5) + '</g>' +
      '</g>' +
      '<g data-m="dedo" display="none">' + dedo(1.5, 8, 2, 27, 6.6) + '<g stroke="none">' + elip(0, 6, 10, 9.5) + '</g></g>' +
      '</g>';
  }

  function braco(l) {
    var s = OMBRO[l];
    return '' +
      '<path data-j="braco-' + l + '" data-passo="c" fill="none" stroke="' + C.peleL + '" stroke-width="20.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g data-j="mao-' + l + '">' + mao("c") + '</g>' +
      '<path data-j="braco-' + l + '" data-passo="p" fill="none" stroke="' + C.pele + '" stroke-width="16.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g data-j="mao-' + l + '">' + mao("p") + '</g>' +
      '<g data-j="manga-' + l + '" data-x="' + s[0] + '" data-y="' + s[1] + '">' +
        '<path d="M-20 4 C-24 -14 -10 -22 0 -21 C12 -22 24 -12 20 6 C18 20 12 26 0 26 C-12 26 -18 20 -20 4z" fill="' + C.rosa + '" stroke="' + C.rosaL + '" stroke-width="2"/>' +
        '<path d="M-13 -8 Q-9 4 -11 14 M12 -9 Q9 3 11 13" fill="none" stroke="' + C.rosaS + '" stroke-width="1.6" stroke-linecap="round"/>' +
        '<rect x="-16" y="19" width="32" height="10" rx="5" fill="' + C.bco + '" stroke="' + C.bcoL + '" stroke-width="1.8"/>' +
      '</g>';
  }

  function frasco() {
    return '<g data-j="frasco" transform="scale(1.22)">' +
      '<path d="M7 -47 C16 -54 22 -50 26 -46" fill="none" stroke="' + C.ouroL + '" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M7 -47 C16 -54 22 -50 26 -46" fill="none" stroke="' + C.ouro + '" stroke-width="1.8" stroke-linecap="round"/>' +
      '<g data-j="bulbo"><ellipse cx="34" cy="-44" rx="11.5" ry="9.5" fill="#f6a3b6" stroke="' + C.rosaL + '" stroke-width="1.8"/>' +
        '<ellipse cx="31" cy="-47.5" rx="4.2" ry="2.4" fill="#fde0e6" opacity=".9"/></g>' +
      '<rect x="-15" y="-50" width="9" height="5" rx="2" fill="' + C.ouro + '" stroke="' + C.ouroL + '" stroke-width="1.4"/>' +
      '<rect x="-7.5" y="-53" width="15" height="10" rx="3" fill="' + C.ouro + '" stroke="' + C.ouroL + '" stroke-width="1.6"/>' +
      '<rect x="-5" y="-44" width="10" height="7" fill="#f3cf86" stroke="' + C.ouroL + '" stroke-width="1.4"/>' +
      '<circle cx="0" cy="-20" r="18" fill="#fff6f8" stroke="#d99bab" stroke-width="2"/>' +
      '<path d="M-17 -17 A17 17 0 0 0 17 -17 Q8 -21 0 -17 Q-8 -13 -17 -17z" fill="#f9c3d0" opacity=".9"/>' +
      '<rect x="-8" y="-25" width="16" height="11" rx="2" fill="#fffdf8" stroke="' + C.ouro + '" stroke-width="1.3"/>' +
      '<path d="M-11 -31 Q-7 -36 -1 -36" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>' +
      '<g data-j="dedos-e" stroke-linecap="round">' +
        '<path d="M-9 -3 v7 M0 -1 v7 M9 -3 v7" stroke="' + C.peleL + '" stroke-width="9"/>' +
        '<path d="M-9 -3 v7 M0 -1 v7 M9 -3 v7" stroke="' + C.pele + '" stroke-width="6"/>' +
      '</g>' +
      '</g>';
  }

  function desenho(n) {
    var cabeca = '' +
      /* rosto */
      '<path d="M127 120 C121 150 126 179 152 195 C176 209 224 209 248 195 C274 179 279 150 273 120 C260 78 140 78 127 120z" fill="' + C.pele + '" stroke="' + C.peleL + '" stroke-width="2"/>' +
      '<path d="M150 196 C176 209 224 209 250 196 C236 203 164 203 150 196z" fill="' + C.peleS + '" opacity=".7"/>' +
      '<path d="M131 118 Q200 96 269 118 L266 132 Q259 137 252 146 Q244 136 240 123 Q236 134 228 138 Q220 132 216 119 Q212 136 204 144 Q195 134 191 121 Q187 132 178 136 Q170 132 165 119 Q160 138 152 146 Q144 136 136 130z" fill="' + C.peleS + '" opacity=".75"/>' +
      '<g data-j="corar"><ellipse cx="144" cy="181" rx="12.5" ry="6.5" fill="#f88fa0"/><ellipse cx="256" cy="181" rx="12.5" ry="6.5" fill="#f88fa0"/></g>' +
      '<path d="M199 174.5 q1.5 1 3 0" fill="none" stroke="' + C.peleL + '" stroke-width="1.5" stroke-linecap="round"/>' +
      /* boca */
      '<path data-j="sorriso" d="M190 186 Q200 194 210 186" fill="none" stroke="' + C.boca + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<g data-j="boca" display="none"><path d="M187.5 184 Q200 181 212.5 184 Q213 201 200 202 Q187 201 187.5 184z" fill="#e8798b" stroke="' + C.boca + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M190 185.2 Q200 183 210 185.2 Q200 189 190 185.2z" fill="#fff"/>' +
        '<ellipse cx="200" cy="197" rx="6.5" ry="3.4" fill="#f8aab2"/></g>' +
      /* cabelo da frente */
      '<path d="M108 152 C100 96 126 38 200 36 C274 38 300 96 292 152 C294 174 290 190 284 203 C279 192 275 176 272 152 C271 136 268 124 262 112 Q259 129 252 139 Q244 129 240 116 Q236 127 228 131 Q220 125 216 112 Q212 129 204 137 Q195 127 191 114 Q187 125 178 129 Q170 125 165 112 Q160 131 152 139 Q144 129 140 112 C132 124 129 136 128 152 C125 176 121 192 116 203 C110 190 106 174 108 152z" fill="' + C.cab + '" stroke="' + C.cabL + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M132 100 Q200 76 268 100 Q200 86 132 100z" fill="' + C.cabC + '" opacity=".9"/>' +
      '<path d="M165 112 Q166 92 176 76 M216 112 Q214 92 206 74 M240 116 Q243 96 238 80 M140 112 Q138 96 146 82 M262 112 Q266 98 262 84 M118 150 Q114 172 117 196 M282 150 Q286 172 283 196" fill="none" stroke="' + C.cabL + '" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M112 150 C109 172 112 186 116 200 M288 150 C291 172 288 186 284 200" fill="none" stroke="' + C.cabS + '" stroke-width="4" stroke-linecap="round" opacity=".6"/>' +
      /* olhos */
      olho(163, 156, 1, "deb-co" + n + "a") + olho(237, 156, -1, "deb-co" + n + "b") +
      /* touca */
      '<path d="M119 70 C113 42 122 24 134 21 C170 9 230 9 266 21 C278 24 287 42 281 70 C252 57 148 57 119 70z" fill="' + C.bco + '" stroke="' + C.bcoL + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M127 33 C168 18 232 18 273 33" fill="none" stroke="#f6b4c2" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M122 66 C150 55 250 55 278 66" fill="none" stroke="' + C.bcoS + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M196 30 h8 v8 h8 v8 h-8 v8 h-8 v-8 h-8 v-8 h8z" fill="' + C.cruz + '" stroke="#dd7690" stroke-width="1.2" stroke-linejoin="round"/>' +
      lacoCabelo(123, 90, 1) + lacoCabelo(277, 90, -1);

    var corpo = '' +
      '<rect x="189" y="196" width="22" height="30" fill="' + C.pele + '" stroke="' + C.peleL + '" stroke-width="2"/>' +
      '<path d="M189 206 q11 6 22 0 v-10 h-22z" fill="' + C.peleS + '" opacity=".8"/>' +
      /* saia e vestido */
      '<path d="M158 294 L242 294 C264 322 290 356 304 410 L96 410 C110 356 136 322 158 294z" fill="' + C.rosa + '" stroke="' + C.rosaL + '" stroke-width="2"/>' +
      '<path d="M122 356 Q132 330 150 306 M278 356 Q268 330 250 306" fill="none" stroke="' + C.rosaS + '" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M154 240 Q200 222 246 240 L244 300 L156 300z" fill="' + C.rosa + '" stroke="' + C.rosaL + '" stroke-width="2" stroke-linejoin="round"/>' +
      /* avental */
      '<path d="M170 298 L230 298 C248 324 264 356 274 410 L126 410 C136 356 152 324 170 298z" fill="' + C.bco + '" stroke="' + C.bcoL + '" stroke-width="2"/>' +
      '<path d="M178 312 Q172 336 166 360 M222 312 Q228 336 234 360" fill="none" stroke="' + C.bcoS + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M176 236 Q200 229 224 236 L226 298 L174 298z" fill="' + C.bco + '" stroke="' + C.bcoL + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M180 228 C168 222 154 227 148 238 C145 244 149 248 153 247 C151 253 156 257 161 255 C161 261 167 264 172 260 L177 250z" fill="' + C.bco + '" stroke="' + C.bcoL + '" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M220 228 C232 222 246 227 252 238 C255 244 251 248 247 247 C249 253 244 257 239 255 C239 261 233 264 228 260 L223 250z" fill="' + C.bco + '" stroke="' + C.bcoL + '" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M200 277 C189 268 192 258 200 264 C208 258 211 268 200 277z" fill="#f594aa"/>' +
      /* alça e bolsa */
      '<path d="M159 268 L236 316" fill="none" stroke="' + C.bcoL + '" stroke-width="7.5" stroke-linecap="round"/>' +
      '<path d="M159 268 L236 316" fill="none" stroke="#fde3e8" stroke-width="4.5" stroke-linecap="round"/>' +
      '<rect x="156" y="291" width="88" height="11" rx="5.5" fill="' + C.bco + '" stroke="' + C.bcoL + '" stroke-width="1.8"/>' +
      '<g transform="rotate(8 244 326)"><rect x="223" y="308" width="43" height="35" rx="9" fill="' + C.bco + '" stroke="' + C.bcoL + '" stroke-width="2"/>' +
        '<path d="M223 318 Q244 334 266 318" fill="none" stroke="' + C.bcoL + '" stroke-width="1.8"/>' +
        '<path d="M244.5 333 C239 328.500 240.500 323.500 244.500 326.500 C248.500 323.500 250 328.500 244.500 333z" fill="#f594aa"/></g>' +
      /* gola e laço */
      '<path d="M200 229 C192 215 177 215 173 224 C176 236 191 240 200 229z" fill="' + C.bco + '" stroke="' + C.bcoL + '" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M200 229 C208 215 223 215 227 224 C224 236 209 240 200 229z" fill="' + C.bco + '" stroke="' + C.bcoL + '" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<g stroke="' + C.rosaL + '" stroke-width="1.8" stroke-linejoin="round" fill="' + C.laco + '">' +
        '<path d="M197 242 L189 258 L197 254z"/><path d="M203 242 L211 258 L203 254z"/>' +
        '<path d="M200 238 C187 223 172 226 173 238 C172 250 187 253 200 238z"/><path d="M200 238 C213 223 228 226 227 238 C228 250 213 253 200 238z"/>' +
        '<ellipse cx="200" cy="238" rx="5.5" ry="6.5" fill="#f7a9ba"/></g>';

    return '<svg xmlns="' + NS + '" viewBox="0 0 400 360" aria-hidden="true">' +
      '<defs><linearGradient id="deb-iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c1a2b"/><stop offset=".5" stop-color="#b53c58"/><stop offset="1" stop-color="#fbaeb5"/></linearGradient></defs>' +
      '<g data-j="tudo">' +
        '<g data-j="cabelo-tras"><path d="M200 26 C136 26 98 74 100 138 C100 160 90 176 88 196 C86 212 96 225 108 219 C112 231 128 233 136 223 C142 231 154 227 156 214 L244 214 C246 227 258 231 264 223 C272 233 288 231 292 219 C304 225 314 212 312 196 C310 176 300 160 300 138 C302 74 264 26 200 26z" fill="' + C.cabS + '" stroke="' + C.cabL + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M100 170 C96 188 98 204 108 219 M122 176 C118 196 124 212 136 223 M300 170 C304 188 302 204 292 219 M278 176 C282 196 276 212 264 223" fill="none" stroke="' + C.cabL + '" stroke-width="1.4" stroke-linecap="round" opacity=".6"/></g>' +
        '<g data-j="corpo">' + corpo + '</g>' +
        '<g data-j="cabeca">' + cabeca + '</g>' +
        braco("e") +
        '<g data-j="frasco-pos">' + frasco() + '</g>' +
        braco("d") +
      '</g></svg>';
  }

  /* ---------- poses ---------- */

  // cotovelo (c) e mão (m) de cada braço, rotação da mão (r), e expressão
  var BASE = {
    ecx: 128, ecy: 292, emx: 92, emy: 262, er: 150,
    dcx: 268, dcy: 290, dmx: 276, dmy: 330, dr: 0,
    fr: -5, bulbo: 0,
    cab: 0, caby: 0, tras: 0, incl: 0, pulo: 0, esc: 0,
    olhos: 1, ox: 0, oy: 0, boca: 0, corar: .42, estrela: 0, sobr: 0
  };
  var POSES = {
    parada: {},
    falando: { dcx: 270, dcy: 292, dmx: 286, dmy: 318, dr: -20 },
    acenar: { dcx: 286, dcy: 262, dmx: 318, dmy: 204, dr: 190, cab: -3 },
    borrifar: { ecx: 132, ecy: 304, emx: 146, emy: 308, er: 170, fr: -10, dcx: 252, dcy: 298, dmx: 190, dmy: 250, dr: 100, cab: 4, ox: -3.5, oy: 3 },
    pensando: { dcx: 240, dcy: 294, dmx: 213, dmy: 221, dr: 172, cab: 6, ox: 3.5, oy: -4.5, sobr: -2, ecx: 132, ecy: 296, emx: 104, emy: 276 },
    animada: { ecx: 118, ecy: 262, emx: 76, emy: 214, fr: -14, dcx: 284, dcy: 256, dmx: 322, dmy: 196, dr: 195, corar: .7, estrela: 1, sobr: -3, oy: -1 },
    obrigada: { ecx: 150, ecy: 300, emx: 184, emy: 322, er: 120, fr: 4, dcx: 250, dcy: 300, dmx: 222, dmy: 318, dr: 60, olhos: 0, corar: .65 }
  };
  POSES.ola = POSES.acenar;
  var MAOS = { parada: "mit", falando: "mit", acenar: "aberta", ola: "aberta", borrifar: "punho", pensando: "dedo", animada: "aberta", obrigada: "mit" };
  var VELOC = { olhos: 42, boca: 30, pulo: 20, esc: 20, bulbo: 34, estrela: 8, corar: 6, caby: 9 };
  var OSCILA = {
    parada: { cab: [1.6, .13], caby: [.7, .26], emy: [1.6, .26], dmy: [1.2, .26], fr: [1.5, .2] },
    falando: { cab: [2.2, .45], caby: [.8, .9], dmy: [3, .7], dmx: [2.5, .5], emy: [1.5, .4] },
    acenar: { dr: [16, 2.3], dmx: [7, 2.3], cab: [1.4, .6] },
    borrifar: { cab: [.6, .2] },
    pensando: { cab: [1.8, .22], oy: [.8, .3], dmy: [.8, .3] },
    animada: { dr: [10, 3], emy: [3, 3], cab: [2, 1.5] },
    obrigada: {}
  };
  OSCILA.ola = OSCILA.acenar;
  var CONTINUOS = { parada: 1, falando: 1, pensando: 1 };

  function sorteia(a, b) { return a + Math.random() * (b - a); }

  /* ---------- criação ---------- */

  function criar(alvo, opc) {
    opc = opc || {};
    var raiz = document.createElement("div");
    raiz.className = "deb";
    raiz.setAttribute("role", "img");
    raiz.setAttribute("aria-label", "Déb, a assistente virtual");
    if (opc.altura) raiz.style.setProperty("--deb-h", opc.altura + "px");
    raiz.innerHTML = '<div class="deb-corpo">' + desenho(++serie) + '</div>' +
      '<div class="deb-fx"><div class="deb-pensa"><i></i><i></i><i></i></div></div>';
    alvo.appendChild(raiz);
    var fx = raiz.querySelector(".deb-fx");

    function j(nome) { return Array.prototype.slice.call(raiz.querySelectorAll('[data-j="' + nome + '"]')); }
    var el = {
      tudo: j("tudo")[0], cabeca: j("cabeca")[0], tras: j("cabelo-tras")[0],
      olhos: j("olho"), iris: j("iris"), fechados: j("olho-fechado"), felizes: j("olho-feliz"), estrelas: j("estrela"), sobr: j("sobr"),
      sorriso: j("sorriso")[0], boca: j("boca")[0], corar: j("corar")[0],
      bracoE: j("braco-e"), bracoD: j("braco-d"), maoE: j("mao-e"), maoD: j("mao-d"),
      mangaE: j("manga-e")[0], mangaD: j("manga-d")[0],
      frascoPos: j("frasco-pos")[0], bulbo: j("bulbo")[0]
    };

    var val = {}, alvoP = {}, amp = {}, ampAlvo = {}, freq = {}, k;
    for (k in BASE) { val[k] = BASE[k]; alvoP[k] = BASE[k]; amp[k] = 0; ampAlvo[k] = 0; freq[k] = 1; }
    var olhoEstilo = "fechado";   // como os olhos ficam quando fechados: "fechado" (‿) ou "feliz" (^)
    var maoTipo = "";

    function pose(nome, extra) {
      var p = POSES[nome] || {}, o = OSCILA[nome] || {};
      for (var k in BASE) {
        alvoP[k] = (extra && k in extra) ? extra[k] : (k in p ? p[k] : BASE[k]);
        ampAlvo[k] = (o[k] && !calmo) ? o[k][0] : 0;
        if (o[k]) freq[k] = o[k][1];
      }
    }
    function mudaMao(tipo) {
      if (tipo === maoTipo) return;
      maoTipo = tipo;
      el.maoD.forEach(function (g) {
        g.querySelectorAll("[data-m]").forEach(function (m) { m.setAttribute("display", m.getAttribute("data-m") === tipo ? "inline" : "none"); });
      });
    }

    function manga(m, s, cx, cy) {
      var a = Math.atan2(cy - s[1], cx - s[0]) * 180 / Math.PI - 90;
      m.setAttribute("transform", "translate(" + s[0] + " " + s[1] + ") rotate(" + a.toFixed(1) + ")");
    }

    var t0 = performance.now(), anterior = t0, ativo = true, quadroId = 0;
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
      var esc = v.esc;
      el.tudo.setAttribute("transform", "translate(0 " + v.pulo.toFixed(2) + ") rotate(" + v.incl.toFixed(2) + " 200 360) translate(200 360) scale(" + (1 - esc * .5).toFixed(4) + " " + (1 + esc).toFixed(4) + ") translate(-200 -360)");
      var cab = "translate(0 " + v.caby.toFixed(2) + ") rotate(" + v.cab.toFixed(2) + " 200 208)";
      el.cabeca.setAttribute("transform", cab);
      el.tras.setAttribute("transform", "translate(0 " + (v.caby * .8).toFixed(2) + ") rotate(" + (v.cab * 1.25).toFixed(2) + " 200 208)");

      var ab = Math.max(0, Math.min(1, v.olhos)), fechado = ab < .2;
      el.olhos.forEach(function (o) {
        o.setAttribute("display", fechado ? "none" : "inline");
        if (!fechado) {
          var cx = o.getAttribute("data-cx"), cy = o.getAttribute("data-cy");
          o.setAttribute("transform", "translate(" + cx + " " + cy + ") scale(1 " + ab.toFixed(3) + ") translate(-" + cx + " -" + cy + ")");
        }
      });
      el.fechados.forEach(function (o) { o.setAttribute("display", fechado && olhoEstilo === "fechado" ? "inline" : "none"); });
      el.felizes.forEach(function (o) { o.setAttribute("display", fechado && olhoEstilo === "feliz" ? "inline" : "none"); });
      el.iris.forEach(function (o) { o.setAttribute("transform", "translate(" + v.ox.toFixed(2) + " " + v.oy.toFixed(2) + ")"); });
      el.estrelas.forEach(function (o) { o.setAttribute("opacity", Math.max(0, Math.min(1, v.estrela)).toFixed(2)); });
      el.sobr.forEach(function (o) { o.setAttribute("transform", "translate(0 " + v.sobr.toFixed(2) + ")"); });
      var b = Math.max(0, Math.min(1, v.boca));
      if (b > .12) {
        el.boca.setAttribute("display", "inline"); el.sorriso.setAttribute("display", "none");
        el.boca.setAttribute("transform", "translate(200 184) scale(" + (.8 + .2 * b).toFixed(3) + " " + b.toFixed(3) + ") translate(-200 -184)");
      } else { el.boca.setAttribute("display", "none"); el.sorriso.setAttribute("display", "inline"); }
      el.corar.setAttribute("opacity", v.corar.toFixed(2));

      var se = OMBRO.e, sd = OMBRO.d;
      var de = "M" + se[0] + " " + (se[1] + 6) + " Q" + v.ecx.toFixed(1) + " " + v.ecy.toFixed(1) + " " + v.emx.toFixed(1) + " " + v.emy.toFixed(1);
      var dd = "M" + sd[0] + " " + (sd[1] + 6) + " Q" + v.dcx.toFixed(1) + " " + v.dcy.toFixed(1) + " " + v.dmx.toFixed(1) + " " + v.dmy.toFixed(1);
      el.bracoE.forEach(function (p) { p.setAttribute("d", de); });
      el.bracoD.forEach(function (p) { p.setAttribute("d", dd); });
      manga(el.mangaE, se, v.ecx, v.ecy); manga(el.mangaD, sd, v.dcx, v.dcy);
      var te = "translate(" + v.emx.toFixed(1) + " " + v.emy.toFixed(1) + ") rotate(" + v.er.toFixed(1) + ")";
      var td = "translate(" + v.dmx.toFixed(1) + " " + v.dmy.toFixed(1) + ") rotate(" + v.dr.toFixed(1) + ")";
      el.maoE.forEach(function (g) { g.setAttribute("transform", te); });
      el.maoD.forEach(function (g) { g.setAttribute("transform", td); });
      el.frascoPos.setAttribute("transform", "translate(" + v.emx.toFixed(1) + " " + (v.emy - 4).toFixed(1) + ") rotate(" + v.fr.toFixed(1) + ")");
      var bu = Math.max(0, v.bulbo);
      el.bulbo.setAttribute("transform", "translate(34 -44) scale(" + (1 - .42 * bu).toFixed(3) + " " + (1 + .12 * bu).toFixed(3) + ") translate(-34 44)");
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
      var h = raiz.clientHeight || 220;
      var e = document.createElement("span");
      e.className = "deb-p " + tipo;
      if (texto) e.textContent = texto;
      e.style.left = (x / 400 * 100) + "%";
      e.style.top = (y / 360 * 100) + "%";
      e.style.setProperty("--dx", (dx / 360 * h) + "px");
      e.style.setProperty("--dy", (dy / 360 * h) + "px");
      e.style.setProperty("--giro", sorteia(-50, 50) + "deg");
      e.style.setProperty("--dur", dur + "ms");
      fx.appendChild(e);
      setTimeout(function () { e.remove(); }, dur + 60);
    }
    function brilhos(n) {
      for (var i = 0; i < n; i++) {
        var cor = Math.random() < .35;
        particula(cor ? "coracao" : "brilho", sorteia(50, 350), sorteia(30, 230), sorteia(-25, 25), sorteia(-70, -30), sorteia(900, 1500), cor ? "♥" : "✦");
      }
    }
    function coracoes(n) {
      for (var i = 0; i < n; i++) particula("coracao", sorteia(120, 280), sorteia(60, 150), sorteia(-30, 30), sorteia(-90, -50), sorteia(1100, 1700), "♥");
    }
    function noFrasco(p, lx, ly) {   // ponto do frasco (coordenadas locais) -> coordenadas do desenho
      var a = p.fr * Math.PI / 180, x = lx * 1.22, y = ly * 1.22;
      return [p.emx + x * Math.cos(a) - y * Math.sin(a), p.emy - 4 + x * Math.sin(a) + y * Math.cos(a)];
    }
    function nevoa() {   // sai do bico do frasco, para fora
      var b = noFrasco(atual.v, -17, -48);
      for (var i = 0; i < 7; i++) particula("nevoa", b[0] - sorteia(0, 6), b[1] + sorteia(-3, 3), sorteia(-78, -30), sorteia(-34, 14), sorteia(650, 1150));
    }

    /* ---------- roteiros ---------- */

    var vez = 0, estadoAtual = "", ouvintes = [];
    function espera(ms, id) { return new Promise(function (ok) { setTimeout(function () { if (id === vez) ok(); }, ms); }); }
    async function pisca(id) {
      alvoP.olhos = 0; await espera(120, id); alvoP.olhos = 1;
      if (Math.random() < .2) { await espera(170, id); alvoP.olhos = 0; await espera(110, id); alvoP.olhos = 1; }
    }
    async function borrifa(id) {
      olhoEstilo = "fechado";
      var m = noFrasco(POSES.borrifar, 38, -44);          // a mão direita vai até o bulbo
      var pega = { dmx: m[0] + 4, dmy: m[1] - 3 };
      pose("borrifar", pega); mudaMao("punho");
      await espera(560, id);
      for (var i = 0; i < 2; i++) {
        alvoP.bulbo = 1; alvoP.dmx = pega.dmx - 5; if (i === 1) alvoP.olhos = 0;   // aperta
        await espera(90, id); nevoa();
        await espera(170, id);
        alvoP.bulbo = 0; alvoP.dmx = pega.dmx;                                     // solta
        await espera(330, id);
      }
      await espera(250, id); alvoP.olhos = 1;
      await espera(200, id);
    }

    var ROTEIROS = {
      parada: async function (id) {
        var voltas = 0, proximo = Math.round(sorteia(2, 4));
        for (;;) {
          pose("parada"); mudaMao("mit");
          await espera(sorteia(2200, 5000), id);
          await pisca(id);
          if (++voltas >= proximo && !calmo) {
            voltas = 0; proximo = Math.round(sorteia(3, 5));
            await espera(sorteia(500, 1200), id);
            await borrifa(id);
          }
        }
      },
      borrifar: async function (id) { await borrifa(id); },
      falando: async function (id) {
        pose("falando"); mudaMao("mit");
        var n = 0;
        for (;;) {
          alvoP.boca = sorteia(.45, 1); await espera(sorteia(90, 170), id);
          alvoP.boca = Math.random() < .3 ? .25 : 0; await espera(sorteia(70, 140), id);
          if (++n % 7 === 0) { alvoP.boca = 0; await espera(sorteia(200, 380), id); if (Math.random() < .6) await pisca(id); }
        }
      },
      acenar: async function (id) {
        pose("acenar"); mudaMao("aberta");
        await espera(1500, id); await pisca(id); await espera(700, id);
      },
      ola: async function (id) {
        pose("ola"); mudaMao("aberta");
        await espera(280, id);
        for (var i = 0; i < 9; i++) {
          alvoP.boca = sorteia(.5, 1); await espera(sorteia(100, 170), id);
          alvoP.boca = 0; await espera(sorteia(70, 130), id);
        }
        alvoP.boca = 0; await pisca(id); await espera(450, id);
      },
      pensando: async function (id) {
        pose("pensando"); mudaMao("dedo");
        for (;;) { await espera(sorteia(2600, 4800), id); await pisca(id); }
      },
      animada: async function (id) {
        olhoEstilo = "feliz";
        pose("animada"); mudaMao("aberta"); alvoP.boca = 1;
        for (var i = 0; i < 4; i++) {
          alvoP.esc = -.05; await espera(110, id);
          alvoP.esc = .04; alvoP.pulo = -16; brilhos(4); await espera(210, id);
          alvoP.pulo = 0; alvoP.esc = -.04; await espera(170, id);
          alvoP.esc = 0; if (i === 1) { alvoP.olhos = 0; } if (i === 2) { alvoP.olhos = 1; }
          await espera(120, id);
        }
        alvoP.boca = .6; await espera(450, id);
      },
      obrigada: async function (id) {
        olhoEstilo = "fechado";
        pose("obrigada"); mudaMao("mit");
        await espera(350, id);
        for (var i = 0; i < 2; i++) {
          alvoP.caby = 9; alvoP.cab = 0; alvoP.incl = 0; alvoP.esc = -.035; await espera(520, id);
          coracoes(3);
          alvoP.caby = 0; alvoP.esc = 0; await espera(480, id);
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
      if (nome !== "animada") olhoEstilo = "fechado";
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
      pronto: Promise.resolve(),
      destruir: function () { vez++; ativo = false; document.removeEventListener("visibilitychange", visivel); raiz.remove(); }
    };
  }

  window.Deb = { criar: criar };
})();
