// Lab "Poumon": ventilation, spirométrie (volumes, VEMS/CVF), échanges gazeux alvéolo-capillaires.
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, clamp = MED.clamp;

  // volumes en litres. CPT = VR + VRE + VT + VRI ; CV = VRE + VT + VRI ; CRF = VR + VRE ; tiff = VEMS / CVF
  var COND = {
    normal: { n: "Poumon sain", VR: 1.2, VRE: 1.2, VT: 0.5, VRI: 3.1, tiff: 0.8, ti: 0.4, t: "Valeurs de référence d'un adulte jeune (ordre de grandeur) : CV ≈ 4,8 L, CPT ≈ 6,0 L, VEMS/CVF ≈ 80 %." },
    obstr: { n: "Syndrome obstructif (BPCO, asthme)", VR: 2.6, VRE: 1.0, VT: 0.6, VRI: 2.2, tiff: 0.55, ti: 0.3, t: "Les bronches sont rétrécies : l'air sort lentement (VEMS/CVF < 70 %). L'air reste piégé : VR et CRF augmentent (distension)." },
    restr: { n: "Syndrome restrictif (fibrose)", VR: 1.0, VRE: 0.9, VT: 0.4, VRI: 1.5, tiff: 0.88, ti: 0.4, t: "Le poumon est rigide ou réduit : tous les volumes diminuent (CV et CPT ↓) mais l'air sort vite, donc VEMS/CVF est normal ou élevé." }
  };
  var QUESTIONS = [
    { q: "Un patient a un rapport VEMS/CVF de 55 % avec une CPT augmentée. Quel syndrome ?", o: ["Restrictif", "Obstructif avec distension", "Normal", "Mixte, sans autre précision"], a: 1, e: "VEMS/CVF < 70 % (rapport de Tiffeneau abaissé) = syndrome obstructif. L'augmentation de la CPT et du VR traduit une distension thoracique." },
    { q: "Fibrose pulmonaire : quel profil spirométrique attendez-vous ?", o: ["CV ↓, CPT ↓, VEMS/CVF normal ou ↑", "CV ↓, CPT ↑, VEMS/CVF ↓", "CV normale, VEMS/CVF ↓", "CV ↑, CPT ↑"], a: 0, e: "Syndrome restrictif : diminution de tous les volumes, y compris CPT et CV. Les voies aériennes ne sont pas obstruées, donc le rapport VEMS/CVF est normal ou élevé." },
    { q: "Quel volume ne peut pas être mesuré par une spirométrie simple ?", o: ["Le volume courant", "La capacité vitale", "Le volume résiduel", "Le volume de réserve expiratoire"], a: 2, e: "Le volume résiduel reste dans les poumons même après une expiration forcée : il ne sort pas dans le spiromètre. Il se mesure par dilution de gaz (hélium) ou par pléthysmographie." },
    { q: "Quelle est la définition de la capacité résiduelle fonctionnelle (CRF) ?", o: ["VT + VRI", "VR + VRE", "VRE + VT + VRI", "CPT − VT"], a: 1, e: "CRF = VR + VRE : le volume présent dans les poumons en fin d'expiration calme. C'est la position d'équilibre entre la rétraction élastique du poumon et celle, opposée, de la paroi thoracique." },
    { q: "Au niveau de la membrane alvéolo-capillaire, dans quel sens diffuse l'O₂ ?", o: ["Du sang vers l'alvéole", "De l'alvéole (PO₂ ≈ 100 mmHg) vers le sang veineux mêlé (≈ 40 mmHg)", "Il ne diffuse pas, c'est un transport actif", "Dans les deux sens à égalité"], a: 1, e: "La diffusion passive suit le gradient de pression partielle (loi de Fick). L'O₂ va de l'alvéole vers le sang ; le CO₂ (≈ 46 mmHg dans le sang veineux, ≈ 40 dans l'alvéole) diffuse en sens inverse." },
    { q: "Pourquoi la pression pleurale est-elle négative en fin d'expiration calme ?", o: ["Parce que le poumon est gonflé par la plèvre", "Parce que le poumon tend à se rétracter et la paroi thoracique à s'expandre, en sens opposés", "Parce que l'air est aspiré par le diaphragme", "Parce que le sang pulmonaire est sous vide"], a: 1, e: "À la CRF, la rétraction élastique du poumon vers l'intérieur est équilibrée par la tendance de la paroi à s'ouvrir : la plèvre, entre les deux, est en dépression (environ −5 cmH₂O)." }
  ];

  var W = 520, H = 250;
  function ydia(x, cy) { var t = (x - 45) / 230; return 205 * (1 - 2 * t * (1 - t)) + 2 * t * (1 - t) * cy; }
  function buildLungs() {
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Poumons, diaphragme et alvéole avec capillaire" });
    svg.appendChild(s("rect", { width: W, height: H, fill: "#0b1220" }));
    // cage thoracique
    var ribs = s("g", { stroke: "#2c3b5c", "stroke-width": 3, fill: "none" });
    for (var i = 0; i < 6; i++) { var y = 40 + i * 24; ribs.appendChild(s("path", { d: "M160 " + (y - 6) + " Q" + (160 - 130 - i * 3) + " " + (y - 20) + " " + (38 - i) + " " + (y + 10) })); ribs.appendChild(s("path", { d: "M160 " + (y - 6) + " Q" + (160 + 130 + i * 3) + " " + (y - 20) + " " + (282 + i) + " " + (y + 10) })); }
    svg.appendChild(ribs);
    var base = MED.smoothClosed([[0, 0], [38, -12], [56, -60], [50, -118], [26, -165], [-10, -168], [-34, -130], [-44, -60], [-32, -10]]);
    var lungL = s("path", { d: base, fill: "#e98fa0", stroke: "#b85167", "stroke-width": 2, opacity: 0.92 });
    var lungR = s("path", { d: base, fill: "#e98fa0", stroke: "#b85167", "stroke-width": 2, opacity: 0.92 });
    svg.appendChild(lungL); svg.appendChild(lungR);
    var dia = s("path", { fill: "#9b2f45", stroke: "#e5384f", "stroke-width": 3, "stroke-linecap": "round" }); svg.appendChild(dia);
    var air = s("g", { stroke: "#fff4f6", "stroke-width": 3, "stroke-linecap": "round", fill: "none" });
    air.appendChild(s("path", { d: "M160 8V60" })); air.appendChild(s("path", { d: "M160 60L120 110M160 60L200 110M120 110L100 150M200 110L220 150M120 110L140 140M200 110L180 140", "stroke-width": 2 }));
    svg.appendChild(air);
    var flow = [];
    for (i = 0; i < 6; i++) { var c = s("circle", { r: 2.6, fill: "#9fe8ff", opacity: 0 }); svg.appendChild(c); flow.push({ el: c, p: i / 6 }); }
    // légende
    svg.appendChild(s("text", { x: 160, y: H - 6, fill: "#7f93bb", "font-size": 10, "text-anchor": "middle" }, "diaphragme"));
    svg.appendChild(s("text", { x: 164, y: 14, fill: "#7f93bb", "font-size": 10 }, "trachée"));
    // alvéole (zoom)
    var gz = s("g");
    gz.appendChild(s("rect", { x: 298, y: 10, width: 214, height: 230, rx: 10, fill: "#101a33", stroke: "#2c3b5c" }));
    var alv = s("circle", { cx: 392, cy: 118, fill: "#a5321f", opacity: 0.15, stroke: "#ffb3a0", "stroke-width": 3 });
    var cap = s("path", { fill: "none", stroke: "#4466c8", "stroke-width": 18, "stroke-linecap": "round", opacity: 0.9 });
    var capIn = s("path", { fill: "none", stroke: "#2b3f8f", "stroke-width": 12, "stroke-linecap": "round" });
    gz.appendChild(alv); gz.appendChild(cap); gz.appendChild(capIn);
    gz.appendChild(s("text", { x: 405, y: 28, fill: "#ffb3a0", "font-size": 11, "text-anchor": "middle" }, "Alvéole : PO₂ 100, PCO₂ 40 mmHg"));
    gz.appendChild(s("text", { x: 405, y: 230, fill: "#9fb0ff", "font-size": 11, "text-anchor": "middle" }, "Sang : PO₂ 40 → 100 mmHg"));
    var parts = [];
    for (i = 0; i < 22; i++) { var kind = i < 12 ? "o2" : "co2"; var p = s("circle", { r: 4.2, fill: kind === "o2" ? "#59d0ff" : "#b5b5b5", opacity: 0.9 }); gz.appendChild(p); parts.push({ el: p, kind: kind, p: Math.random(), y: 70 + Math.random() * 100, dy: (Math.random() - 0.5) * 20 }); }
    var rbc = [];
    for (i = 0; i < 6; i++) { var r = s("ellipse", { rx: 8, ry: 5, fill: "#c4263d" }); gz.appendChild(r); rbc.push({ el: r, p: i / 6 }); }
    gz.appendChild(s("text", { x: 316, y: 214, fill: "#59d0ff", "font-size": 10 }, "● O₂")); gz.appendChild(s("text", { x: 360, y: 214, fill: "#b5b5b5", "font-size": 10 }, "● CO₂"));
    svg.appendChild(gz);
    return { svg: svg, lungL: lungL, lungR: lungR, dia: dia, flow: flow, alv: alv, cap: cap, capIn: capIn, parts: parts, rbc: rbc };
  }
  function buildSpiro(win) {
    var TW = 520, TH = 210, L = 40, R = 48, T = 12, B = 24, svg = s("svg", { viewBox: "0 0 " + TW + " " + TH, role: "img", "aria-label": "Spirogramme : volume pulmonaire en fonction du temps" });
    function y(v) { return T + (7 - v) / 7 * (TH - T - B); }
    svg.appendChild(s("rect", { width: TW, height: TH, fill: "#0b1220" }));
    [0, 2, 4, 6].forEach(function (v) { svg.appendChild(s("line", { x1: L, x2: TW - R, y1: y(v), y2: y(v), stroke: "#1c2a44" })); svg.appendChild(s("text", { x: L - 6, y: y(v) + 4, fill: "#6f82a8", "font-size": 10, "text-anchor": "end" }, v + " L")); });
    var gridT = s("g"); svg.appendChild(gridT);
    var marks = {};
    [["cpt", "CPT", "#ff8a99"], ["crf", "CRF", "#ffe08a"], ["vr", "VR", "#7fe3ff"]].forEach(function (m) {
      var ln = s("line", { x1: L, x2: TW - R, stroke: m[2], "stroke-dasharray": "5 4", "stroke-width": 1.2 }), tx = s("text", { x: TW - R + 6, fill: m[2], "font-size": 11 }, m[1]);
      svg.appendChild(ln); svg.appendChild(tx); marks[m[0]] = { ln: ln, tx: tx };
    });
    var fev = s("line", { stroke: "#38f5a2", "stroke-width": 1.4, "stroke-dasharray": "3 3" }), fevT = s("text", { fill: "#38f5a2", "font-size": 11 }, "");
    svg.appendChild(fev); svg.appendChild(fevT);
    var path = s("path", { fill: "none", stroke: "#38f5a2", "stroke-width": 2.2, "stroke-linejoin": "round" }); svg.appendChild(path);
    var dot = s("circle", { r: 4, fill: "#38f5a2" }); svg.appendChild(dot);
    svg.appendChild(s("text", { x: TW - R - 2, y: TH - 6, fill: "#6f82a8", "font-size": 10, "text-anchor": "end" }, "maintenant"));
    svg.appendChild(s("text", { x: L, y: TH - 6, fill: "#6f82a8", "font-size": 10 }, "−" + win + " s"));
    return { svg: svg, y: y, path: path, dot: dot, marks: marks, fev: fev, fevT: fevT, ex: function (i, n) { return L + (TW - L - R) * i / (n - 1); }, L: L, TWR: TW - R };
  }

  MED.registerLab({
    id: "poumon",
    sub: "Respiration, volumes pulmonaires et spirométrie. Lance une manœuvre forcée pour mesurer la CV, le VEMS et le rapport de Tiffeneau, puis compare trois profils.",
    mount: function (root, ctx) {
      var cond = "normal", C = COND.normal, rr = 12, vtScale = 1, WIN = 24, DT = 0.05, NP = WIN / DT, buf = new Float32Array(NP), bi = 0, pacc = 0;
      var lung = buildLungs(), sp = buildSpiro(WIN);
      var stage = h("div", { class: "stage" }, lung.svg, sp.svg);
      var t = 0, V = 0, flowSign = 0, man = null, lastTiff = null, quietPhase = 0, Vprev = 0;
      function vols() { var VR = C.VR, CRF = C.VR + C.VRE, CV = C.VRE + C.VT + C.VRI; return { VR: VR, CRF: CRF, CV: CV, CPT: VR + CV, VT: C.VT * vtScale }; }
      function quietV(ph) {
        var v = vols(), ti = C.ti, f;
        if (ph < ti) f = 0.5 - 0.5 * Math.cos(Math.PI * ph / ti); else f = 0.5 + 0.5 * Math.cos(Math.PI * (ph - ti) / (1 - ti));
        return v.CRF + v.VT * f;
      }
      V = quietV(0); Vprev = V; for (var q = 0; q < NP; q++) buf[q] = V;
      var kv = {}, dl = h("dl", { class: "kv" });
      [["Volume pulmonaire", "v"], ["Débit d'air", "fl"], ["Pression pleurale", "pp"], ["Pression alvéolaire", "pa"], ["Volume courant (VT)", "vt"], ["Capacité vitale (CV)", "cv"], ["CRF", "crf"], ["CPT", "cpt"], ["VR", "vr"], ["VEMS / CVF", "ti"]].forEach(function (r) { var dd = h("dd"); kv[r[1]] = dd; dl.appendChild(h("dt", null, r[0])); dl.appendChild(dd); });
      var phase = h("p", { class: "phase" }), ptxt = h("p"), ctxt = h("p", { style: { color: "var(--accent)", fontWeight: 600 } });
      var live = h("div", { class: "panel live" }, h("h3", null, "En ce moment"), phase, ptxt, ctxt, dl);
      var clock = new MED.Clock(function (tt, dt) { tick(dt || 0); }, { speed: 1 });

      function startManeuver() { if (man) return; man = { s: 0, t: 0, v0: V, fev1: null }; sp.fev.setAttribute("opacity", 0); sp.fevT.textContent = ""; if (!clock.playing) clock.play(); }
      function tick(dt) {
        t += dt; var v = vols();
        Vprev = V;
        var tag = "calm";
        if (man) {
          man.t += dt; tag = "man";
          if (man.s === 0) { var d = 1.6, p = MED.smooth(man.t / d); V = man.v0 + (v.CPT - man.v0) * p; if (man.t >= d) { man.s = 1; man.t = 0; } }
          else if (man.s === 1) { V = v.CPT; if (man.t >= 0.6) { man.s = 2; man.t = 0; man.tm = t; } }
          else if (man.s === 2) {
            var tau = 1 / -Math.log(1 - C.tiff); V = v.VR + v.CV * Math.exp(-man.t / tau);
            if (man.fev1 == null && man.t >= 1) { man.fev1 = v.CPT - V; lastTiff = man.fev1 / v.CV; markFev(v, man.fev1); }
            if (v.CPT - V >= v.CV * 0.985) { man.s = 3; man.t = 0; man.v0 = V; }
          } else if (man.s === 3) { var d3 = 1.5; V = man.v0 + (quietV(0) - man.v0) * MED.smooth(man.t / d3); if (man.t >= d3) { man = null; quietPhase = 0; } }
        } else {
          quietPhase = (quietPhase + dt * rr / 60) % 1; V = quietV(quietPhase);
        }
        pacc += dt; while (pacc >= DT) { pacc -= DT; buf[bi] = V; bi = (bi + 1) % NP; }
        flowSign = dt > 0 ? (V - Vprev) / dt : flowSign;
        draw(dt, tag);
      }
      function markFev(v, fev) {
        sp.fev.setAttribute("opacity", 1);
        sp.fevT.textContent = "VEMS = " + MED.fmt(fev, 1) + " L";
        fevInfo = { x: sp.TWR - 80, y: sp.y(v.CPT - fev) };
      }
      var fevInfo = null;
      function draw(dt, tag) {
        var v = vols(), d = Math.tanh((V - v.CRF) / 1.2);
        var sx = 0.97 + 0.06 * d, sy = 0.95 + 0.14 * d, cy = 175 - 22 * d;
        lung.dia.setAttribute("d", "M45 205Q160 " + cy.toFixed(1) + " 275 205L275 230L45 230Z");
        [[lung.lungL, 105], [lung.lungR, 215]].forEach(function (p) { var yb = ydia(p[1], cy) - 3; p[0].setAttribute("transform", "translate(" + p[1] + "," + yb.toFixed(1) + ") scale(" + (p[1] < 160 ? -sx : sx).toFixed(3) + "," + sy.toFixed(3) + ")"); });
        // flux d'air
        var fl = flowSign, mag = clamp(Math.abs(fl) / 1.2, 0, 1);
        lung.flow.forEach(function (f) {
          if (mag < 0.04) { f.el.setAttribute("opacity", 0); return; }
          f.p = (f.p + (fl > 0 ? 1 : -1) * dt * (0.4 + mag * 1.6) + 1) % 1;
          var y = 8 + f.p * 55; f.el.setAttribute("cx", 160 + Math.sin(f.p * 12) * 3); f.el.setAttribute("cy", y); f.el.setAttribute("opacity", 0.4 + 0.5 * mag);
        });
        // alvéole
        var r = 56 + 14 * d; lung.alv.setAttribute("cx", 392); lung.alv.setAttribute("cy", 118); lung.alv.setAttribute("r", r.toFixed(1));
        var capD = "M338 40Q" + (392 - r - 20) + " 118 338 205"; // capillaire à gauche de l'alvéole
        capD = "M470 36Q" + (392 + r + 26) + " 118 470 205"; lung.cap.setAttribute("d", capD); lung.capIn.setAttribute("d", capD);
        var xCap = 392 + r + 14;
        lung.rbc.forEach(function (rb) { rb.p = (rb.p + dt * 0.12) % 1; var yy = 36 + rb.p * 170, tt = (yy - 36) / 170, xx = 470 - (470 - (392 + r + 26)) * 2 * tt * (1 - tt) * 2 * 1; xx = (1 - tt) * (1 - tt) * 470 + 2 * tt * (1 - tt) * (392 + r + 26) + tt * tt * 470; yy = 36 + 169 * tt; rb.el.setAttribute("cx", xx.toFixed(1)); rb.el.setAttribute("cy", yy.toFixed(1)); rb.el.setAttribute("transform", "rotate(90 " + xx.toFixed(1) + " " + yy.toFixed(1) + ")"); });
        lung.parts.forEach(function (pt) {
          pt.p = (pt.p + dt * 0.35) % 1;
          var wall = 392 + r - 1, cx0 = 392 + r - 36, cx1 = 392 + r + 22, x = pt.kind === "o2" ? cx0 + (cx1 - cx0) * pt.p : cx1 - (cx1 - cx0) * pt.p;
          var yy = clamp(118 + (pt.y - 118) * 0.75 + Math.sin(pt.p * 9) * 3, 50, 200);
          var inside = Math.abs(yy - 118) < r * 0.95; pt.el.setAttribute("cx", x.toFixed(1)); pt.el.setAttribute("cy", yy.toFixed(1)); pt.el.setAttribute("opacity", (inside ? 0.95 : 0.0) * (0.3 + 0.7 * Math.sin(pt.p * Math.PI)));
        });
        // spirogramme
        var dp = "", i, n = NP; for (i = 0; i < n; i++) { var idx = (bi + i) % n; dp += (i ? "L" : "M") + sp.ex(i, n).toFixed(1) + " " + sp.y(buf[idx]).toFixed(1); }
        sp.path.setAttribute("d", dp); sp.dot.setAttribute("cx", sp.TWR); sp.dot.setAttribute("cy", sp.y(V));
        [["cpt", v.CPT], ["crf", v.CRF], ["vr", v.VR]].forEach(function (m) { var mk = sp.marks[m[0]]; mk.ln.setAttribute("y1", sp.y(m[1])); mk.ln.setAttribute("y2", sp.y(m[1])); mk.tx.setAttribute("y", sp.y(m[1]) + 4); });
        if (fevInfo) { sp.fev.setAttribute("x1", sp.L); sp.fev.setAttribute("x2", sp.TWR); sp.fev.setAttribute("y1", fevInfo.y); sp.fev.setAttribute("y2", fevInfo.y); sp.fevT.setAttribute("x", sp.L + 8); sp.fevT.setAttribute("y", fevInfo.y - 5); }
        // textes
        var ppl = -5 - 3 * (V - v.CRF) / 1.0 * 0.6 - (man && man.s === 2 ? -12 : 0), pal = -fl * (cond === "obstr" ? 3.5 : 1.2) * 1 * (man ? 4 : 1);
        kv.v.textContent = MED.fmt(V, 2) + " L"; kv.fl.textContent = Math.abs(fl) < 0.05 ? "≈ 0" : (fl > 0 ? "inspiration " : "expiration ") + MED.fmt(Math.abs(fl), 1) + " L/s";
        kv.pp.textContent = MED.fmt(ppl, 0) + " cmH₂O"; kv.pa.textContent = (pal > 0 ? "+" : "") + MED.fmt(pal, 1) + " cmH₂O";
        kv.vt.textContent = MED.fmt(v.VT, 2) + " L"; kv.cv.textContent = MED.fmt(v.CV, 1) + " L"; kv.crf.textContent = MED.fmt(v.CRF, 1) + " L"; kv.cpt.textContent = MED.fmt(v.CPT, 1) + " L"; kv.vr.textContent = MED.fmt(v.VR, 1) + " L (non mesurable en spirométrie)";
        kv.ti.textContent = lastTiff == null ? "lance la manœuvre" : MED.fmt(lastTiff * 100, 0) + " %" + (lastTiff < 0.7 ? " (obstruction)" : "");
        var ph;
        if (man) ph = man.s === 0 ? ["Inspiration maximale", "Tu inspires jusqu'à la capacité pulmonaire totale (CPT)."] : man.s === 1 ? ["Apnée brève", "Le poumon est plein : volume = CPT."] : man.s === 2 ? ["Expiration forcée", "Tu expires le plus fort et le plus vite possible jusqu'au volume résiduel. Le volume expiré à la 1re seconde est le VEMS ; le total expiré est la capacité vitale forcée (CVF)."] : ["Retour au calme", "Retour à la respiration normale."];
        else ph = flowSign > 0.03 ? ["Inspiration", "Le diaphragme se contracte et s'abaisse, la cage thoracique s'élargit : la pression pleurale devient plus négative, la pression alvéolaire passe sous la pression atmosphérique et l'air entre."] : flowSign < -0.03 ? ["Expiration (passive au repos)", "Le diaphragme se relâche : la rétraction élastique du poumon pousse l'air dehors, la pression alvéolaire devient légèrement positive."] : ["Pause", "Fin d'expiration : la pression alvéolaire est nulle (égale à l'atmosphère), pas de flux d'air."];
        phase.textContent = ph[0]; ptxt.textContent = ph[1]; ctxt.textContent = C.t;
      }

      var rrR = MED.range({ label: "Fréquence respiratoire", min: 6, max: 40, step: 1, value: rr, unit: "/min", onInput: function (v) { rr = v; } });
      var vtR = MED.range({ label: "Volume courant", min: 50, max: 250, step: 10, value: 100, unit: "% de la valeur de repos", onInput: function (v) { vtScale = v / 100; } });
      var manBtn = h("button", { type: "button", class: "btn" }, "▶ Manœuvre de spirométrie forcée"); manBtn.onclick = startManeuver;
      var condBox = h("div", { class: "chips", role: "group", "aria-label": "Profil" }, h("span", { class: "lbl" }, "Profil"));
      Object.keys(COND).forEach(function (k) {
        var b = h("button", { type: "button", class: "chip", "aria-pressed": k === cond ? "true" : "false" }, COND[k].n);
        b.onclick = function () { cond = k; C = COND[k]; lastTiff = null; fevInfo = null; sp.fev.setAttribute("opacity", 0); sp.fevT.textContent = ""; man = null; quietPhase = 0; V = quietV(0); for (var i = 0; i < NP; i++) buf[i] = V;[].forEach.call(condBox.querySelectorAll(".chip"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); tick(0); };
        condBox.appendChild(b);
      });
      var controls = MED.controls({ clock: clock, stepSize: 0.1, speeds: [0.5, 1, 2] });
      var left = h("div", null, stage, controls, h("div", { style: { margin: "10px 0" } }, manBtn), h("div", { class: "params" }, rrR, vtR), h("div", { style: { marginTop: "10px" } }, condBox));
      var qi = 0, qHost = h("div");
      function nextQ() { MED.clear(qHost); var box = MED.predict(QUESTIONS[qi % QUESTIONS.length], function () { if (ctx && ctx.done) ctx.done(); }); var nb = h("button", { type: "button", class: "btn", style: { marginTop: "8px" } }, "Question suivante →"); nb.onclick = function () { qi++; nextQ(); }; box.appendChild(nb); qHost.appendChild(box); }
      nextQ();
      var recall = h("div", { class: "panel recall" }, h("h3", null, "À retenir"),
        h("ul", null,
          h("li", null, "CV = VRE + VT + VRI ; CPT = CV + VR ; CRF = VR + VRE."),
          h("li", null, "Obstructif : VEMS/CVF < 70 %, VR et CPT peuvent augmenter. Restrictif : CV et CPT diminuées, VEMS/CVF normal."),
          h("li", null, "Inspiration : diaphragme + intercostaux externes (actif). Expiration calme : passive."),
          h("li", null, "Loi de Fick : la diffusion d'un gaz à travers la membrane est proportionnelle à la surface et au gradient de pression partielle, et inversement à l'épaisseur."),
          h("li", null, "Pression pleurale négative au repos (≈ −5 cmH₂O) : équilibre entre rétraction du poumon et expansion de la paroi.")),
        h("div", { class: "mnemo" }, "Les mouvements du poumon sont exagérés sur le dessin pour qu'on les voie ; les volumes et les courbes sont, eux, à l'échelle."));
      root.appendChild(left); root.appendChild(h("div", { class: "side" }, live, qHost, recall));
      tick(0);
      if (!MED.reduced()) clock.play();
      return { destroy: function () { clock.destroy(); } };
    }
  });
})();
