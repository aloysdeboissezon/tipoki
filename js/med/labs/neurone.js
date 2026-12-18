// Lab "Potentiel d'action": modèle de Hodgkin-Huxley intégré en direct, membrane animée (canaux Na+/K+, ions).
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, clamp = MED.clamp;

  // ---- modèle (axone de calmar, 6,3 °C ; unités : mV, ms, mS/cm², µA/cm²) ----
  var GNA = 120, GK = 36, GL = 0.3, CM = 1, ENA = 60.6, KI = 140, REST_TARGET = -70;
  function rates(v) {
    var am = Math.abs(v + 40) < 1e-6 ? 1 : 0.1 * (v + 40) / (1 - Math.exp(-(v + 40) / 10));
    var bm = 4 * Math.exp(-(v + 65) / 18);
    var ah = 0.07 * Math.exp(-(v + 65) / 20);
    var bh = 1 / (1 + Math.exp(-(v + 35) / 10));
    var an = Math.abs(v + 55) < 1e-6 ? 0.1 : 0.01 * (v + 55) / (1 - Math.exp(-(v + 55) / 10));
    var bn = 0.125 * Math.exp(-(v + 65) / 80);
    return [am, bm, ah, bh, an, bn];
  }
  function steady(v) { var r = rates(v); return { m: r[0] / (r[0] + r[1]), h: r[2] / (r[2] + r[3]), n: r[4] / (r[4] + r[5]) }; }
  var s0 = steady(REST_TARGET);
  var EL = REST_TARGET + (GNA * Math.pow(s0.m, 3) * s0.h * (REST_TARGET - ENA) + GK * Math.pow(s0.n, 4) * (REST_TARGET - (61.5 * Math.log10(5 / KI)))) / GL;
  function nernstK(ko) { return 61.5 * Math.log10(ko / KI); }

  function Neuron() {
    this.reset();
  }
  Neuron.prototype.reset = function () {
    this.ko = 5; this.fNa = 1; this.fK = 1;
    this.V = REST_TARGET; var st = steady(this.V); this.m = st.m; this.h = st.h; this.n = st.n;
    this.t = 0; this.pulses = []; this.iconst = 0; this.INa = 0; this.IK = 0; this.dV = 0;
  };
  Neuron.prototype.step = function (dt) {
    var EK = nernstK(this.ko), I = this.iconst, t = this.t, i;
    for (i = 0; i < this.pulses.length; i++) { var p = this.pulses[i]; if (t >= p[0] && t < p[0] + p[1]) I += p[2]; }
    var r = rates(this.V);
    this.m += dt * (r[0] * (1 - this.m) - r[1] * this.m);
    this.h += dt * (r[2] * (1 - this.h) - r[3] * this.h);
    this.n += dt * (r[4] * (1 - this.n) - r[5] * this.n);
    this.INa = GNA * this.fNa * this.m * this.m * this.m * this.h * (this.V - ENA);
    this.IK = GK * this.fK * Math.pow(this.n, 4) * (this.V - EK);
    var IL = GL * (this.V - EL);
    this.dV = (I - this.INa - this.IK - IL) / CM;
    this.V += dt * this.dV;
    this.t += dt;
    if (this.pulses.length && this.pulses[0][0] + this.pulses[0][1] < t - 1) this.pulses.shift();
  };

  // ---- textes ----------------------------------------------------------------
  var TEXT = {
    rest: ["Repos", "La membrane est surtout perméable au K⁺ (canaux de fuite) : le potentiel reste proche de E(K⁺), vers −70 mV. Les canaux Na⁺ voltage-dépendants sont fermés mais prêts (porte h ouverte)."],
    dep: ["Dépolarisation", "Le seuil est franchi : des canaux Na⁺ s'ouvrent, le Na⁺ entre, ce qui dépolarise encore plus, donc ouvre d'autres canaux Na⁺. C'est une boucle de rétroaction positive : le potentiel monte vers E(Na⁺)."],
    rep: ["Repolarisation", "Les canaux Na⁺ s'inactivent (la porte h se ferme) pendant que les canaux K⁺ voltage-dépendants s'ouvrent : le K⁺ sort et ramène le potentiel vers le bas."],
    hyp: ["Hyperpolarisation", "Les canaux K⁺ se referment lentement : pendant ce temps le potentiel passe sous sa valeur de repos, proche de E(K⁺). Les canaux Na⁺ n'ont pas encore tous quitté l'état inactivé : c'est la période réfractaire."]
  };
  var QUESTIONS = [
    { q: "On ajoute de la tétrodotoxine (TTX), qui bloque les canaux Na⁺ voltage-dépendants. Que devient la réponse à un stimulus qui déclenchait un potentiel d'action ?", o: ["Le potentiel d'action est plus large", "Le potentiel d'action disparaît", "Le potentiel d'action est plus haut", "Rien ne change"], a: 1, e: "Sans entrée rapide de Na⁺, il n'y a pas de dépolarisation régénérative : le stimulus donne seulement une petite dépolarisation passive. Essaie : bouton TTX." },
    { q: "Le tétraéthylammonium (TEA) bloque les canaux K⁺ voltage-dépendants. Quel est l'effet principal sur le potentiel d'action ?", o: ["Il disparaît", "Il est raccourci", "Il est plus long, la repolarisation étant ralentie", "Le potentiel de repos devient positif"], a: 2, e: "La repolarisation dépend de la sortie de K⁺ et de l'inactivation du Na⁺. Sans K⁺ voltage-dépendant, elle est plus lente et le potentiel d'action s'allonge." },
    { q: "La concentration extracellulaire de K⁺ augmente (hyperkaliémie). Que devient le potentiel de repos ?", o: ["Il devient plus négatif", "Il se rapproche de zéro (dépolarisation)", "Il ne change pas", "Il passe à +60 mV"], a: 1, e: "E(K⁺) = 61,5 × log([K⁺]ext / [K⁺]int) devient moins négatif, et le repos, proche de E(K⁺), suit : la cellule est dépolarisée, donc plus proche du seuil." },
    { q: "On double l'intensité d'un stimulus déjà au-dessus du seuil. Que devient l'amplitude du potentiel d'action ?", o: ["Elle double", "Elle est inchangée (loi du tout ou rien)", "Elle diminue", "Elle dépend de la durée seule"], a: 1, e: "Au-dessus du seuil, le potentiel d'action est stéréotypé : tout ou rien. L'intensité du stimulus se code par la fréquence des potentiels d'action, pas par leur amplitude." },
    { q: "Quelle est la cause de la période réfractaire absolue ?", o: ["Les canaux K⁺ sont ouverts", "Les canaux Na⁺ sont inactivés", "La pompe Na⁺/K⁺ est saturée", "Le Ca²⁺ intracellulaire est trop bas"], a: 1, e: "Après leur ouverture, les canaux Na⁺ s'inactivent et ne peuvent pas se rouvrir tant que la membrane n'a pas été repolarisée. C'est la porte d'inactivation h qui s'écroule." },
    { q: "Pourquoi le sommet du potentiel d'action n'atteint-il pas tout à fait E(Na⁺) ≈ +60 mV ?", o: ["Parce que le Na⁺ extracellulaire est épuisé", "Parce que les canaux Na⁺ s'inactivent et que les canaux K⁺ s'ouvrent avant", "Parce que la pompe Na⁺/K⁺ s'arrête", "Parce que le Cl⁻ entre en même temps"], a: 1, e: "La conductance au Na⁺ est transitoire : elle s'éteint par inactivation, pendant que la conductance au K⁺ monte. Le potentiel s'arrête sous E(Na⁺)." }
  ];

  // ---- dessin de la membrane -------------------------------------------------
  var W = 520, H = 250, MY = 118;
  var NA_X = [90, 230, 370], K_X = [160, 300, 440];
  function build() {
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Membrane d'un axone avec canaux sodium et potassium" });
    var defs = s("defs", null,
      s("linearGradient", { id: "nOut", x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0, "stop-color": "#16264a" }), s("stop", { offset: 1, "stop-color": "#101a33" })),
      s("linearGradient", { id: "nIn", x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0, "stop-color": "#2a1e26" }), s("stop", { offset: 1, "stop-color": "#1f1620" })));
    svg.appendChild(defs);
    svg.appendChild(s("rect", { x: 0, y: 0, width: W, height: MY - 12, fill: "url(#nOut)" }));
    svg.appendChild(s("rect", { x: 0, y: MY + 12, width: W, height: H - MY - 12, fill: "url(#nIn)" }));
    var tint = s("rect", { x: 0, y: MY + 12, width: W, height: H - MY - 12, fill: "#ff5a6e", opacity: 0 });
    svg.appendChild(tint);
    // bicouche lipidique
    var lip = s("g");
    for (var x = 6; x < W; x += 12) {
      lip.appendChild(s("circle", { cx: x, cy: MY - 8, r: 4.2, fill: "#d9b36a" }));
      lip.appendChild(s("circle", { cx: x, cy: MY + 8, r: 4.2, fill: "#d9b36a" }));
      lip.appendChild(s("path", { d: "M" + x + " " + (MY - 4) + "v-0M" + x + " " + (MY - 4) + "V" + (MY + 4), stroke: "#8a6d30", "stroke-width": 1.4 }));
    }
    var chans = [];
    function channel(x, kind) {
      var g = s("g");
      var col = kind === "na" ? "#f08a3c" : "#7c8cff";
      var left = s("rect", { x: x - 20, y: MY - 16, width: 14, height: 32, rx: 5, fill: col });
      var right = s("rect", { x: x + 6, y: MY - 16, width: 14, height: 32, rx: 5, fill: col });
      var gate = null, ball = null;
      if (kind === "na") {
        gate = s("rect", { x: x - 9, y: MY - 17, width: 18, height: 5, rx: 2, fill: "#ffe08a" });     // porte d'activation m (haut)
        ball = s("circle", { cx: x, cy: MY + 24, r: 6, fill: "#6fe0ff" });                            // boule d'inactivation h (bas)
      } else {
        gate = s("rect", { x: x - 9, y: MY - 17, width: 18, height: 5, rx: 2, fill: "#c9d0ff" });
      }
      g.appendChild(left); g.appendChild(right);
      if (gate) g.appendChild(gate); if (ball) g.appendChild(ball);
      lip.appendChild(g);
      chans.push({ kind: kind, x: x, left: left, right: right, gate: gate, ball: ball });
    }
    NA_X.forEach(function (x) { channel(x, "na"); });
    K_X.forEach(function (x) { channel(x, "k"); });
    svg.appendChild(lip);
    // étiquettes
    function label(x, y, t, c, a) { return s("text", { x: x, y: y, fill: c || "#9fb0d0", "font-size": 11, "text-anchor": a || "start" }, t); }
    svg.appendChild(label(10, 18, "EXTÉRIEUR", "#8fa3cc"));
    svg.appendChild(label(10, H - 10, "INTÉRIEUR", "#d9a0ac"));
    NA_X.forEach(function (x, i) { if (i === 1) svg.appendChild(label(x, MY + 44, "canal Na⁺", "#f6b27c", "middle")); });
    K_X.forEach(function (x, i) { if (i === 1) svg.appendChild(label(x, MY - 26, "canal K⁺", "#a9b3ff", "middle")); });
    // ions
    var ions = [], layer = s("g");
    for (var i = 0; i < 60; i++) {
      var kind = i < 30 ? "na" : "k";
      var c = s("circle", { r: 4.2, fill: kind === "na" ? "#ffa04d" : "#9aa8ff", opacity: 0 });
      layer.appendChild(c);
      ions.push({ el: c, kind: kind, p: 1, ch: 0, bx: 0, by: 0, life: 0, free: true });
    }
    svg.appendChild(layer);
    // ions de fond (agitation)
    var bg = [], bgl = s("g");
    for (i = 0; i < 26; i++) {
      var out = i < 13, kd = (i % 2) === 0;
      var el = s("circle", { r: 3.2, fill: kd ? "#9aa8ff" : "#ffa04d", opacity: 0.35 });
      bgl.appendChild(el);
      bg.push({ el: el, x: Math.random() * W, y: out ? 24 + Math.random() * (MY - 60) : MY + 36 + Math.random() * (H - MY - 60), vx: (Math.random() - 0.5) * 18, vy: (Math.random() - 0.5) * 14, out: out });
    }
    svg.insertBefore(bgl, lip);
    return { svg: svg, chans: chans, ions: ions, tint: tint, bg: bg };
  }

  function buildTrace(win) {
    var TW = 520, TH = 210, L = 44, R = 10, T = 12, B = 26;
    var svg = s("svg", { viewBox: "0 0 " + TW + " " + TH, role: "img", "aria-label": "Potentiel de membrane en fonction du temps" });
    function y(v) { return T + (70 - v) / 170 * (TH - T - B); }
    svg.appendChild(s("rect", { x: 0, y: 0, width: TW, height: TH, fill: "#0b1220" }));
    [60, 0, -40, -70, -100].forEach(function (v) {
      svg.appendChild(s("line", { x1: L, x2: TW - R, y1: y(v), y2: y(v), stroke: "#1c2a44", "stroke-width": 1 }));
      svg.appendChild(s("text", { x: L - 6, y: y(v) + 4, fill: "#6f82a8", "font-size": 10, "text-anchor": "end" }, String(v)));
    });
    svg.appendChild(s("text", { x: 4, y: 10, fill: "#6f82a8", "font-size": 10 }, "mV"));
    var ena = s("line", { x1: L, x2: TW - R, y1: y(ENA), y2: y(ENA), stroke: "#f08a3c", "stroke-dasharray": "5 4", "stroke-width": 1.2 });
    var ek = s("line", { x1: L, x2: TW - R, y1: y(-89), y2: y(-89), stroke: "#7c8cff", "stroke-dasharray": "5 4", "stroke-width": 1.2 });
    var thr = s("line", { x1: L, x2: TW - R, y1: y(-55), y2: y(-55), stroke: "#e5384f", "stroke-dasharray": "2 4", "stroke-width": 1.2 });
    svg.appendChild(ena); svg.appendChild(ek); svg.appendChild(thr);
    svg.appendChild(s("text", { x: TW - R - 4, y: y(ENA) - 4, fill: "#f6b27c", "font-size": 10, "text-anchor": "end" }, "E(Na⁺)"));
    var ekT = s("text", { x: TW - R - 4, y: y(-89) - 4, fill: "#a9b3ff", "font-size": 10, "text-anchor": "end" }, "E(K⁺)");
    svg.appendChild(ekT);
    svg.appendChild(s("text", { x: TW - R - 4, y: y(-55) - 4, fill: "#ff8a99", "font-size": 10, "text-anchor": "end" }, "seuil ≈ −55"));
    // axe du temps
    for (var k = 0; k <= 5; k++) {
      var xx = L + (TW - L - R) * k / 5;
      svg.appendChild(s("text", { x: xx, y: TH - 8, fill: "#6f82a8", "font-size": 10, "text-anchor": k === 0 ? "start" : k === 5 ? "end" : "middle" }, (-win + win * k / 5) + " ms"));
    }
    var path = s("path", { fill: "none", stroke: "#38f5a2", "stroke-width": 2.2, "stroke-linejoin": "round" });
    var stim = s("g");
    svg.appendChild(stim); svg.appendChild(path);
    var dot = s("circle", { r: 4, fill: "#38f5a2" });
    svg.appendChild(dot);
    function ex(i, n) { return L + (TW - L - R) * i / (n - 1); }
    return {
      svg: svg, y: y, ex: ex, TW: TW, L: L, R: R, path: path, dot: dot, ekLine: ek, ekText: ekT, stim: stim,
      setEK: function (e) { ek.setAttribute("y1", y(e)); ek.setAttribute("y2", y(e)); ekT.setAttribute("y", y(e) - 4); }
    };
  }

  // ---- lab -------------------------------------------------------------------
  MED.registerLab({
    id: "neurone",
    sub: "Un axone de Hodgkin-Huxley calculé en direct. Stimule-le, bloque ses canaux, change le K⁺ extracellulaire, et observe ce que font les portes des canaux.",
    mount: function (root, ctx) {
      var N = new Neuron(), mem = build(), tr = buildTrace(30), SAMPLE = 0.1, WIN = 30, NPTS = Math.round(WIN / SAMPLE);
      var buf = new Float32Array(NPTS), bi = 0, filled = 0;
      for (var q = 0; q < NPTS; q++) buf[q] = N.V;
      var simMsPerSec = 10, auto = true, amp = 25, cont = 0, lastAuto = -999, phaseKey = "";
      var stage = h("div", { class: "stage" }, mem.svg, tr.svg);
      var kv = {}, dl = h("dl", { class: "kv" });
      [["Potentiel V", "v"], ["E(K⁺)", "ek"], ["Courant Na⁺", "ina"], ["Courant K⁺", "ik"]].forEach(function (r) { var dd = h("dd"); kv[r[1]] = dd; dl.appendChild(h("dt", null, r[0])); dl.appendChild(dd); });
      function bar(label, color) {
        var fill = h("i", { style: { display: "block", height: "100%", width: "0%", background: color, borderRadius: "4px", transition: "width .06s linear" } });
        var row = h("div", { style: { display: "grid", gridTemplateColumns: "150px 1fr 42px", alignItems: "center", gap: "8px", margin: "6px 0", fontSize: "13px" } },
          h("span", null, label), h("div", { style: { height: "9px", background: "var(--line)", borderRadius: "4px", overflow: "hidden" } }, fill), h("span", { style: { fontFamily: "var(--mono)", textAlign: "right" } }, ""));
        row.fill = fill; row.val = row.lastChild; return row;
      }
      var bm = bar("m · activation Na⁺", "#ffd36a"), bh = bar("h · disponibilité Na⁺", "#4fd0ee"), bn = bar("n · ouverture K⁺", "#8f9cff");
      var phaseName = h("p", { class: "phase" }), phaseText = h("p");
      var live = h("div", { class: "panel live" }, h("h3", null, "En ce moment"), phaseName, phaseText, dl, h("div", { style: { marginTop: "8px" } }, bm, bh, bn));

      // commandes
      var clock = new MED.Clock(function (tt, dt) { advance(dt == null ? 0 : dt); }, { speed: 0.5 });
      var lastT = 0;
      function sample() { buf[bi] = N.V; bi = (bi + 1) % NPTS; if (filled < NPTS) filled++; }
      var acc = 0;
      function advance(dtReal) {
        // dtReal = secondes de labo ; 1 s de labo = simMsPerSec ms simulées
        var ms = Math.min(dtReal * simMsPerSec, 2.5);
        var steps = Math.ceil(ms / 0.01), dt = steps ? ms / steps : 0;
        for (var i = 0; i < steps; i++) {
          if (auto && N.t - lastAuto >= 28) { lastAuto = N.t; N.pulses.push([N.t + 1, 1, amp]); }
          N.step(dt); acc += dt;
          while (acc >= SAMPLE) { acc -= SAMPLE; sample(); }
        }
        draw();
      }
      function stimulate() { N.pulses.push([N.t + 0.2, 1, amp]); lastAuto = N.t; if (!clock.playing) { clock.play(); } }
      function doubleStim(gap) { N.pulses.push([N.t + 0.2, 1, amp]); N.pulses.push([N.t + 0.2 + gap, 1, amp]); lastAuto = N.t + gap + 5; if (!clock.playing) clock.play(); }
      var gapMs = 4;
      var ampR = MED.range({ label: "Intensité du stimulus (1 ms)", min: 0, max: 40, step: 1, value: amp, unit: "µA/cm²", onInput: function (v) { amp = v; } });
      var kR = MED.range({ label: "K⁺ extracellulaire", min: 2, max: 12, step: 0.5, value: 5, unit: "mmol/L", digits: 1, onInput: function (v) { N.ko = v; tr.setEK(nernstK(v)); } });
      var cR = MED.range({ label: "Courant continu injecté", min: 0, max: 20, step: 1, value: 0, unit: "µA/cm²", onInput: function (v) { N.iconst = v; if (v > 0) { auto = false; autoBtn.setAttribute("aria-pressed", "false"); } } });
      var gapR = MED.range({ label: "Intervalle entre 2 stimulus", min: 1, max: 20, step: 1, value: gapMs, unit: "ms", onInput: function (v) { gapMs = v; } });
      var stimBtn = h("button", { type: "button", class: "btn" }, "⚡ Stimuler");
      stimBtn.onclick = stimulate;
      var dblBtn = h("button", { type: "button", class: "btn" }, "⚡⚡ Double stimulus");
      dblBtn.onclick = function () { doubleStim(gapMs); };
      var autoBtn = h("button", { type: "button", class: "ib", "aria-pressed": "true" }, "Auto");
      autoBtn.onclick = function () { auto = !auto; autoBtn.setAttribute("aria-pressed", auto ? "true" : "false"); };
      var controls = MED.controls({ clock: clock, stepSize: 0.2, speeds: [0.1, 0.25, 0.5, 1], extra: autoBtn });
      var drugBox = h("div", { class: "chips", role: "group", "aria-label": "Substance" }, h("span", { class: "lbl" }, "Substance"));
      [["none", "Aucune", 1, 1], ["ttx", "TTX (bloque Na⁺)", 0, 1], ["tea", "TEA (bloque K⁺)", 1, 0]].forEach(function (d) {
        var b = h("button", { type: "button", class: "chip", "aria-pressed": d[0] === "none" ? "true" : "false" }, d[1]);
        b.onclick = function () { N.fNa = d[2]; N.fK = d[3];[].forEach.call(drugBox.querySelectorAll(".chip"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); };
        drugBox.appendChild(b);
      });
      var resetBtn = h("button", { type: "button", class: "btn" }, "Réinitialiser");
      resetBtn.onclick = function () {
        N.reset(); bi = 0; filled = 0; for (var i = 0; i < NPTS; i++) buf[i] = N.V; lastAuto = -999; acc = 0;
        kR.set(5); cR.set(0); tr.setEK(nernstK(5));[].forEach.call(drugBox.querySelectorAll(".chip"), function (x, i) { x.setAttribute("aria-pressed", i === 1 ? "true" : "false"); }); draw();
      };
      var left = h("div", null, stage, controls,
        h("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", margin: "10px 0" } }, stimBtn, dblBtn, resetBtn),
        h("div", { class: "params" }, ampR, gapR, kR, cR),
        h("div", { style: { marginTop: "10px" } }, drugBox));
      var qi = 0, qHost = h("div");
      function nextQ() {
        MED.clear(qHost);
        var box = MED.predict(QUESTIONS[qi % QUESTIONS.length], function () { if (ctx && ctx.done) ctx.done(); });
        var nb = h("button", { type: "button", class: "btn", style: { marginTop: "8px" } }, "Question suivante →"); nb.onclick = function () { qi++; nextQ(); };
        box.appendChild(nb); qHost.appendChild(box);
      }
      nextQ();
      var recall = h("div", { class: "panel recall" }, h("h3", null, "À retenir"),
        h("ul", null,
          h("li", null, "Équation de Nernst à 37 °C : E = 61,5 × log([ion]ext / [ion]int) pour un ion monovalent positif (en mV)."),
          h("li", null, "Le potentiel de repos (≈ −70 mV) est proche de E(K⁺) : la membrane est surtout perméable au K⁺."),
          h("li", null, "Seuil → ouverture des canaux Na⁺ → boucle de rétroaction positive → loi du tout ou rien."),
          h("li", null, "Repolarisation = inactivation du Na⁺ (porte h) + ouverture du K⁺ (porte n)."),
          h("li", null, "Réfractaire absolu = canaux Na⁺ inactivés ; réfractaire relatif = il faut un stimulus plus fort pendant l'hyperpolarisation.")),
        h("div", { class: "mnemo" }, "Le modèle est celui de Hodgkin et Huxley (axone de calmar, température basse) : les durées sont plus longues que celles d'un neurone de mammifère à 37 °C, mais la logique est la même."));
      root.appendChild(left); root.appendChild(h("div", { class: "side" }, live, qHost, recall));

      // ---- dessin à chaque image ----
      var T0 = 0;
      function phaseOf() {
        var v = N.V;
        if (v > -55 && N.dV > 0) return "dep";
        if (v > -55 && N.dV <= 0) return "rep";
        if (v < REST_TARGET - 3 && N.h < 0.6) return "hyp";
        if (v < REST_TARGET - 4) return "hyp";
        return "rest";
      }
      function draw() {
        // trace
        var d = "", i, n = NPTS;
        for (i = 0; i < n; i++) {
          var idx = (bi + i) % n, x = tr.ex(i, n), y = tr.y(buf[idx]);
          d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
        }
        tr.path.setAttribute("d", d);
        tr.dot.setAttribute("cx", tr.ex(n - 1, n)); tr.dot.setAttribute("cy", tr.y(N.V));
        // texte
        var pk = phaseOf();
        if (pk !== phaseKey) { phaseKey = pk; phaseName.textContent = TEXT[pk][0]; phaseText.textContent = TEXT[pk][1]; }
        kv.v.textContent = MED.fmt(N.V, 1) + " mV"; kv.ek.textContent = MED.fmt(nernstK(N.ko), 1) + " mV";
        kv.ina.textContent = (N.INa < -0.5 ? "entrant " : "~ 0 ") + MED.fmt(Math.abs(N.INa), 0); kv.ik.textContent = (N.IK > 0.5 ? "sortant " : "~ 0 ") + MED.fmt(Math.abs(N.IK), 0);
        bm.fill.style.width = (N.m * 100).toFixed(0) + "%"; bm.val.textContent = MED.fmt(N.m, 2);
        bh.fill.style.width = (N.h * 100).toFixed(0) + "%"; bh.val.textContent = MED.fmt(N.h, 2);
        bn.fill.style.width = (N.n * 100).toFixed(0) + "%"; bn.val.textContent = MED.fmt(N.n, 2);
        // canaux
        var oNa = clamp(N.fNa * Math.pow(N.m, 3) * N.h / 0.3, 0, 1), oK = clamp(N.fK * Math.pow(N.n, 4) / 0.25, 0, 1);
        mem.chans.forEach(function (c) {
          var o = c.kind === "na" ? oNa : oK, gap = 2 + 15 * o, cx = c.x;
          c.left.setAttribute("x", cx - gap / 2 - 14);
          c.right.setAttribute("x", cx + gap / 2);
          if (c.gate) { c.gate.setAttribute("opacity", 1 - 0.85 * o); c.gate.setAttribute("y", MY - 17 - 6 * o); }
          if (c.ball) { c.ball.setAttribute("cy", MY + 10 + 28 * N.h); c.ball.setAttribute("cx", cx); }
        });
        var vv = clamp((N.V + 80) / 140, 0, 1); mem.tint.setAttribute("opacity", (vv * 0.22).toFixed(3));
        // ions qui traversent
        var fluxNa = clamp(-N.INa / 140, 0, 1.5) * 60, fluxK = clamp(N.IK / 60, 0, 1.5) * 40;
        var dtv = 0.016;
        mem.ions.forEach(function (io) {
          if (io.free) {
            var rate = io.kind === "na" ? fluxNa : fluxK;
            if (Math.random() < rate * dtv * 1.0 && !MED.reduced()) {
              io.free = false; io.p = 0;
              var list = io.kind === "na" ? NA_X : K_X; io.bx = list[(Math.random() * list.length) | 0] + (Math.random() - 0.5) * 6;
            } else { io.el.setAttribute("opacity", 0); }
          }
          if (!io.free) {
            io.p += dtv * 2.4;
            if (io.p >= 1) { io.free = true; io.el.setAttribute("opacity", 0); return; }
            var p = io.p, yy;
            if (io.kind === "na") yy = MY - 70 + 140 * p; else yy = MY + 70 - 140 * p;
            var wob = Math.sin(p * 18 + io.bx) * 3;
            io.el.setAttribute("cx", io.bx + wob); io.el.setAttribute("cy", yy); io.el.setAttribute("opacity", 0.95);
          }
        });
        // agitation thermique
        mem.bg.forEach(function (b) {
          b.x += b.vx * 0.016; b.y += b.vy * 0.016;
          if (b.x < 4 || b.x > W - 4) b.vx = -b.vx;
          var lo = b.out ? 24 : MY + 36, hi = b.out ? MY - 36 : H - 22;
          if (b.y < lo || b.y > hi) b.vy = -b.vy;
          b.el.setAttribute("cx", b.x.toFixed(1)); b.el.setAttribute("cy", b.y.toFixed(1));
        });
      }
      tr.setEK(nernstK(5));
      // préchauffage : un premier potentiel d'action visible dès l'ouverture
      if (!MED.reduced()) { N.pulses.push([1, 1, amp]); lastAuto = 0; for (var w = 0; w < 400; w++) { N.step(0.01); acc += 0.01; while (acc >= SAMPLE) { acc -= SAMPLE; sample(); } } }
      draw();
      if (!MED.reduced()) clock.play();
      else { stimulate(); clock.pause(); for (var z = 0; z < 600; z++) advance(0.01); }
      return { destroy: function () { clock.destroy(); } };
    }
  });
})();
