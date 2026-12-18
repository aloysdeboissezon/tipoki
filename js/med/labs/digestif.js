// Lab "Tube digestif": péristaltisme animé, chimie de la digestion par segment, absorption, situations cliniques (IPP, insuffisance pancréatique).
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, clamp = MED.clamp;

  var SEG = [
    { id: "bouche", n: "Bouche", a: 0.0, b: 0.07, ph: "≈ 6,5–7", sec: "Salive (glandes parotides, sous-maxillaires, sublinguales)", enz: "Amylase salivaire (début de la digestion de l'amidon), lipase linguale", abs: "Pas d'absorption notable", t: "Mastication et mélange à la salive. L'amylase salivaire coupe l'amidon en maltose ; elle est inactivée par l'acidité de l'estomac." },
    { id: "oeso", n: "Œsophage", a: 0.07, b: 0.2, ph: "≈ 7", sec: "Mucus", enz: "Aucune", abs: "Aucune", t: "Un péristaltisme primaire pousse le bolus en 5 à 10 secondes. Le sphincter inférieur de l'œsophage empêche le reflux gastro-œsophagien." },
    { id: "estomac", n: "Estomac", a: 0.2, b: 0.36, ph: "1,5–3,5 (repas : ≈ 2–4)", sec: "HCl (cellules pariétales), pepsinogène (cellules principales), mucus et bicarbonates (cellules à mucus), facteur intrinsèque, gastrine (cellules G)", enz: "Pepsine (protéines), lipase gastrique", abs: "Peu : alcool, certains médicaments", t: "Brassage et mélange avec le suc gastrique : le chyme est acide. L'HCl active le pepsinogène en pepsine et tue de nombreux germes. Le facteur intrinsèque permettra l'absorption de la vitamine B12 dans l'iléon." },
    { id: "duo", n: "Duodénum", a: 0.36, b: 0.46, ph: "≈ 6–7 (neutralisé par les bicarbonates)", sec: "Bile (foie), suc pancréatique (bicarbonates, enzymes), sécrétine, CCK", enz: "Lipase pancréatique, amylase, trypsine, chymotrypsine, élastase, carboxypeptidases", abs: "Fer, calcium (duodénum)", t: "Les bicarbonates pancréatiques neutralisent l'acidité du chyme. La CCK stimule la contraction de la vésicule biliaire et la sécrétion d'enzymes ; la sécrétine stimule les bicarbonates. Les sels biliaires émulsionnent les graisses." },
    { id: "jej", n: "Jéjunum", a: 0.46, b: 0.62, ph: "≈ 7", sec: "Entérocytes : bordure en brosse", enz: "Disaccharidases (lactase, saccharase, maltase), peptidases, SGLT1 (glucose)", abs: "Glucides, acides aminés, acides gras, vitamines hydrosolubles, eau", t: "Principal lieu d'absorption des nutriments. Les valvules conniventes, les villosités et les microvillosités multiplient la surface (≈ 200 m²). Glucose et galactose : SGLT1 puis GLUT2." },
    { id: "ileon", n: "Iléon", a: 0.62, b: 0.76, ph: "≈ 7–8", sec: "Mucus, plaques de Peyer", enz: "Peptidases", abs: "Vitamine B12 (avec le facteur intrinsèque), sels biliaires (cycle entéro-hépatique)", t: "Absorption de la vitamine B12 et réabsorption des sels biliaires : une résection de l'iléon terminal provoque une carence en B12 et une malabsorption des graisses." },
    { id: "colon", n: "Côlon", a: 0.76, b: 1.0, ph: "≈ 7–8", sec: "Mucus", enz: "Flore bactérienne (fermentation des fibres : acides gras à chaîne courte)", abs: "Eau et électrolytes (Na⁺), vitamine K produite par la flore", t: "Réabsorption de l'eau et des électrolytes : le contenu devient des selles. Les bactéries produisent des gaz et de la vitamine K." }
  ];
  var MEALS = { glu: { n: "Repas riche en glucides (pâtes)", d: "Amidon → amylase salivaire et pancréatique → maltose, dextrines → disaccharidases de la bordure en brosse → glucose, absorbé par SGLT1 dans le jéjunum." }, pro: { n: "Repas riche en protéines (viande)", d: "Protéines → pepsine (estomac) → polypeptides → trypsine, chymotrypsine (pancréas) → peptidases → acides aminés et di/tripeptides, absorbés dans le jéjunum." }, lip: { n: "Repas riche en lipides", d: "Graisses émulsionnées par les sels biliaires → lipase pancréatique → acides gras et monoglycérides → micelles → entérocyte → chylomicrons → lymphatiques (chylifères)." } };
  var QUESTIONS = [
    { q: "Quel est le rôle de la sécrétine ?", o: ["Stimuler la sécrétion de HCl", "Stimuler la sécrétion pancréatique de bicarbonates pour neutraliser l'acidité", "Contracter la vésicule biliaire", "Ralentir la vidange gastrique uniquement"], a: 1, e: "La sécrétine, libérée par les cellules S du duodénum en réponse à l'acidité, stimule la sécrétion de bicarbonates par le pancréas (et les voies biliaires). La contraction de la vésicule est due à la CCK." },
    { q: "Une résection de l'iléon terminal entraîne un risque de :", o: ["Carence en fer", "Carence en vitamine B12 et diarrhée par malabsorption des sels biliaires", "Carence en vitamine C", "Hypocalcémie isolée"], a: 1, e: "L'iléon terminal absorbe le complexe B12–facteur intrinsèque et réabsorbe les sels biliaires (cycle entéro-hépatique). Sa perte provoque une carence en B12 et une diarrhée cholérétique ou une stéatorrhée." },
    { q: "Un patient sous inhibiteur de la pompe à protons (oméprazole) voit son pH gastrique augmenter. Quelle conséquence ?", o: ["Digestion des protéines inchangée", "Pepsine moins active (pH trop élevé) et moindre barrière contre les germes", "Meilleure absorption de la B12", "Accélération de la vidange gastrique"], a: 1, e: "La pepsine est active à pH acide (optimum ≈ 2). Avec un pH plus élevé, elle est moins efficace et l'acidité, barrière anti-infectieuse, diminue. L'IPP réduit aussi l'absorption de la B12 et du fer à long terme." },
    { q: "Au cours d'une insuffisance pancréatique exocrine, quel symptôme attend-on ?", o: ["Constipation", "Stéatorrhée (selles grasses) et amaigrissement", "Hématémèse", "Dysphagie"], a: 1, e: "Sans lipase pancréatique, les graisses ne sont pas hydrolysées : elles sont retrouvées dans les selles (stéatorrhée), avec carence en vitamines liposolubles (A, D, E, K) et amaigrissement." },
    { q: "Par quelle voie les chylomicrons quittent-ils l'entérocyte ?", o: ["Veine porte directement", "Chylifères lymphatiques, puis canal thoracique", "Artère mésentérique", "Ils restent dans la lumière"], a: 1, e: "Les chylomicrons, trop gros pour traverser l'endothélium des capillaires sanguins, passent par les chylifères lymphatiques puis le canal thoracique avant d'atteindre la circulation sanguine. Les acides gras à chaîne courte et moyenne, eux, empruntent la veine porte." },
    { q: "Quelle cellule sécrète le facteur intrinsèque ?", o: ["La cellule principale", "La cellule pariétale", "La cellule G", "La cellule à mucus"], a: 1, e: "Les cellules pariétales sécrètent HCl et facteur intrinsèque. Leur destruction (gastrite auto-immune de Biermer) provoque une anémie par carence en vitamine B12." }
  ];

  var W = 520, H = 330;
  var PTS = [[40, 38], [100, 36], [150, 48], [172, 80], [176, 125], [195, 160], [235, 188], [290, 190], [330, 165], [345, 135], [370, 128], [388, 150], [375, 182], [345, 205], [290, 222], [225, 232], [205, 252], [240, 272], [310, 268], [360, 255], [345, 238], [300, 240], [265, 250], [320, 285], [440, 288], [478, 250], [482, 170], [470, 95], [420, 70], [340, 70], [250, 72], [225, 105], [235, 140]];
  var CURVE = [], LEN = [], TOT = 0;
  (function () {
    var P = PTS, n = P.length, i, k, out = [];
    for (i = 0; i < n - 1; i++) { var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
      for (k = 0; k < 12; k++) { var t = k / 12, t2 = t * t, t3 = t2 * t; out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
    out.push(P[n - 1]); CURVE = out;
    for (i = 1; i < out.length; i++) { var d = Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); LEN.push(d); TOT += d; }
  })();
  (function () { var cum = [0], i; for (i = 0; i < LEN.length; i++) cum.push(cum[i] + LEN[i]);
    var idx = [0, 2, 4, 9, 13, 20, 24, 32]; SEG.forEach(function (sg, k) { sg.a = cum[Math.min(idx[k] * 12, cum.length - 1)] / TOT; sg.b = cum[Math.min(idx[k + 1] * 12, cum.length - 1)] / TOT; }); })();
  function pt(u) { var L = clamp(u, 0, 1) * TOT, i; for (i = 0; i < LEN.length; i++) { if (L <= LEN[i]) { var f = L / LEN[i], A = CURVE[i], B = CURVE[i + 1]; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, Math.atan2(B[1] - A[1], B[0] - A[0])]; } L -= LEN[i]; } var e = CURVE[CURVE.length - 1]; return [e[0], e[1], 0]; }
  var COLORS = ["#e8b48a", "#d98f8f", "#e9627a", "#f2b04c", "#f08c3c", "#e0763a", "#a77a4a"];

  function build() {
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Tube digestif avec bolus alimentaire et ondes de péristaltisme" });
    svg.appendChild(s("rect", { width: W, height: H, fill: "#0b1220" }));
    var segs = [];
    SEG.forEach(function (sg, k) {
      var g = s("path", { fill: "none", stroke: COLORS[k], "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": k === 2 ? 34 : k === 6 ? 26 : k === 0 ? 20 : k === 1 ? 12 : 12, opacity: 0.45 });
      var d = "", u, first = true; for (u = sg.a; u <= sg.b + 0.0001; u += 0.01) { var p = pt(Math.min(u, 0.9999)); d += (first ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1); first = false; }
      g.setAttribute("d", d); svg.appendChild(g); segs.push(g);
      var mid = pt((sg.a + sg.b) / 2); svg.appendChild(s("text", { x: mid[0] + (k === 2 ? 0 : k < 2 ? 12 : 16), y: mid[1] - (k === 2 ? -4 : 12), fill: "#cfd9f5", "font-size": 10, "text-anchor": k === 2 ? "middle" : "start" }, sg.n));
    });
    var wave = s("g"); svg.appendChild(wave); var waveDots = [];
    for (var i = 0; i < 7; i++) { var w = s("circle", { r: 4, fill: "#ffe9b8", opacity: 0.5 }); wave.appendChild(w); waveDots.push(w); }
    var bolus = []; for (i = 0; i < 18; i++) { var b = s("circle", { r: 4.2, fill: "#fff1c9" }); svg.appendChild(b); bolus.push({ el: b, o: (Math.random() - 0.5) * 6, d: i * 0.012 }); }
    var abs = s("g"); svg.appendChild(abs); var absP = []; for (i = 0; i < 24; i++) { var a = s("circle", { r: 2.6, fill: "#38f5a2", opacity: 0 }); abs.appendChild(a); absP.push({ el: a, p: Math.random(), u: 0.5 + Math.random() * 0.2 }); }
    return { svg: svg, segs: segs, bolus: bolus, absP: absP, waveDots: waveDots };
  }

  MED.registerLab({
    id: "digestif",
    sub: "Suis un repas du pharynx au côlon : péristaltisme, sécrétions, enzymes et absorption segment par segment. Teste un IPP ou une insuffisance pancréatique.",
    mount: function (root, ctx) {
      var ui = build(), sel = 2, meal = "glu", ipp = false, pancre = false, u0 = 0, speed = 1;
      var stage = h("div", { class: "stage" }, ui.svg);
      var phase = h("p", { class: "phase" }), ptxt = h("p"), kvl = h("dl", { class: "kv" }), kv = {};
      [["pH", "ph"], ["Sécrétions", "sec"], ["Enzymes", "enz"], ["Absorption", "abs"]].forEach(function (r) { var dd = h("dd", { style: { textAlign: "right", whiteSpace: "normal" } }); kv[r[1]] = dd; kvl.appendChild(h("dt", null, r[0])); kvl.appendChild(dd); });
      var meaTxt = h("p", { style: { fontWeight: 600 } }), clin = h("p", { style: { color: "var(--accent)", fontWeight: 600 } });
      var live = h("div", { class: "panel live" }, h("h3", null, "Segment sélectionné"), phase, ptxt, kvl, h("h3", { style: { marginTop: "12px" } }, "Ce repas"), meaTxt, clin);
      var clock = new MED.Clock(function (tt, dt) { frame(tt, dt || 0); }, { speed: 1 });
      var segBtns = [], steps = h("div", { class: "steps", role: "group", "aria-label": "Choisir un segment" });
      SEG.forEach(function (sg, i) { var b = h("button", { type: "button", class: "step", "aria-pressed": i === sel ? "true" : "false" }, sg.n); b.onclick = function () { sel = i; update(); }; steps.appendChild(b); segBtns.push(b); });
      function update() {
        var sg = SEG[sel]; phase.textContent = sg.n; ptxt.textContent = sg.t;
        var phTxt = sg.id === "estomac" && ipp ? "≈ 5–6 (sous IPP : acidité très réduite)" : sg.ph;
        kv.ph.textContent = phTxt; kv.sec.textContent = sg.sec; kv.enz.textContent = sg.id === "duo" && pancre ? "Enzymes pancréatiques très diminuées (lipase, trypsine)" : sg.enz; kv.abs.textContent = sg.abs;
        segBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", i === sel ? "true" : "false"); });
        ui.segs.forEach(function (g, i) { g.setAttribute("opacity", i === sel ? 0.95 : 0.4); });
        meaTxt.textContent = MEALS[meal].n + " : " + MEALS[meal].d;
        clin.textContent = pancre ? (meal === "lip" ? "Insuffisance pancréatique : les graisses ne sont pas digérées → stéatorrhée, perte de poids, carences en vitamines A, D, E, K." : "Insuffisance pancréatique : digestion des graisses surtout atteinte (la lipase est la première enzyme à manquer).") : ipp ? "Sous IPP : la pepsine est moins active et la barrière acide diminue ; l'absorption de la B12, du fer et du calcium peut baisser à long terme." : "";
      }
      var uBol = 0;
      function frame(tt, dt) {
        uBol = (uBol + dt * 0.045 * speed * (ipp ? 1 : 1)) % 1.15;
        ui.bolus.forEach(function (b, i) { var u = uBol - b.d; if (u < 0 || u > 0.999) { b.el.setAttribute("opacity", 0); return; } var p = pt(u), seg = 0; SEG.forEach(function (sg, k) { if (u >= sg.a) seg = k; });
          var nx = -Math.sin(p[2]) * b.o, ny = Math.cos(p[2]) * b.o; b.el.setAttribute("cx", (p[0] + nx).toFixed(1)); b.el.setAttribute("cy", (p[1] + ny).toFixed(1)); b.el.setAttribute("opacity", 1); b.el.setAttribute("fill", seg >= 2 && seg <= 3 && meal !== "glu" ? "#ffd5a8" : "#fff1c9"); });
        // ondes de péristaltisme : épaississement local
        ui.waveDots.forEach(function (w, i) { var u = (uBol - 0.02 * i + 1.15) % 1.15, p = pt(Math.min(u, 0.9999)); w.setAttribute("cx", p[0]); w.setAttribute("cy", p[1]); w.setAttribute("opacity", u < 1 ? 0.35 : 0); });
        // absorption (jéjunum/iléon pour nutriments, côlon pour l'eau)
        var sg = SEG[sel]; var on = sg.abs.indexOf("Pas") < 0 && sg.abs.indexOf("Aucune") < 0;
        ui.absP.forEach(function (a, i) { var r = a.u; var base = sg; var p = pt(clamp(((sg.a + sg.b) / 2) + (i % 5 - 2) * 0.03, 0, 0.999)); a.p += dt * 0.5; if (a.p > 1) a.p = 0; var side = 1; a.el.setAttribute("cx", (p[0] + Math.sin(p[2]) * (8 + a.p * 22)).toFixed(1)); a.el.setAttribute("cy", (p[1] - Math.cos(p[2]) * (8 + a.p * 22)).toFixed(1)); a.el.setAttribute("opacity", on ? (1 - a.p) * 0.9 : 0); });
      }
      var mealBox = h("div", { class: "chips", role: "group", "aria-label": "Repas" }, h("span", { class: "lbl" }, "Repas"));
      Object.keys(MEALS).forEach(function (k) { var b = h("button", { type: "button", class: "chip", "aria-pressed": k === meal ? "true" : "false" }, MEALS[k].n.replace("Repas riche en ", "")); b.onclick = function () { meal = k;[].forEach.call(mealBox.querySelectorAll(".chip"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); update(); }; mealBox.appendChild(b); });
      function tog(label, fn) { var b = h("button", { type: "button", class: "chip", "aria-pressed": "false" }, label); b.onclick = function () { var v = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", v ? "true" : "false"); fn(v); update(); }; return b; }
      var cond = h("div", { class: "chips", style: { marginTop: "8px" } }, h("span", { class: "lbl" }, "Situation"), tog("Sous IPP (oméprazole)", function (v) { ipp = v; }), tog("Insuffisance pancréatique", function (v) { pancre = v; }));
      var controls = MED.controls({ clock: clock, stepSize: 0.5, speeds: [0.5, 1, 2] });
      var left = h("div", null, stage, controls, h("div", { style: { marginTop: "10px" } }, mealBox), cond);
      var qi = 0, qHost = h("div");
      function nextQ() { MED.clear(qHost); var box = MED.predict(QUESTIONS[qi % QUESTIONS.length], function () { if (ctx && ctx.done) ctx.done(); }); var nb = h("button", { type: "button", class: "btn", style: { marginTop: "8px" } }, "Question suivante →"); nb.onclick = function () { qi++; nextQ(); }; box.appendChild(nb); qHost.appendChild(box); }
      nextQ();
      var recall = h("div", { class: "panel recall" }, h("h3", null, "À retenir"), h("ul", null,
        h("li", null, "Estomac : HCl + pepsine ; facteur intrinsèque (cellules pariétales) → B12 iléale."),
        h("li", null, "Duodénum : CCK (vésicule, enzymes) et sécrétine (bicarbonates). Bile = émulsion des graisses, pas une enzyme."),
        h("li", null, "Jéjunum : absorption de la majorité des nutriments. Iléon : B12 et sels biliaires. Côlon : eau et électrolytes."),
        h("li", null, "Lipides : micelles → chylomicrons → lymphatiques. Glucose : SGLT1 puis GLUT2."),
        h("li", null, "Péristaltisme : ondes de contraction coordonnées par le système nerveux entérique (plexus myentérique et sous-muqueux).")));
      root.appendChild(left); root.appendChild(h("div", { class: "side" }, live, steps, qHost, recall));
      update(); uBol = 0.3; frame(0, 0.016);
      if (!MED.reduced()) clock.play();
      return { destroy: function () { clock.destroy(); } };
    }
  });
})();
