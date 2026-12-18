// Lab "Rein": filtration glomérulaire (forces de Starling), néphron animé, concentration des urines, glycosurie.
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, clamp = MED.clamp;

  // ---- modèle à l'état stationnaire ----
  function model(p) {
    var autoreg = p.auto && p.map >= 80 && p.map <= 180, flowF = autoreg ? 1 : clamp(p.map / 93, 0.15, 2);
    var PGC = 55 * (1 - 0.25 * p.aff + 0.25 * p.eff) * (autoreg ? 1 : clamp(0.35 + 0.65 * flowF, 0.2, 1.6));
    var RPF = 650 * (1 - 0.3 * p.aff - 0.3 * p.eff) * (autoreg ? 1 : flowF);
    var PBS = p.pbs, Kf = 125 / 8, gfr = 0, ff = 0.19, pi = 32, i;
    for (i = 0; i < 12; i++) { pi = 28 + 20 * ff; gfr = clamp(Kf * (PGC - PBS - pi), 0, 250); ff = clamp(gfr / Math.max(RPF, 60), 0, 0.6); }
    var net = PGC - PBS - pi;
    var tal = p.furo ? 0.25 : 1, grad = 0.25 + 0.75 * tal;
    var naF = gfr * 0.14 * 1440;                          // mmol/j filtrés
    var fr = 0.65 + 0.25 * tal + 0.05 + 0.02 + 0.02 * p.ald;
    var fe = clamp(1 - fr, 0.002, 0.6), naE = naF * fe;
    var glyc = Math.max(0, (p.glu - 10)) * gfr * 1.44 * 0.9;   // mmol/j
    var load = clamp(600 + (naE - 150) * 2 + glyc, 250, 6000);
    var uosm = 100 + 1100 * p.adh * grad;
    var uvol = gfr < 1 ? 0 : load / uosm * 1000;           // mL/j
    var q1 = gfr * 0.35, q2 = gfr * (0.35 - 0.15 * grad), q3 = q2 * 0.6, q4 = Math.min(q3 * 0.95, uvol / 1440);
    return { PGC: PGC, PBS: PBS, pi: pi, net: net, gfr: gfr, ff: ff, RPF: RPF, naE: naE, fe: fe, uosm: uosm, uvol: uvol, glyc: glyc, grad: grad, q: [gfr, q1, q2, q3, q4], autoreg: autoreg, load: load };
  }

  var QUESTIONS = [
    { q: "Une constriction de l'artériole afférente (par exemple sous AINS) fait :", o: ["DFG ↑ car la pression augmente en amont", "DFG ↓ car la pression dans le glomérule diminue", "DFG inchangé", "DFG ↑ car le débit augmente"], a: 1, e: "L'artériole afférente amène le sang au glomérule. Si elle se contracte, la pression hydrostatique capillaire glomérulaire (PGC) et le débit plasmatique rénal diminuent : le DFG baisse. C'est pourquoi les AINS peuvent induire une insuffisance rénale fonctionnelle." },
    { q: "Une constriction de l'artériole efférente (angiotensine II) fait, au début :", o: ["DFG ↑ (PGC ↑)", "DFG ↓", "DFG inchangé et PGC ↓", "Arrêt de la filtration"], a: 0, e: "L'artériole efférente est la sortie du glomérule : en la resserrant on élève la pression en amont (PGC) et la filtration augmente, au prix d'une fraction de filtration plus grande. Un blocage de l'angiotensine II (IEC, sartans) dilate l'efférente et peut abaisser le DFG." },
    { q: "Une obstruction des voies urinaires (calcul, adénome prostatique) fait baisser le DFG. Pourquoi ?", o: ["La pression oncotique plasmatique diminue", "La pression dans la chambre urinaire (PBS) augmente et s'oppose à la filtration", "Le débit sanguin rénal augmente", "La perméabilité du glomérule augmente"], a: 1, e: "Pression de filtration nette = PGC − PBS − πGC. L'obstacle élève PBS : la pression nette diminue, donc le DFG baisse." },
    { q: "À partir de quelle glycémie environ apparaît une glycosurie (seuil rénal du glucose) ?", o: ["5 mmol/L", "10 mmol/L (≈ 1,8 g/L)", "20 mmol/L", "Elle apparaît dès que la glycémie dépasse la normale"], a: 1, e: "Les transporteurs SGLT du tube proximal sont saturables. Au-delà d'environ 10 mmol/L de glycémie, du glucose reste dans l'urine et entraîne de l'eau avec lui : polyurie osmotique, d'où la polyurie du diabète déséquilibré." },
    { q: "Le furosémide (diurétique de l'anse) agit en bloquant le cotransporteur NKCC2. Quelle conséquence sur la concentration des urines ?", o: ["Urines plus concentrées", "Urines moins concentrées, plus abondantes : le gradient cortico-papillaire est dissipé", "Aucune conséquence", "Urines plus acides uniquement"], a: 1, e: "Le NKCC2 de la branche ascendante large crée le gradient osmotique de la médullaire. Bloqué, le gradient disparaît : l'ADH ne peut plus concentrer les urines. Volume urinaire ↑, Na⁺ excrété ↑." },
    { q: "Quel est le rôle de l'ADH (vasopressine) ?", o: ["Augmenter la perméabilité à l'eau du tube collecteur (aquaporines 2)", "Augmenter la filtration glomérulaire", "Diminuer la réabsorption du Na⁺ dans le tube proximal", "Bloquer l'aldostérone"], a: 0, e: "L'ADH recrute des aquaporines 2 dans les cellules principales du collecteur : l'eau suit le gradient osmotique vers la médullaire, et l'urine devient concentrée (jusqu'à environ 1 200 mOsm/L)." },
    { q: "Dans quel intervalle de pression artérielle moyenne le DFG reste-t-il à peu près constant (autorégulation) ?", o: ["30 à 60 mmHg", "80 à 180 mmHg", "180 à 250 mmHg", "Il varie proportionnellement à la pression"], a: 1, e: "Entre environ 80 et 180 mmHg, la réponse myogénique et le rétrocontrôle tubulo-glomérulaire ajustent le tonus de l'artériole afférente : le DFG reste stable. Hors de cet intervalle, il suit la pression." }
  ];

  var PATH = [
    [[60, 62], [60, 112], [100, 112], [100, 92], [140, 92], [140, 112]],       // 0 tube proximal
    [[150, 112], [150, 262]],                                                    // 1 branche descendante
    [[150, 262], [172, 288], [190, 288], [210, 262], [210, 112]],                // 2 anse + ascendante
    [[210, 112], [250, 112], [250, 92], [290, 92], [290, 112]],                  // 3 tube distal
    [[330, 112], [330, 300]]                                                     // 4 collecteur
  ];
  var COL = ["#f2a65a", "#6fb8ff", "#8f9cff", "#e08fd0", "#58d6a2"];
  function segLen(pts) { var L = 0; for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
  function pointAt(pts, u) { var L = segLen(pts) * u, i; for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (L <= d) { var f = d ? L / d : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; } L -= d; } return pts[pts.length - 1]; }

  function build() {
    var W = 520, H = 330, svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Néphron : glomérule, tube proximal, anse de Henle, tube distal, tube collecteur" });
    svg.appendChild(s("defs", null, s("linearGradient", { id: "med", x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0, "stop-color": "#7a3a8f", "stop-opacity": 0.05 }), s("stop", { offset: 1, "stop-color": "#c94fa0", "stop-opacity": 0.9 }))));
    svg.appendChild(s("rect", { width: W, height: H, fill: "#0b1220" }));
    svg.appendChild(s("rect", { x: 0, y: 0, width: W, height: 130, fill: "#1a1630" }));
    var medu = s("rect", { x: 120, y: 130, width: 240, height: 180, fill: "url(#med)", opacity: 0.6 }); svg.appendChild(medu);
    svg.appendChild(s("text", { x: 8, y: 16, fill: "#8d82b8", "font-size": 10 }, "CORTEX")); svg.appendChild(s("text", { x: 8, y: 146, fill: "#c98fb8", "font-size": 10 }, "MÉDULLAIRE"));
    var gtxt = s("g"); [["300", 140], ["600", 200], ["900", 255], ["1200", 300]].forEach(function (g) { gtxt.appendChild(s("text", { x: 410, y: g[1], fill: "#e7a4d0", "font-size": 10 }, g[0] + " mOsm")); }); svg.appendChild(gtxt);
    var tubes = [];
    PATH.forEach(function (pts, i) {
      var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join("L");
      var tb = s("path", { d: d, fill: "none", stroke: COL[i], "stroke-width": i === 0 ? 13 : 10, "stroke-linejoin": "round", "stroke-linecap": "round", opacity: 0.35 }); svg.appendChild(tb); tubes.push(tb);
      svg.appendChild(s("path", { d: d, fill: "none", stroke: "#0b1220", "stroke-width": i === 0 ? 6 : 4, "stroke-linejoin": "round", "stroke-linecap": "round" }));
    });
    svg.appendChild(s("line", { x1: 290, y1: 112, x2: 330, y2: 112, stroke: "#58d6a2", "stroke-width": 8, opacity: 0.35 }));
    // glomérule
    var glom = s("g"); glom.appendChild(s("circle", { cx: 60, cy: 40, r: 24, fill: "#241d3f", stroke: "#8b7fd0", "stroke-width": 2 }));
    glom.appendChild(s("circle", { cx: 60, cy: 40, r: 14, fill: "#c4263d", opacity: 0.85 }));
    glom.appendChild(s("path", { d: "M12 22H46M12 58H46", stroke: "#e5384f", "stroke-width": 7, "stroke-linecap": "round" }));
    svg.appendChild(glom);
    function lab(x, y, t, c, a) { var e = s("text", { x: x, y: y, fill: c, "font-size": 10, "text-anchor": a || "middle" }, t); svg.appendChild(e); return e; }
    lab(24, 80, "artériole", "#ff8a99", "start"); lab(100, 14, "glomérule", "#b8aef0", "middle"); lab(30, 128, "Tube proximal", COL[0], "start");
    lab(166, 190, "Anse", COL[1], "start"); lab(222, 215, "Br. ascendante", COL[2], "start"); lab(270, 82, "Tube distal", COL[3], "middle"); lab(344, 205, "Collecteur", COL[4], "start");
    var qtxt = [];
    [[100, 140, "middle"], [144, 190, "end"], [218, 190, "start"], [270, 126, "middle"], [344, 280, "start"]].forEach(function (p, i) { qtxt.push(lab(p[0], p[1], "", "#fff", p[2])); });
    var out = lab(330, 322, "", "#58d6a2");
    // particules
    var parts = [];
    for (var i = 0; i < 70; i++) { var el = s("circle", { r: 3, fill: "#ffe9b8" }); svg.appendChild(el); parts.push({ el: el, seg: (i * 5 / 70) | 0, u: Math.random(), r: Math.random() }); }
    return { svg: svg, tubes: tubes, parts: parts, qtxt: qtxt, out: out, medu: medu };
  }
  function buildBars() {
    var W = 520, H = 130, svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Forces de Starling dans le glomérule" });
    svg.appendChild(s("rect", { width: W, height: H, fill: "#0b1220" }));
    var items = [["PGC", "#e5384f", 70], ["PBS", "#aab4c8", 190], ["πGC", "#6fb8ff", 310], ["Pression nette", "#38f5a2", 430]], bars = {};
    svg.appendChild(s("text", { x: 10, y: 14, fill: "#7f93bb", "font-size": 10 }, "Forces de filtration (mmHg)"));
    items.forEach(function (it) {
      var r = s("rect", { x: it[2] - 24, width: 48, rx: 4, fill: it[1] }), t = s("text", { x: it[2], "text-anchor": "middle", fill: "#e8eefc", "font-size": 11 }, ""), l = s("text", { x: it[2], y: H - 6, "text-anchor": "middle", fill: "#9fb0d0", "font-size": 10 }, it[0]);
      svg.appendChild(r); svg.appendChild(t); svg.appendChild(l); bars[it[0]] = { r: r, t: t };
    });
    svg.appendChild(s("text", { x: 130, y: 60, fill: "#7f93bb", "font-size": 18, "text-anchor": "middle" }, "−")); svg.appendChild(s("text", { x: 250, y: 60, fill: "#7f93bb", "font-size": 18, "text-anchor": "middle" }, "−")); svg.appendChild(s("text", { x: 370, y: 60, fill: "#7f93bb", "font-size": 18, "text-anchor": "middle" }, "="));
    return { svg: svg, bars: bars, H: H };
  }

  MED.registerLab({
    id: "rein",
    sub: "Un néphron qui filtre en direct. Joue sur les artérioles, la pression, l'ADH, le glucose et les diurétiques, et vois le DFG, la concentration et le volume des urines changer.",
    mount: function (root, ctx) {
      var P = { map: 93, aff: 0, eff: 0, pbs: 15, adh: 0.5, ald: 1, glu: 5, furo: false, auto: true }, M = model(P);
      var ne = build(), bars = buildBars(), stage = h("div", { class: "stage" }, ne.svg, bars.svg);
      var kv = {}, dl = h("dl", { class: "kv" });
      [["Pression nette de filtration", "net"], ["DFG", "gfr"], ["Fraction de filtration", "ff"], ["Excrétion fractionnelle Na⁺", "fe"], ["Osmolalité urinaire", "uo"], ["Diurèse", "uv"], ["Glucose urinaire", "gl"]].forEach(function (r) { var dd = h("dd"); kv[r[1]] = dd; dl.appendChild(h("dt", null, r[0])); dl.appendChild(dd); });
      var verdict = h("p", { class: "phase" }), vtxt = h("p");
      var live = h("div", { class: "panel live" }, h("h3", null, "Résultat"), verdict, vtxt, dl);
      var clock = new MED.Clock(function (tt, dt) { frame(dt || 0); }, { speed: 1 });
      function recompute() {
        M = model(P);
        ne.medu.setAttribute("opacity", (0.15 + 0.6 * M.grad * (0.3 + 0.7 * P.adh)).toFixed(2));
        var sc = 130 / 70, bh = function (v) { return clamp(v, 0, 70) * sc; };
        [["PGC", M.PGC], ["PBS", M.PBS], ["πGC", M.pi], ["Pression nette", Math.max(0, M.net)]].forEach(function (b) { var o = bars.bars[b[0]], hh = bh(b[1]) * 0.62, y = bars.H - 22 - hh; o.r.setAttribute("y", y); o.r.setAttribute("height", hh); o.t.setAttribute("y", y - 4); o.t.textContent = MED.fmt(b[1], 0); });
        kv.net.textContent = MED.fmt(M.net, 0) + " mmHg"; kv.gfr.textContent = MED.fmt(M.gfr, 0) + " mL/min"; kv.ff.textContent = MED.fmt(M.ff * 100, 0) + " %";
        kv.fe.textContent = MED.fmt(M.fe * 100, 1) + " %"; kv.uo.textContent = MED.fmt(M.uosm, 0) + " mOsm/kg"; kv.uv.textContent = M.uvol < 10 ? "anurie" : MED.fmt(M.uvol / 1000, 1) + " L/24 h";
        kv.gl.textContent = M.glyc > 5 ? MED.fmt(M.glyc, 0) + " mmol/24 h (glycosurie)" : "absent";
        var v = M.gfr < 15 ? ["Insuffisance rénale", "Le DFG est très bas : les déchets s'accumulent. Regarde la pression nette dans le schéma des forces."] :
          M.gfr < 60 ? ["DFG diminué", "Le DFG est sous 60 mL/min : c'est le seuil de l'insuffisance rénale chronique (stades 3 à 5) s'il persiste plus de 3 mois."] :
            M.uvol > 3000 ? ["Polyurie", "Plus de 3 L/jour. Cherche la cause : ADH basse, diurétique de l'anse, ou glycosurie osmotique."] :
              M.uvol < 400 ? ["Oligurie", "Moins de 400 mL/jour : l'urine est très concentrée ou la filtration est trop basse."] :
                ["Fonction rénale normale", "DFG ≈ 125 mL/min, diurèse environ 1 à 2 L/jour, urine concentrée selon l'ADH."];
        verdict.textContent = v[0]; vtxt.textContent = v[1];
        var q = M.q; [0, 1, 2, 3].forEach(function (i) { ne.qtxt[i].textContent = MED.fmt(q[i === 0 ? 1 : i === 1 ? 2 : i === 2 ? 2 : 3], 0) + " mL/min"; });
        ne.qtxt[0].textContent = MED.fmt(q[1], 0); ne.qtxt[1].textContent = MED.fmt(q[2], 0); ne.qtxt[2].textContent = MED.fmt(q[2], 0); ne.qtxt[3].textContent = MED.fmt(q[3], 0); ne.qtxt[4].textContent = MED.fmt(q[4], 1) + " mL/min";
        ne.out.textContent = "Urine : " + MED.fmt(M.uvol / 1000, 1) + " L/j"; ne.out.setAttribute("text-anchor", "middle");
        ne.tubes.forEach(function (tb, i) { tb.setAttribute("opacity", (0.18 + 0.5 * clamp(Math.sqrt(q[Math.min(4, i === 0 ? 1 : i === 1 ? 2 : i === 2 ? 2 : i === 3 ? 3 : 4)] / Math.max(M.q[0], 1)), 0, 1)).toFixed(2)); });
      }
      function frame(dt) {
        var q = M.q, q0 = Math.max(q[0], 1);
        ne.parts.forEach(function (pt) {
          var fr = [1, q[1] / q0, q[2] / q0, q[3] / q0, q[4] / q0][pt.seg];
          var spd = 30 + 90 * Math.sqrt(clamp(q[pt.seg] / 125, 0, 1.6)); if (pt.seg === 0) spd = 30 + 90 * Math.sqrt(clamp(q[0] / 125, 0, 1.6));
          pt.u += dt * spd / segLen(PATH[pt.seg]);
          if (pt.u >= 1) { pt.u = 0; pt.seg++; pt.r = Math.random(); if (pt.seg > 4) { pt.seg = 0; } }
          var p = pointAt(PATH[pt.seg], pt.u), keep = [1, q[1] / q0, q[2] / q0, q[3] / q0, Math.max(0.1, q[4] / q0 * 6)][pt.seg];
          var vis = clamp((Math.sqrt(keep) + 0.08 - pt.r) * 8, 0, 1) * (q[0] < 1 ? 0 : 1);
          ne.parts[0] && pt.el.setAttribute("cx", p[0].toFixed(1)); pt.el.setAttribute("cy", p[1].toFixed(1)); pt.el.setAttribute("opacity", vis.toFixed(2));
          pt.el.setAttribute("fill", pt.seg === 4 && P.glu > 10 ? "#ffd36a" : "#ffe9b8");
        });
      }
      function R(label, key, min, max, step, val, unit, fn, digits) { var r = MED.range({ label: label, min: min, max: max, step: step, value: val, unit: unit, digits: digits || 0, onInput: function (v) { fn(v); recompute(); } }); return r; }
      var rMap = R("Pression artérielle moyenne", "map", 50, 200, 5, 93, "mmHg", function (v) { P.map = v; });
      var rAff = R("Artériole afférente (− dilatée / + contractée)", "aff", -100, 100, 5, 0, "%", function (v) { P.aff = v / 100; });
      var rEff = R("Artériole efférente (− dilatée / + contractée)", "eff", -100, 100, 5, 0, "%", function (v) { P.eff = v / 100; });
      var rObs = R("Obstacle sur les voies urinaires (PBS)", "pbs", 10, 45, 1, 15, "mmHg", function (v) { P.pbs = v; });
      var rAdh = R("ADH (vasopressine)", "adh", 0, 100, 5, 50, "%", function (v) { P.adh = v / 100; });
      var rAld = R("Aldostérone", "ald", 0, 200, 10, 100, "%", function (v) { P.ald = v / 100; });
      var rGlu = R("Glycémie", "glu", 3, 30, 0.5, 5, "mmol/L", function (v) { P.glu = v; }, 1);
      function tog(label, on, fn) { var b = h("button", { type: "button", class: "chip", "aria-pressed": on ? "true" : "false" }, label); b.onclick = function () { var v = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", v ? "true" : "false"); fn(v); recompute(); }; return b; }
      var togs = h("div", { class: "chips" }, h("span", { class: "lbl" }, "Options"), tog("Autorégulation du DFG", true, function (v) { P.auto = v; }), tog("Furosémide (diurétique de l'anse)", false, function (v) { P.furo = v; }));
      var controls = MED.controls({ clock: clock, stepSize: 0.1, speeds: [0.5, 1, 2] });
      var left = h("div", null, stage, controls, h("div", { class: "params" }, rMap, rAff, rEff, rObs, rAdh, rAld, rGlu), h("div", { style: { marginTop: "10px" } }, togs));
      var qi = 0, qHost = h("div");
      function nextQ() { MED.clear(qHost); var box = MED.predict(QUESTIONS[qi % QUESTIONS.length], function () { if (ctx && ctx.done) ctx.done(); }); var nb = h("button", { type: "button", class: "btn", style: { marginTop: "8px" } }, "Question suivante →"); nb.onclick = function () { qi++; nextQ(); }; box.appendChild(nb); qHost.appendChild(box); }
      nextQ();
      var recall = h("div", { class: "panel recall" }, h("h3", null, "À retenir"),
        h("ul", null,
          h("li", null, "Pression nette = PGC − PBS − πGC ; DFG = Kf × pression nette ≈ 125 mL/min (180 L/jour)."),
          h("li", null, "Afférente contractée : DFG ↓. Efférente contractée : DFG ↑ (au début). AINS : afférente contractée ; IEC/sartans : efférente dilatée."),
          h("li", null, "Tube proximal : 65 % de l'eau et du Na⁺, tout le glucose (SGLT) jusqu'au seuil rénal (≈ 10 mmol/L)."),
          h("li", null, "Branche ascendante large : NKCC2, imperméable à l'eau : crée le gradient cortico-papillaire. Cible du furosémide."),
          h("li", null, "Collecteur : ADH → aquaporines 2 → urine concentrée ; aldostérone → Na⁺ réabsorbé (ENaC), K⁺ éliminé.")),
        h("div", { class: "mnemo" }, "Modèle simplifié (état stationnaire) : les ordres de grandeur sont réalistes, les courbes ne remplacent pas un cours de physiologie rénale."));
      root.appendChild(left); root.appendChild(h("div", { class: "side" }, live, qHost, recall));
      recompute();
      if (!MED.reduced()) clock.play(); else frame(0.5);
      return { destroy: function () { clock.destroy(); } };
    }
  });
})();
