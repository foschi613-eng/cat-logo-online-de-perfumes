/* Déb — personagem da assistente virtual: desenho e animações.
   Uso:  const deb = Deb.criar(elemento, { altura: 220, base: "img/deb/" });
         deb.estado("acenar");            // parada | falando | acenar | ola | animada | pensando | obrigada | borrifar
         deb.falar(2500);                 // fala por 2,5 s e volta a ficar parada
*/
(function () {
  "use strict";

  var QUADROS = [
    "parada", "parada-pisca", "parada-fala", "parada2",
    "aceno1", "aceno2", "aceno2-pisca", "aceno-fala",
    "animada", "animada-fechada", "pensando", "obrigada"
  ];
  var CONTINUOS = { parada: 1, falando: 1, pensando: 1 };
  var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function sorteia(a, b) { return a + Math.random() * (b - a); }

  function criar(alvo, opc) {
    opc = opc || {};
    var base = opc.base || "img/deb/";
    var raiz = document.createElement("div");
    raiz.className = "deb";
    raiz.setAttribute("role", "img");
    raiz.setAttribute("aria-label", "Déb, a assistente virtual");
    if (opc.altura) raiz.style.setProperty("--deb-h", opc.altura + "px");
    raiz.innerHTML =
      '<div class="deb-corpo"><div class="deb-figura"></div></div>' +
      '<div class="deb-fx"><div class="deb-pensa"><i></i><i></i><i></i></div></div>';
    var figura = raiz.querySelector(".deb-figura");
    var fx = raiz.querySelector(".deb-fx");
    var imgs = {};
    QUADROS.forEach(function (q) {
      var im = new Image();
      im.alt = "";
      im.decoding = "async";
      im.draggable = false;
      im.src = base + q + ".webp";
      figura.appendChild(im);
      imgs[q] = im;
    });
    alvo.appendChild(raiz);

    var vez = 0;          // muda a cada troca de estado; cancela o roteiro anterior
    var atual = "";
    var quadro = "";
    var ouvintes = [];

    function mostra(q) {
      if (q === quadro) return;
      if (quadro) imgs[quadro].classList.remove("on");
      imgs[q].classList.add("on");
      quadro = q;
    }

    function espera(ms, id) {
      return new Promise(function (ok) {
        setTimeout(function () { if (id === vez) ok(); }, ms);
      });
    }

    // partícula em coordenadas da tela do sprite (0–400 × 0–360)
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
        particula(cor ? "coracao" : "brilho",
          sorteia(60, 350), sorteia(40, 230), sorteia(-25, 25), sorteia(-70, -30),
          sorteia(900, 1500), cor ? "♥" : "✦");
      }
    }

    function coracoes(n) {
      for (var i = 0; i < n; i++) {
        particula("coracao", sorteia(110, 290), sorteia(60, 160), sorteia(-30, 30), sorteia(-90, -50), sorteia(1100, 1700), "♥");
      }
    }

    async function pisca(id, aberto, fechado) {
      mostra(fechado); await espera(120, id);
      mostra(aberto);
      if (Math.random() < .22) {
        await espera(130, id); mostra(fechado); await espera(110, id); mostra(aberto);
      }
    }

    async function borrifa(id) {
      raiz.classList.add("deb-borrifa");
      for (var i = 0; i < 2; i++) {
        mostra("parada2");
        for (var k = 0; k < 4; k++) particula("nevoa", 66, 176, sorteia(-46, -8), sorteia(-52, -14), sorteia(700, 1100));
        await espera(150, id);
        mostra("parada"); await espera(170, id);
      }
      raiz.classList.remove("deb-borrifa");
    }

    var ROTEIROS = {
      parada: async function (id) {
        mostra("parada");
        var voltas = 0, proximo = Math.round(sorteia(2, 4));
        for (;;) {
          await espera(sorteia(2200, 5200), id);
          await pisca(id, "parada", "parada-pisca");
          if (++voltas >= proximo && !calmo) {
            voltas = 0; proximo = Math.round(sorteia(3, 5));
            await espera(sorteia(500, 1200), id);
            await borrifa(id);
          }
        }
      },
      borrifar: async function (id) {
        mostra("parada"); await espera(150, id);
        await borrifa(id); await espera(250, id);
      },
      falando: async function (id) {
        var silabas = 0;
        for (;;) {
          mostra("parada-fala"); await espera(sorteia(90, 170), id);
          mostra("parada"); await espera(sorteia(60, 140), id);
          if (++silabas % 7 === 0) {
            await espera(sorteia(180, 380), id);
            if (Math.random() < .6) await pisca(id, "parada", "parada-pisca");
          }
        }
      },
      acenar: async function (id) {
        for (var i = 0; i < 5; i++) {
          mostra("aceno1"); await espera(170, id);
          mostra("aceno2"); await espera(170, id);
        }
        await espera(250, id);
        await pisca(id, "aceno2", "aceno2-pisca");
        await espera(350, id);
      },
      ola: async function (id) {
        for (var i = 0; i < 5; i++) {
          mostra("aceno-fala"); await espera(150, id);
          mostra("aceno1"); await espera(140, id);
          mostra("aceno-fala"); await espera(130, id);
          mostra("aceno2"); await espera(160, id);
        }
        await pisca(id, "aceno2", "aceno2-pisca");
        await espera(300, id);
      },
      animada: async function (id) {
        for (var i = 0; i < 7; i++) {
          mostra("animada"); brilhos(3); await espera(210, id);
          mostra("animada-fechada"); await espera(160, id);
        }
        mostra("animada"); await espera(350, id);
      },
      pensando: async function (id) {
        mostra("pensando");
        for (;;) await espera(60000, id);
      },
      obrigada: async function (id) {
        mostra("obrigada");
        for (var i = 0; i < 2; i++) {
          await espera(450, id); coracoes(3); await espera(800, id);
        }
      }
    };

    function estado(nome, depois) {
      if (!ROTEIROS[nome]) nome = "parada";
      var id = ++vez;
      var visual = nome === "borrifar" ? "parada" : nome;
      raiz.classList.remove("deb-borrifa");
      fx.querySelectorAll(".deb-p").forEach(function (e) { e.remove(); });
      if (visual !== atual) {
        if (atual) raiz.classList.remove("deb--" + atual);
        raiz.classList.add("deb--" + visual);
        raiz.classList.remove("deb-troca");
        void raiz.offsetWidth;
        raiz.classList.add("deb-troca");
        atual = visual;
      }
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

    return {
      elemento: raiz,
      estado: estado,
      falar: falar,
      aoMudar: function (f) { ouvintes.push(f); },
      pronto: Promise.all(QUADROS.map(function (q) {
        return imgs[q].decode ? imgs[q].decode().catch(function () {}) : Promise.resolve();
      })),
      destruir: function () { vez++; raiz.remove(); }
    };
  }

  window.Deb = { criar: criar, quadros: QUADROS };
})();
