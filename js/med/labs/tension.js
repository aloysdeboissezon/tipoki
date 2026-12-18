// Lab "Pression artérielle": modèle de Windkessel à 2 éléments + baroréflexe, circuit animé.
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, clamp = MED.clamp;

  var R0 = 1.06, C0 = 1.1, SETPOINT = 93;   // mmHg·s/mL, mL/mmHg, mmHg

  function Sim() { this.reset(); }
  Sim.prototype.reset = function () {
    this.hr0 = 75; this.sv0 = 70; this.rf = 1; this.cf = 1; this.pf = 1; this.reflex = true;
    this.P = 93; this.t = 0; this.A = 0; this.Pm = 93;
    this.beatT = 0; this.beat = this.newBeat(); this.stats = { sys: 120, dia: 80, map: 93, pp: 40, hr: 75, sv: 70, co: 5.3, r: R0 };
    this.acc = { mx: -1, mn: 999, sum: 0, n: 0 };
    this.Q = 0;
  };
  Sim.prototype.newBeat = function () {
    var A = this.reflex ? this.A : 0;
    var hr = this.hr0 * (1 + 0.35 * A), T = 60 / hr, sv = this.sv0 * this.pf * (1 + 0.1 * A), Ts = 0.33 * Math.sqrt(T / 0.8);
    return { T: T, sv: sv, Ts: Math.min(Ts, T * 0.6), hr: hr };
  };
  Sim.prototype.step = function (dt) {
    var A = this.reflex ? this.A : 0;
    var R = R0 * this.rf * (1 + 0.4 * A), C = C0 * this.cf;
    var b = this.beat, tb = this.beatT;
    var Q = tb < b.Ts ? b.sv * Math.PI / (2 * b.Ts) * Math.sin(Math.PI * tb / b.Ts) : 0;
    this.Q = Q; this.R = R;
    this.P += dt * (Q - this.P / R) / C;
    this.t += dt; this.beatT += dt;
    // statistiques sur le battement
    var a = this.acc; if (this.P > a.mx) a.mx = this.P; if (this.P < a.mn) a.mn = this.P; a.sum += this.P; a.n++;
    // baroréflexe : mesure lissée puis commande sympathique avec retard
    this.Pm += dt * (this.P - this.Pm) / 2;
    var target = clamp((SETPOINT - this.Pm) / 60, -0.6, 1);
    this.A += dt * (target - this.A) / 5;
    if (this.beatT >= b.T) {
      this.stats = { sys: a.mx, dia: a.mn, map: a.sum / a.n, pp: a.mx - a.mn, hr: b.hr, sv: b.sv, co: b.hr * b.sv / 1000, r: R };
      this.acc = { mx: -1, mn: 999, sum: 0, n: 0 };
      this.beatT -= b.T; this.beat = this.newBeat();
    }
  };

  var QUESTIONS = [
    { q: "Une hémorragie fait chuter la pression artérielle. Quelle est la réponse du baroréflexe ?", o: ["Fréquence cardiaque ↓ et vasodilatation", "Fréquence cardiaque ↑ et vasoconstriction", "Fréquence cardiaque ↑ et vasodilatation", "Aucune réponse avant plusieurs heures"], a: 1, e: "La baisse de pression réduit la décharge des barorécepteurs : le tonus sympathique augmente (FC ↑, vasoconstriction, contractilité ↑) et le tonus vagal diminue. La compensation est rapide mais en général incomplète." },
    { q: "Avec la même éjection systolique, les artères deviennent plus rigides (compliance ↓). Que se passe-t-il ?", o: ["La pression pulsée augmente (PAS ↑, PAD ↓)", "La pression pulsée diminue", "La PAM double", "Rien ne change"], a: 0, e: "La pression pulsée est environ VES / compliance. Une artère rigide encaisse moins bien le volume éjecté : la systolique monte et la diastolique descend. C'est le tableau du sujet âgé." },
    { q: "On double la fréquence cardiaque de 60 à 120/min, le volume d'éjection et les résistances restant constants. Que devient la pression artérielle moyenne ?", o: ["Elle double environ", "Elle diminue de moitié", "Elle ne change pas", "Elle est multipliée par 4"], a: 0, e: "PAM = débit cardiaque × résistances périphériques. DC = FC × VES double, donc la PAM double dans ce cas théorique. Dans le corps, d'autres mécanismes s'y opposent." },
    { q: "Le rayon d'une artériole est divisé par 2. D'après la loi de Poiseuille, la résistance est multipliée par :", o: ["2", "4", "8", "16"], a: 3, e: "R = 8ηL / (πr⁴) : la résistance varie comme 1/r⁴. Rayon ÷ 2 : résistance × 2⁴ = 16. D'où l'effet majeur des petites variations de calibre des artérioles." },
    { q: "Une vasodilatation périphérique isolée (débit cardiaque inchangé au départ) fait :", o: ["monter la PAM", "baisser la PAM, surtout la diastolique", "baisser la pression pulsée uniquement", "ne rien changer"], a: 1, e: "PAM = DC × RPT : si les résistances baissent, la PAM baisse. Le sang s'écoule plus vite vers l'aval pendant la diastole, donc la pression diastolique chute le plus." },
    { q: "Quel est le rôle du baroréflexe ?", o: ["Réguler la pression à long terme (jours)", "Corriger rapidement (secondes) les variations de pression", "Réguler le volume sanguin", "Mesurer la fréquence respiratoire"], a: 1, e: "Les barorécepteurs (sinus carotidien, crosse aortique) corrigent en quelques secondes. La régulation à long terme passe surtout par le rein (volume, système rénine-angiotensine)." }
  ];

  function buildCircuit() {
    var W = 520, H = 230, svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Circuit de la circulation : cœur, artère, artérioles, veines" });
    svg.appendChild(s("rect", { width: W, height: H, fill: "#0b1220" }));
    var X0 = 90, X1 = 420, Y0 = 60, Y1 = 175;
    var art = s("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: "#d4283f", "stroke-linecap": "round", "stroke-width": 22 });
    var ven = s("line", { x1: X1, y1: Y1, x2: X0, y2: Y1, stroke: "#4466c8", "stroke-linecap": "round", "stroke-width": 18 });
    var arteriole = s("line", { x1: X1, y1: Y0, x2: X1, y2: Y1, stroke: "#e0505f", "stroke-linecap": "round", "stroke-width": 14 });
    var left = s("line", { x1: X0, y1: Y1, x2: X0, y2: Y0, stroke: "#4466c8", "stroke-width": 16, "stroke-linecap": "round" });
    svg.appendChild(ven); svg.appendChild(left); svg.appendChild(art); svg.appendChild(arteriole);
    var heart = s("g", { transform: "translate(" + X0 + "," + ((Y0 + Y1) / 2) + ")" });
    var hc = s("circle", { r: 26, fill: "#7a1a2c", stroke: "#e5384f", "stroke-width": 3 });
    heart.appendChild(hc); heart.appendChild(s("text", { y: 5, fill: "#ffd0d6", "font-size": 13, "text-anchor": "middle" }, "Cœur"));
    svg.appendChild(heart);
    function lab(x, y, t, c, a) { svg.appendChild(s("text", { x: x, y: y, fill: c, "font-size": 11, "text-anchor": a || "middle" }, t)); }
    lab((X0 + X1) / 2, 24, "Grosses artères (compliance, pulsatile)", "#ff9aa6");
    lab(X1 + 16, (Y0 + Y1) / 2 + 4, "Artérioles", "#ffb3bb", "start");
    lab(X1 + 16, (Y0 + Y1) / 2 + 18, "(résistance)", "#ffb3bb", "start");
    lab((X0 + X1) / 2, Y1 + 34, "Veines : retour veineux", "#8fa6ff");
    var cells = [], L = (X1 - X0) * 2 + (Y1 - Y0) * 2;
    for (var i = 0; i < 44; i++) { var c = s("circle", { r: 3.2, fill: i % 2 ? "#ffe3e6" : "#ff9aa6" }); svg.appendChild(c); cells.push({ el: c, u: i / 44 * L, j: (Math.random() - 0.5) }); }
    function pos(d, j, wA, wR, wV) {
      var seg1 = X1 - X0, seg2 = Y1 - Y0;
      if (d < seg1) return [X0 + d, Y0 + j * wA * 0.7];
      d -= seg1; if (d < seg2) return [X1 + j * wR * 0.7, Y0 + d];
      d -= seg2; if (d < seg1) return [X1 - d, Y1 + j * wV * 0.7];
      d -= seg1; return [X0 + j * 12, Y1 - d];
    }
    return { svg: svg, art: art, arteriole: arteriole, hc: hc, cells: cells, L: L, pos: pos, ven: ven };
  }

  function buildTrace(win) {
    var TW = 520, TH = 190, Lm = 40, Rm = 8, T = 12, B = 22, svg = s("svg", { viewBox: "0 0 " + TW + " " + TH, role: "img", "aria-label": "Pression artérielle en fonction du temps" });
    function y(p) { return T + (180 - p) / 160 * (TH - T - B); }
    svg.appendChild(s("rect", { width: TW, height: TH, fill: "#0b1220" }));
    [20, 60, 100, 140, 180].forEach(function (p) {
      svg.appendChild(s("line", { x1: Lm, x2: TW - Rm, y1: y(p), y2: y(p), stroke: "#1c2a44" }));
      svg.appendChild(s("text", { x: Lm - 6, y: y(p) + 4, fill: "#6f82a8", "font-size": 10, "text-anchor": "end" }, String(p)));
    });
    svg.appendChild(s("text", { x: 4, y: 10, fill: "#6f82a8", "font-size": 10 }, "mmHg"));
    var norm = s("rect", { x: Lm, y: y(139), width: TW - Lm - Rm, height: y(90) - y(139), fill: "#38f5a2", opacity: 0.06 });
    svg.appendChild(norm);
    var mapL = s("line", { x1: Lm, x2: TW - Rm, stroke: "#ffd36a", "stroke-dasharray": "4 4" });
    var sysL = s("line", { x1: Lm, x2: TW - Rm, stroke: "#ff6b7e", "stroke-dasharray": "2 4" });
    var diaL = s("line", { x1: Lm, x2: TW - Rm, stroke: "#6b9bff", "stroke-dasharray": "2 4" });
    svg.appendChild(mapL); svg.appendChild(sysL); svg.appendChild(diaL);
    var tl = s("text", { x: TW - Rm - 4, fill: "#ffd36a", "font-size": 10, "text-anchor": "end" }, "PAM");
    svg.appendChild(tl);
    for (var k = 0; k <= 4; k++) svg.appendChild(s("text", { x: Lm + (TW - Lm - Rm) * k / 4, y: TH - 6, fill: "#6f82a8", "font-size": 10, "text-anchor": k === 0 ? "start" : k === 4 ? "end" : "middle" }, (-win + win * k / 4) + " s"));
    var path = s("path", { fill: "none", stroke: "#ff5a6e", "stroke-width": 2, "stroke-linejoin": "round" });
    svg.appendChild(path);
    return { svg: svg, y: y, path: path, mapL: mapL, sysL: sysL, diaL: diaL, tl: tl, ex: function (i, n) { return Lm + (TW - Lm - Rm) * i / (n - 1); } };
  }

  MED.registerLab({
    id: "tension",
    sub: "PAM = débit cardiaque × résistances. Change la fréquence, le volume d'éjection, le calibre des artérioles et la rigidité des artères, puis fais une hémorragie et regarde le baroréflexe corriger.",
    mount: function (root, ctx) {
      var S = new Sim(), cir = buildCircuit(), WIN = 8, DT = 0.01, tr = buildTrace(WIN), NPTS = WIN / DT, buf = new Float32Array(NPTS), bi = 0, pacc = 0, flow = 0;
      var stage = h("div", { class: "stage" }, cir.svg, tr.svg);
      for (var w = 0; w < 1800; w++) S.step(0.005);
      for (var q = 0; q < NPTS; q++) buf[q] = S.P;
      var kv = {}, dl = h("dl", { class: "kv" });
      [["Systolique (PAS)", "sys"], ["Diastolique (PAD)", "dia"], ["Moyenne (PAM)", "map"], ["Pression pulsée", "pp"], ["Fréquence cardiaque", "hr"], ["Volume d'éjection", "sv"], ["Débit cardiaque", "co"], ["Résistances (RPT)", "r"], ["Tonus sympathique", "a"]].forEach(function (r) { var dd = h("dd"); kv[r[1]] = dd; dl.appendChild(h("dt", null, r[0])); dl.appendChild(dd); });
      var verdict = h("p", { style: { fontWeight: 600 } }), formula = h("p", { style: { fontFamily: "var(--mono)", fontSize: "13px" } });
      var live = h("div", { class: "panel live" }, h("h3", null, "Dernier battement"), verdict, formula, dl);

      var clock = new MED.Clock(function (tt, dt) { advance(dt || 0); }, { speed: 1 });
      function advance(dtReal) {
        var left = Math.min(dtReal, 0.25), n = Math.max(1, Math.ceil(left / 0.005));
        for (var i = 0; i < n && left > 0; i++) {
          var d = left / n; S.step(d); pacc += d;
          while (pacc >= DT) { pacc -= DT; buf[bi] = S.P; bi = (bi + 1) % NPTS; }
        }
        draw(left);
      }
      var rHR = MED.range({ label: "Fréquence cardiaque de base", min: 40, max: 160, step: 1, value: 75, unit: "bpm", onInput: function (v) { S.hr0 = v; } });
      var rSV = MED.range({ label: "Volume d'éjection de base", min: 30, max: 110, step: 1, value: 70, unit: "mL", onInput: function (v) { S.sv0 = v; } });
      var rR = MED.range({ label: "Résistances (calibre des artérioles)", min: 50, max: 220, step: 5, value: 100, unit: "%", onInput: function (v) { S.rf = v / 100; } });
      var rC = MED.range({ label: "Rigidité des artères", min: 40, max: 200, step: 5, value: 100, unit: "%", onInput: function (v) { S.cf = 100 / v; } });
      var autoBtn = h("button", { type: "button", class: "ib", "aria-pressed": "true" }, "Baroréflexe");
      autoBtn.onclick = function () { S.reflex = !S.reflex; autoBtn.setAttribute("aria-pressed", S.reflex ? "true" : "false"); };
      var controls = MED.controls({ clock: clock, stepSize: 0.1, speeds: [0.5, 1, 2, 4], extra: autoBtn });
      var chips = h("div", { class: "chips", role: "group", "aria-label": "Situation" }, h("span", { class: "lbl" }, "Situation"));
      [["Normal", 1], ["Orthostatisme (−15 % retour veineux)", 0.85], ["Hémorragie (−30 % retour veineux)", 0.7]].forEach(function (d, i) {
        var b = h("button", { type: "button", class: "chip", "aria-pressed": i === 0 ? "true" : "false" }, d[0]);
        b.onclick = function () { S.pf = d[1];[].forEach.call(chips.querySelectorAll(".chip"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); if (!clock.playing) clock.play(); };
        chips.appendChild(b);
      });
      var left = h("div", null, stage, controls, h("div", { class: "params" }, rHR, rSV, rR, rC), h("div", { style: { marginTop: "10px" } }, chips));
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
          h("li", null, "PAM = DC × RPT ; DC = FC × VES ; PAM ≈ PAD + 1/3 de la pression pulsée."),
          h("li", null, "Pression pulsée = PAS − PAD ≈ VES / compliance artérielle."),
          h("li", null, "Poiseuille : R ∝ 1/r⁴. Les artérioles sont le principal site de régulation des résistances."),
          h("li", null, "Baroréflexe : barorécepteurs (sinus carotidien, crosse aortique) → bulbe → sympathique/parasympathique. Correction en secondes."),
          h("li", null, "Régulation lente : rein (volume, système rénine-angiotensine-aldostérone).")),
        h("div", { class: "mnemo" }, "Modèle de Windkessel à 2 éléments : une cuve élastique (aorte) qui se vide à travers une résistance (artérioles). Pédagogique, pas un modèle clinique."));
      root.appendChild(left); root.appendChild(h("div", { class: "side" }, live, qHost, recall));

      function draw(dtReal) {
        var d = "", i, n = NPTS;
        for (i = 0; i < n; i += 2) { var idx = (bi + i) % n; d += (i ? "L" : "M") + tr.ex(i, n).toFixed(1) + " " + tr.y(buf[idx]).toFixed(1); }
        tr.path.setAttribute("d", d);
        var st = S.stats;
        [["mapL", st.map], ["sysL", st.sys], ["diaL", st.dia]].forEach(function (p) { tr[p[0]].setAttribute("y1", tr.y(p[1])); tr[p[0]].setAttribute("y2", tr.y(p[1])); });
        tr.tl.setAttribute("y", tr.y(st.map) - 4);
        kv.sys.textContent = MED.fmt(st.sys, 0) + " mmHg"; kv.dia.textContent = MED.fmt(st.dia, 0) + " mmHg"; kv.map.textContent = MED.fmt(st.map, 0) + " mmHg"; kv.pp.textContent = MED.fmt(st.pp, 0) + " mmHg";
        kv.hr.textContent = MED.fmt(st.hr, 0) + " /min"; kv.sv.textContent = MED.fmt(st.sv, 0) + " mL"; kv.co.textContent = MED.fmt(st.co, 1) + " L/min"; kv.r.textContent = MED.fmt(st.r / R0 * 100, 0) + " %";
        kv.a.textContent = S.reflex ? MED.fmt(S.A * 100, 0) + " %" : "désactivé";
        formula.textContent = "PAM ≈ DC × RPT = " + MED.fmt(st.co, 1) + " L/min × " + MED.fmt(st.r * 1000 / 60, 1) + " mmHg·min/L ≈ " + MED.fmt(st.co * st.r * 1000 / 60, 0) + " mmHg";
        verdict.textContent = st.sys >= 140 || st.dia >= 90 ? "Tension élevée (≥ 140/90 mmHg)" : st.map < 70 ? "Hypotension : perfusion des organes menacée" : "Pression dans la zone normale";
        verdict.style.color = verdict.textContent.indexOf("élevée") >= 0 || verdict.textContent.indexOf("Hypo") === 0 ? "var(--accent)" : "var(--ink)";
        // circuit
        var C = C0 * S.cf, wA = clamp(22 + (S.P - 93) * 0.14 * (1.75 / C), 14, 34);
        cir.art.setAttribute("stroke-width", wA.toFixed(1));
        var wR = clamp(14 * Math.pow(R0 / S.R, 0.25), 5, 24); cir.arteriole.setAttribute("stroke-width", wR.toFixed(1));
        var beatPhase = S.beat.Ts > S.beatT ? Math.sin(Math.PI * S.beatT / S.beat.Ts) : 0;
        cir.hc.setAttribute("r", (24 + 6 * beatPhase).toFixed(1));
        var steady = Math.max(0, S.P / S.R) * 0.55, pulse = Math.max(S.Q, S.P / S.R) * 0.55;
        cir.cells.forEach(function (c) {
          var seg1 = 330, u = c.u, v;
          if (u < seg1) v = pulse; else v = steady;
          c.u = (c.u + v * dtReal + cir.L) % cir.L;
          var p = cir.pos(c.u, c.j, wA, wR, 18); c.el.setAttribute("cx", p[0].toFixed(1)); c.el.setAttribute("cy", p[1].toFixed(1));
        });
      }
      draw(0);
      if (!MED.reduced()) clock.play(); else { for (var z = 0; z < 400; z++) advance(0.05); }
      return { destroy: function () { clock.destroy(); } };
    }
  });
})();
