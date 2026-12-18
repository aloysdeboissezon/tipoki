// Lab "Contraction musculaire": sarcomère animé (filaments glissants, ponts d'union), relation longueur-tension.
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, clamp = MED.clamp;
  var K = 120, CX = 260, THICK = 1.6, THIN = 1.0;   // px par µm, centre, longueurs en µm
  var LT = MED.pchip([[1.2, 0], [1.67, 0.84], [2.0, 1], [2.25, 1], [2.6, 0.82], [3.0, 0.5], [3.4, 0.2], [3.65, 0]]);

  var QUESTIONS = [
    { q: "Pendant la contraction d'un sarcomère, quelle bande garde une longueur constante ?", o: ["La bande I", "La bande A", "La zone H", "L'espace entre les deux stries Z, jamais"], a: 1, e: "La bande A correspond à la longueur des filaments épais de myosine, qui ne changent pas de longueur. Les bandes I et la zone H raccourcissent, car les filaments fins glissent entre les épais." },
    { q: "Quel est l'événement déclenchant de la contraction, au niveau des filaments fins ?", o: ["L'ATP se fixe sur la tropomyosine", "Le Ca²⁺ se fixe sur la troponine C", "La myosine se phosphoryle", "Le Na⁺ entre dans la myofibrille"], a: 1, e: "Le Ca²⁺ libéré par le réticulum sarcoplasmique se lie à la troponine C : la tropomyosine se déplace et découvre les sites de liaison de l'actine pour les têtes de myosine." },
    { q: "Après la mort, le muscle devient rigide (rigor mortis). Quelle est l'explication ?", o: ["Il y a trop de Ca²⁺ dans le muscle", "Il n'y a plus d'ATP pour détacher les têtes de myosine de l'actine", "Les filaments fins se rompent", "La troponine est détruite"], a: 1, e: "La fixation d'une nouvelle molécule d'ATP sur la tête de myosine la détache de l'actine. Sans ATP, les ponts d'union restent attachés : c'est la rigidité cadavérique." },
    { q: "Dans un sarcomère à 3,6 µm, que devient la force isométrique maximale ?", o: ["Elle est maximale", "Elle est presque nulle (plus de recouvrement)", "Elle est doublée", "Elle est indépendante de la longueur"], a: 1, e: "Au-delà d'environ 3,6 µm, les filaments fins et épais ne se recouvrent plus : aucun pont d'union ne peut se former. La force est maximale entre 2,0 et 2,2 µm environ." },
    { q: "Pourquoi une stimulation répétée à haute fréquence donne-t-elle un tétanos ?", o: ["Parce que le muscle fabrique plus de myosine", "Parce que le Ca²⁺ n'a pas le temps d'être recapté : l'activation reste élevée et les secousses fusionnent", "Parce que l'ATP augmente", "Parce que les sarcomères s'allongent"], a: 1, e: "Quand les stimulus se rapprochent, le Ca²⁺ cytosolique reste élevé entre deux secousses, les ponts d'union restent actifs et la force se somme jusqu'à un plateau." },
    { q: "Lors d'une contraction isotonique, que se passe-t-il pour la zone H ?", o: ["Elle s'allonge", "Elle rétrécit, voire disparaît", "Elle ne change pas", "Elle devient la bande A"], a: 1, e: "La zone H est la partie centrale du filament épais sans filaments fins. Quand les filaments fins glissent vers le centre, elle se réduit puis disparaît." }
  ];

  function build() {
    var W = 520, H = 215, svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Sarcomère : filaments fins d'actine et filaments épais de myosine" });
    svg.appendChild(s("rect", { width: W, height: H, fill: "#0b1220" }));
    var thickY = [80, 105, 130], thinY = [67, 92, 118, 143];
    var zl = s("rect", { y: 40, width: 7, height: 130, rx: 2, fill: "#f2c14e" }), zr = s("rect", { y: 40, width: 7, height: 130, rx: 2, fill: "#f2c14e" });
    var thinL = [], thinR = [], thick = [];
    thinY.forEach(function (y) {
      thinL.push(s("line", { y1: y, y2: y, stroke: "#4fd0ee", "stroke-width": 3.4, "stroke-linecap": "round" }));
      thinR.push(s("line", { y1: y, y2: y, stroke: "#4fd0ee", "stroke-width": 3.4, "stroke-linecap": "round" }));
    });
    var sites = s("g");
    thinL.concat(thinR).forEach(function (l) { svg.appendChild(l); });
    thickY.forEach(function (y) { var r = s("rect", { y: y - 4.5, height: 9, rx: 4.5, fill: "#e5384f" }); thick.push(r); svg.appendChild(r); });
    svg.appendChild(zl); svg.appendChild(zr);
    var mline = s("line", { x1: CX, x2: CX, y1: 48, y2: 162, stroke: "#8fa3cc", "stroke-dasharray": "3 4" });
    svg.appendChild(mline);
    // têtes de myosine
    var heads = [];
    thickY.forEach(function (y, ri) {
      [-1, 1].forEach(function (side) {
        for (var i = 0; i < 6; i++) {
          var dir = (i + ri) % 2 ? 1 : -1, off = 20 + i * 14.5;
          var ln = s("line", { stroke: "#ff9aa6", "stroke-width": 2.4, "stroke-linecap": "round" });
          svg.appendChild(ln);
          heads.push({ el: ln, x: CX + side * off, y: y, side: side, dir: dir, ph: Math.random(), tipRow: y + dir * 12.5 });
        }
      });
    });
    // sites de liaison révélés par le Ca2+
    var siteDots = [];
    // légendes
    var bandA = s("g"), bandI = s("g"), bandH = s("g");
    function bracket(g, col, label) {
      var l = s("line", { stroke: col, "stroke-width": 2 }), t = s("text", { fill: col, "font-size": 11, "text-anchor": "middle", y: 203 }, label);
      g.appendChild(l); g.appendChild(t); svg.appendChild(g); g.line = l; g.t = t;
    }
    bracket(bandA, "#ff8a99", "Bande A"); bracket(bandH, "#ffe08a", "H"); bracket(bandI, "#7fe3ff", "I");
    var iR = s("g"); bracket(iR, "#7fe3ff", "I");
    svg.appendChild(s("text", { x: 14, y: 20, fill: "#9fb0d0", "font-size": 11 }, "Strie Z"));
    svg.appendChild(s("text", { x: CX, y: 20, fill: "#9fb0d0", "font-size": 11, "text-anchor": "middle" }, "ligne M"));
    return { svg: svg, thinL: thinL, thinR: thinR, thick: thick, zl: zl, zr: zr, heads: heads, bandA: bandA, bandI: bandI, bandH: bandH, iR: iR, thinY: thinY, thickY: thickY };
  }
  function buildPlot() {
    var W = 520, H = 190, L = 40, R = 14, T = 14, B = 28, svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Relation longueur-tension du sarcomère" });
    function x(sl) { return L + (sl - 1.2) / (3.8 - 1.2) * (W - L - R); } function y(f) { return T + (1.05 - f) / 1.05 * (H - T - B); }
    svg.appendChild(s("rect", { width: W, height: H, fill: "#0b1220" }));
    [0, 0.5, 1].forEach(function (f) { svg.appendChild(s("line", { x1: L, x2: W - R, y1: y(f), y2: y(f), stroke: "#1c2a44" })); svg.appendChild(s("text", { x: L - 6, y: y(f) + 4, fill: "#6f82a8", "font-size": 10, "text-anchor": "end" }, MED.fmt(f * 100, 0) + " %")); });
    [1.5, 2, 2.5, 3, 3.5].forEach(function (v) { svg.appendChild(s("text", { x: x(v), y: H - 12, fill: "#6f82a8", "font-size": 10, "text-anchor": "middle" }, MED.fmt(v, 1))); });
    svg.appendChild(s("text", { x: W - R, y: T + 10, fill: "#6f82a8", "font-size": 10, "text-anchor": "end" }, "force selon la longueur du sarcomère (µm)"));
    svg.appendChild(s("rect", { x: x(2.0), y: T, width: x(2.25) - x(2.0), height: H - T - B, fill: "#38f5a2", opacity: 0.08 }));
    var d = ""; for (var sl = 1.2; sl <= 3.66; sl += 0.02) d += (d ? "L" : "M") + x(sl).toFixed(1) + " " + y(LT(sl)).toFixed(1);
    svg.appendChild(s("path", { d: d, fill: "none", stroke: "#8fa3cc", "stroke-width": 2 }));
    var f = s("line", { stroke: "#38f5a2", "stroke-width": 1.5, "stroke-dasharray": "3 3", y1: T, y2: H - B }), dot = s("circle", { r: 5.5, fill: "#38f5a2" });
    svg.appendChild(f); svg.appendChild(dot);
    return { svg: svg, x: x, y: y, line: f, dot: dot };
  }

  MED.registerLab({
    id: "muscle",
    sub: "Zoom sur un sarcomère. Libère du Ca²⁺, coupe l'ATP, change la longueur de départ et regarde les filaments, les ponts d'union et la force.",
    mount: function (root, ctx) {
      var sk = build(), pl = buildPlot();
      var mode = "iso", SL0 = 2.2, load = 0.3, atp = true, rigid = false, rigidAct = 0, act = 0, c = 0, tw = [], tetanus = false, tetV = 0, now = 0, SL = SL0, F = 0;
      var stage = h("div", { class: "stage" }, sk.svg, pl.svg);
      var kv = {}, dl = h("dl", { class: "kv" });
      [["Longueur du sarcomère", "sl"], ["Bande A", "a"], ["Bande I (par côté)", "i"], ["Zone H", "h"], ["Ca²⁺ cytosolique", "ca"], ["Ponts d'union actifs", "xb"], ["Force développée", "f"]].forEach(function (r) { var dd = h("dd"); kv[r[1]] = dd; dl.appendChild(h("dt", null, r[0])); dl.appendChild(dd); });
      var phase = h("p", { class: "phase" }), ptxt = h("p");
      var live = h("div", { class: "panel live" }, h("h3", null, "En ce moment"), phase, ptxt, dl);
      var clock = new MED.Clock(function (tt, dt) { tick(dt || 0); }, { speed: 1 });

      function tick(dt) {
        now += dt;
        // Ca2+ : secousses (impulsions) + tétanos
        var tv = 0, i;
        for (i = tw.length - 1; i >= 0; i--) { var a = now - tw[i]; if (a > 3) { tw.splice(i, 1); continue; } var u = a / 0.25; tv = Math.max(tv, u * Math.exp(1 - u)); }
        tetV += (tetanus ? 1 - tetV : -tetV) * Math.min(1, dt * (tetanus ? 7 : 4));
        c = Math.max(tv, tetV);
        var a0 = Math.pow(c, 2.2) / (Math.pow(c, 2.2) + Math.pow(0.3, 2.2));
        a0 = clamp(a0 * 1.05, 0, 1);
        if (!atp && a0 > 0.6 && !rigid) { rigid = true; rigidAct = 1; }
        if (atp && rigid) rigid = false;
        act = rigid ? rigidAct : a0;
        if (mode === "iso") SL = SL0; else SL = Math.max(1.65, SL0 - act * (1 - load) * 0.55);
        var lt = LT(SL);
        F = mode === "iso" ? act * lt : act * Math.min(lt, load);
        draw(dt);
      }
      function draw(dt) {
        var half = SL * K / 2, zL = CX - half, zR = CX + half, thickL = CX - THICK * K / 2, thickR = CX + THICK * K / 2;
        sk.zl.setAttribute("x", zL - 7); sk.zr.setAttribute("x", zR);
        sk.thick.forEach(function (r) { r.setAttribute("x", thickL); r.setAttribute("width", THICK * K); });
        sk.thinL.forEach(function (l) { l.setAttribute("x1", zL); l.setAttribute("x2", zL + THIN * K); });
        sk.thinR.forEach(function (l) { l.setAttribute("x1", zR); l.setAttribute("x2", zR - THIN * K); });
        // têtes
        var nAtt = 0, nPot = 0;
        sk.heads.forEach(function (hd) {
          var inL = hd.side < 0 ? (hd.x > zL && hd.x < zL + THIN * K) : (hd.x < zR && hd.x > zR - THIN * K);
          var inOther = hd.side < 0 ? (hd.x > zR - THIN * K && hd.x < zR) : (hd.x < zL + THIN * K && hd.x > zL);
          var can = inL || inOther;
          if (can) nPot++;
          var cyc;
          if (rigid) cyc = 0.62;
          else if (!can || act < 0.04) cyc = -1;
          else { hd.ph = (hd.ph + dt * (0.5 + 1.5 * act) * (mode === "iso" ? 1 : 1.3)) % 1; cyc = hd.ph; }
          var x0 = hd.x, y0 = hd.y + hd.dir * 4.5, dx, dy = hd.dir * 12, att = false;
          if (cyc < 0) { dx = hd.side * 6; dy = hd.dir * 8; hd.el.setAttribute("stroke", "#c26a76"); }
          else if (cyc < 0.25) { dx = hd.side * 6; dy = hd.dir * 8.5; hd.el.setAttribute("stroke", "#c26a76"); }          // détachée, armée
          else if (cyc < 0.7) { var p = (cyc - 0.25) / 0.45; dx = hd.side * (6 - 12 * p); dy = hd.dir * 8.5 + hd.dir * 4 * Math.sin(p * Math.PI) * 0; att = true; hd.el.setAttribute("stroke", "#ffd36a"); }    // liée : coup de rame
          else { dx = hd.side * -6; dy = hd.dir * 8.5; hd.el.setAttribute("stroke", "#c26a76"); }                      // relâchement
          if (att) nAtt++;
          hd.el.setAttribute("x1", x0); hd.el.setAttribute("y1", y0); hd.el.setAttribute("x2", x0 + dx); hd.el.setAttribute("y2", y0 + dy);
        });
        // bandes
        var iLen = (SL - THICK) / 2 * K, hLen = Math.max(0, (SL - 2 * THIN) * K);
        function setB(g, x1, x2, txt) { g.line.setAttribute("x1", x1); g.line.setAttribute("x2", x2); g.line.setAttribute("y1", 188); g.line.setAttribute("y2", 188); g.t.setAttribute("x", (x1 + x2) / 2); if (txt != null) g.t.textContent = txt; }
        setB(sk.bandA, thickL, thickR, "Bande A");
        setB(sk.bandI, zL, thickL, iLen > 22 ? "I" : "");
        setB(sk.iR, thickR, zR, iLen > 22 ? "I" : "");
        setB(sk.bandH, CX - hLen / 2, CX + hLen / 2, hLen > 14 ? "H" : ""); sk.bandH.line.setAttribute("y1", 180); sk.bandH.line.setAttribute("y2", 180); sk.bandH.t.setAttribute("y", 212);
        sk.bandH.style.display = hLen > 2 ? "" : "none";
        // courbe
        pl.line.setAttribute("x1", pl.x(SL)); pl.line.setAttribute("x2", pl.x(SL)); pl.dot.setAttribute("cx", pl.x(SL)); pl.dot.setAttribute("cy", pl.y(clamp(F, 0, 1.03)));
        kv.sl.textContent = MED.fmt(SL, 2) + " µm"; kv.a.textContent = MED.fmt(THICK, 2) + " µm (constante)"; kv.i.textContent = MED.fmt((SL - THICK) / 2, 2) + " µm";
        kv.h.textContent = hLen > 2 ? MED.fmt(hLen / K, 2) + " µm" : "disparue"; kv.ca.textContent = MED.fmt(c * 100, 0) + " % du max";
        kv.xb.textContent = nPot ? MED.fmt(nAtt / Math.max(1, nPot) * 100, 0) + " % des têtes en prise" : "aucun recouvrement";
        kv.f.textContent = MED.fmt(F * 100, 0) + " % de Fmax";
        var st = rigid ? 0 : act > 0.15 ? 1 : 2;
        var tx = rigid ? ["Rigidité (plus d'ATP)", "Les têtes de myosine restent accrochées à l'actine : sans nouvelle molécule d'ATP, elles ne peuvent pas se détacher. C'est le mécanisme de la rigidité cadavérique."] :
          act > 0.15 ? ["Contraction", "Le Ca²⁺ s'est lié à la troponine : les sites de l'actine sont découverts. Chaque tête de myosine s'attache, fait un coup de rame, se détache grâce à l'ATP, puis recommence."] :
            ["Repos", "Peu de Ca²⁺ : la tropomyosine masque les sites de liaison de l'actine. Les têtes de myosine ne peuvent pas s'attacher."];
        phase.textContent = tx[0]; ptxt.textContent = tx[1];
      }

      var chips = function (label, items, cb, startKey) {
        var box = h("div", { class: "chips", role: "group", "aria-label": label }, h("span", { class: "lbl" }, label));
        items.forEach(function (it) { var b = h("button", { type: "button", class: "chip", "aria-pressed": it[0] === startKey ? "true" : "false" }, it[1]); b.onclick = function () { cb(it[0]);[].forEach.call(box.querySelectorAll(".chip"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }; box.appendChild(b); });
        return box;
      };
      var modeBox = chips("Type", [["iso", "Isométrique (longueur fixe)"], ["tonic", "Isotonique (charge fixe)"]], function (k) { mode = k; loadR.style.display = k === "tonic" ? "" : "none"; }, "iso");
      var atpBox = chips("ATP", [["on", "Disponible"], ["off", "Épuisé"]], function (k) { atp = k === "on"; }, "on");
      var slR = MED.range({ label: "Longueur de départ", min: 1.4, max: 3.6, step: 0.05, value: SL0, unit: "µm", digits: 2, onInput: function (v) { SL0 = v; } });
      var loadR = MED.range({ label: "Charge à soulever", min: 5, max: 95, step: 5, value: 30, unit: "% de Fmax", onInput: function (v) { load = v / 100; } }); loadR.style.display = "none";
      var twBtn = h("button", { type: "button", class: "btn" }, "⚡ Une secousse"); twBtn.onclick = function () { tw.push(now); if (!clock.playing) clock.play(); };
      var tetBtn = h("button", { type: "button", class: "btn", "aria-pressed": "false" }, "⚡⚡⚡ Tétanos (maintenir)"); tetBtn.onclick = function () { tetanus = !tetanus; tetBtn.setAttribute("aria-pressed", tetanus ? "true" : "false"); tetBtn.textContent = tetanus ? "Arrêter le tétanos" : "⚡⚡⚡ Tétanos (maintenir)"; if (!clock.playing) clock.play(); };
      var rst = h("button", { type: "button", class: "btn" }, "Réinitialiser"); rst.onclick = function () { tw = []; tetanus = false; tetV = 0; rigid = false; tetBtn.textContent = "⚡⚡⚡ Tétanos (maintenir)"; tetBtn.setAttribute("aria-pressed", "false"); atp = true; [].forEach.call(atpBox.querySelectorAll(".chip"), function (x, i) { x.setAttribute("aria-pressed", i === 0 ? "true" : "false"); }); };
      var controls = MED.controls({ clock: clock, stepSize: 0.05, speeds: [0.25, 0.5, 1, 2] });
      var left = h("div", null, stage, controls, h("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", margin: "10px 0" } }, twBtn, tetBtn, rst), h("div", { class: "params" }, slR, loadR), h("div", { style: { marginTop: "10px" } }, modeBox), h("div", { style: { marginTop: "8px" } }, atpBox));
      var qi = 0, qHost = h("div");
      function nextQ() { MED.clear(qHost); var box = MED.predict(QUESTIONS[qi % QUESTIONS.length], function () { if (ctx && ctx.done) ctx.done(); }); var nb = h("button", { type: "button", class: "btn", style: { marginTop: "8px" } }, "Question suivante →"); nb.onclick = function () { qi++; nextQ(); }; box.appendChild(nb); qHost.appendChild(box); }
      nextQ();
      var recall = h("div", { class: "panel recall" }, h("h3", null, "À retenir"),
        h("ul", null,
          h("li", null, "Sarcomère = strie Z → strie Z. Bande A = filament épais (constante). Bandes I et zone H raccourcissent à la contraction."),
          h("li", null, "Ca²⁺ → troponine C → déplacement de la tropomyosine → liaison actine-myosine."),
          h("li", null, "Cycle des ponts d'union : liaison, coup de rame (libération du Pi puis de l'ADP), fixation d'ATP = détachement, hydrolyse de l'ATP = ré-armement."),
          h("li", null, "Force maximale pour un sarcomère d'environ 2,0 à 2,2 µm (recouvrement optimal) ; nulle vers 3,6 µm."),
          h("li", null, "Muscle squelettique : couplage excitation-contraction par la liaison DHPR-RyR1 ; relaxation par recapture du Ca²⁺ via SERCA.")),
        h("div", { class: "mnemo" }, "Les durées de l'animation sont ralenties pour qu'on voie le cycle. Dans un vrai muscle, une secousse dure quelques dizaines de millisecondes."));
      root.appendChild(left); root.appendChild(h("div", { class: "side" }, live, qHost, recall));
      tick(0);
      if (!MED.reduced()) { clock.play(); setTimeout(function () { tw.push(now); }, 600); } else { tw.push(now - 0.25); tick(0); }
      return { destroy: function () { clock.destroy(); } };
    }
  });
})();
