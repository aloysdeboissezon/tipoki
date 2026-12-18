// Page "Outils": calculateurs interactifs de PASS/DFGSM (cinétique enzymatique, décroissance, tests diagnostiques, acide-base, Nernst, pharmacocinétique).
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, fmt = MED.fmt;
  var PW = 300, PH = 150, PADL = 34, PADB = 20;

  function plot(opts) {
    // opts: xmax, ymax, xlabel, ylabel, series [{pts:[[x,y]], color}], marks [{x,y,label}]
    var svg = s("svg", { viewBox: "0 0 " + PW + " " + PH, role: "img", "aria-label": opts.aria || "Graphique" });
    function X(x) { return PADL + (x - (opts.xmin || 0)) / (opts.xmax - (opts.xmin || 0)) * (PW - PADL - 8); }
    function Y(y) { return PH - PADB - (y - (opts.ymin || 0)) / (opts.ymax - (opts.ymin || 0)) * (PH - PADB - 10); }
    svg.appendChild(s("line", { x1: PADL, y1: PH - PADB, x2: PW - 6, y2: PH - PADB, stroke: "#3A4C78" }));
    svg.appendChild(s("line", { x1: PADL, y1: 8, x2: PADL, y2: PH - PADB, stroke: "#3A4C78" }));
    svg.appendChild(s("text", { x: PW - 6, y: PH - 6, fill: "#8FA3CC", "font-size": 9, "text-anchor": "end" }, opts.xlabel || ""));
    svg.appendChild(s("text", { x: PADL + 4, y: 16, fill: "#8FA3CC", "font-size": 9 }, opts.ylabel || ""));
    [0, 0.5, 1].forEach(function (f) { var yv = (opts.ymin || 0) + f * (opts.ymax - (opts.ymin || 0)); svg.appendChild(s("text", { x: PADL - 4, y: Y(yv) + 3, fill: "#8FA3CC", "font-size": 8.5, "text-anchor": "end" }, fmt(yv, Math.abs(yv) < 10 && yv % 1 ? 1 : 0))); });
    [0, 0.5, 1].forEach(function (f) { var xv = (opts.xmin || 0) + f * (opts.xmax - (opts.xmin || 0)); svg.appendChild(s("text", { x: X(xv), y: PH - PADB + 11, fill: "#8FA3CC", "font-size": 8.5, "text-anchor": "middle" }, fmt(xv, Math.abs(xv) < 10 && xv % 1 ? 1 : 0))); });
    (opts.series || []).forEach(function (sr) { svg.appendChild(s("path", { d: "M" + sr.pts.map(function (p) { return X(p[0]).toFixed(1) + " " + Y(Math.max(opts.ymin || 0, Math.min(opts.ymax, p[1]))).toFixed(1); }).join("L"), fill: "none", stroke: sr.color || "#3DF2A4", "stroke-width": 2.2, "stroke-dasharray": sr.dash || "" })); });
    (opts.marks || []).forEach(function (m) { svg.appendChild(s("circle", { cx: X(m.x), cy: Y(m.y), r: 4, fill: "#FFD978" })); if (m.label) svg.appendChild(s("text", { x: Math.min(PW - 40, X(m.x) + 7), y: Y(m.y) - 6, fill: "#FFD978", "font-size": 9 }, m.label)); });
    return svg;
  }
  function range(lbl, min, max, step, val, unit, digits, cb) { return MED.range({ label: lbl, min: min, max: max, step: step, value: val, unit: unit, digits: digits, onInput: cb }); }
  function curve(f, a, b, n) { var out = [], i; for (i = 0; i <= n; i++) { var x = a + (b - a) * i / n; out.push([x, f(x)]); } return out; }
  function outCell(host, label) { var b = h("b", null, "—"), d = h("div", null, label, b); host.appendChild(d); return b; }
  function card(title, eq, intro) { var out = h("div", { class: "out" }), plotHost = h("div", { class: "plot" }), ctrls = h("div"); var c = h("section", { class: "tool" }, h("h2", null, title), h("p", { style: { margin: 0, color: "var(--muted)", fontSize: "14px" } }, intro), h("div", { class: "eq" }, eq), plotHost, ctrls, out); return { el: c, out: out, plotHost: plotHost, ctrls: ctrls }; }
  function setPlot(host, svg) { MED.clear(host); host.appendChild(svg); }

  function michaelis() {
    var c = card("Michaelis-Menten", "v = Vmax·[S] / (Km + [S])", "Vitesse d'une enzyme en fonction de la concentration en substrat. Km = [S] pour v = Vmax/2 ; plus Km est petit, plus l'affinité est grande."), vmax = 100, km = 5, S = 5, inh = "none", ki = 3, I = 5;
    var sel = h("select", { "aria-label": "Type d'inhibition" }, h("option", { value: "none" }, "Sans inhibiteur"), h("option", { value: "comp" }, "Inhibiteur compétitif (Km apparent ↑, Vmax inchangée)"), h("option", { value: "noncomp" }, "Inhibiteur non compétitif (Vmax ↓, Km inchangé)"));
    var o1 = outCell(c.out, "v à [S]"), o2 = outCell(c.out, "% de Vmax"), o3 = outCell(c.out, "Km apparent"), o4 = outCell(c.out, "Vmax apparente");
    function upd() { var a = inh === "comp" ? 1 + I / ki : 1, kma = km * a, vma = inh === "noncomp" ? vmax / (1 + I / ki) : vmax; function v(x) { return vma * x / (kma + x); }
      o1.textContent = fmt(v(S), 1); o2.textContent = fmt(v(S) / vmax * 100, 0) + " %"; o3.textContent = fmt(kma, 1); o4.textContent = fmt(vma, 0);
      setPlot(c.plotHost, plot({ xmax: 50, ymax: 100, xlabel: "[S] (mmol/L)", ylabel: "v", aria: "Courbe de Michaelis-Menten", series: [{ pts: curve(function (x) { return vmax * x / (km + x); }, 0, 50, 60), color: "#6C8CFF", dash: inh === "none" ? "" : "4 3" }].concat(inh === "none" ? [] : [{ pts: curve(v, 0, 50, 60), color: "#3DF2A4" }]), marks: [{ x: S, y: v(S), label: "v" }] })); }
    sel.onchange = function () { inh = sel.value; upd(); };
    c.ctrls.appendChild(h("div", { class: "params" }, range("Vmax", 20, 100, 1, vmax, "", 0, function (v) { vmax = v; upd(); }), range("Km", 1, 20, 0.5, km, " mmol/L", 1, function (v) { km = v; upd(); }), range("[S]", 0.5, 50, 0.5, S, " mmol/L", 1, function (v) { S = v; upd(); }), range("[I] / Ki", 0, 10, 0.5, I, "", 1, function (v) { I = v; upd(); }), sel));
    upd(); return c.el;
  }
  function decay() {
    var c = card("Décroissance radioactive", "A(t) = A0 · e^(−λt) ; λ = ln2 / T", "Utile en biophysique (PASS UE11) : activité résiduelle après un temps t pour une période T."), T = 6, t = 12, A0 = 100;
    var o1 = outCell(c.out, "A(t)"), o2 = outCell(c.out, "Fraction restante"), o3 = outCell(c.out, "λ (par h)"), o4 = outCell(c.out, "Nb de périodes");
    function upd() { var lam = Math.LN2 / T; function A(x) { return A0 * Math.exp(-lam * x); }
      o1.textContent = fmt(A(t), 1); o2.textContent = fmt(A(t) / A0 * 100, 1) + " %"; o3.textContent = fmt(lam, 3); o4.textContent = fmt(t / T, 2);
      setPlot(c.plotHost, plot({ xmax: 48, ymax: A0, xlabel: "t (h)", ylabel: "activité", aria: "Courbe de décroissance", series: [{ pts: curve(A, 0, 48, 80) }], marks: [{ x: t, y: A(t), label: fmt(A(t), 0) }, { x: T, y: A0 / 2, label: "T" }] })); }
    c.ctrls.appendChild(h("div", { class: "params" }, range("Période T", 1, 24, 0.5, T, " h", 1, function (v) { T = v; upd(); }), range("Temps t", 0, 48, 0.5, t, " h", 1, function (v) { t = v; upd(); }), range("Activité initiale", 10, 100, 1, A0, "", 0, function (v) { A0 = v; upd(); })));
    upd(); return c.el;
  }
  function diag() {
    var c = card("Tests diagnostiques", "Se = VP/(VP+FN) · Sp = VN/(VN+FP) · VPP · VPN", "Prévalence, sensibilité et spécificité : observe comment la valeur prédictive positive s'effondre quand la maladie est rare."), prev = 5, se = 90, sp = 90;
    var tbl = h("table", { class: "tbl" }); c.ctrls.appendChild(tbl);
    var o1 = outCell(c.out, "VPP"), o2 = outCell(c.out, "VPN"), o3 = outCell(c.out, "RV +"), o4 = outCell(c.out, "RV −");
    function upd() { var N = 10000, mal = N * prev / 100, sain = N - mal, vp = mal * se / 100, fn = mal - vp, vn = sain * sp / 100, fp = sain - vn;
      var vpp = vp / (vp + fp) * 100, vpn = vn / (vn + fn) * 100;
      o1.textContent = fmt(vpp, 1) + " %"; o2.textContent = fmt(vpn, 1) + " %"; o3.textContent = sp >= 100 ? "∞" : fmt(se / (100 - sp), 1); o4.textContent = se <= 0 ? "∞" : fmt((100 - se) / sp, 2);
      MED.clear(tbl); tbl.appendChild(h("tr", null, h("th"), h("th", null, "Malade"), h("th", null, "Sain"))); tbl.appendChild(h("tr", null, h("th", null, "Test +"), h("td", null, fmt(vp, 0) + " (VP)"), h("td", null, fmt(fp, 0) + " (FP)"))); tbl.appendChild(h("tr", null, h("th", null, "Test −"), h("td", null, fmt(fn, 0) + " (FN)"), h("td", null, fmt(vn, 0) + " (VN)")));
      setPlot(c.plotHost, plot({ xmax: 100, ymax: 100, xlabel: "prévalence (%)", ylabel: "VPP (%)", aria: "VPP selon la prévalence", series: [{ pts: curve(function (p) { var m = p, sa = 100 - p; var a = m * se / 100, b2 = sa * (100 - sp) / 100; return a / (a + b2) * 100; }, 0.01, 100, 100) }], marks: [{ x: prev, y: vpp, label: "VPP" }] })); }
    c.ctrls.insertBefore(h("div", { class: "params" }, range("Prévalence", 0.1, 100, 0.1, prev, " %", 1, function (v) { prev = v; upd(); }), range("Sensibilité", 1, 100, 1, se, " %", 0, function (v) { se = v; upd(); }), range("Spécificité", 1, 100, 1, sp, " %", 0, function (v) { sp = v; upd(); })), tbl);
    upd(); return c.el;
  }
  function acid() {
    var c = card("Équilibre acido-basique", "pH = 6,1 + log([HCO₃⁻] / (0,03·PCO₂))", "Henderson-Hasselbalch appliqué au sang artériel : identifie acidose ou alcalose, métabolique ou respiratoire."), hco = 24, pco = 40;
    var o1 = outCell(c.out, "pH"), o2 = outCell(c.out, "Diagnostic"), o3 = outCell(c.out, "[H⁺] (nmol/L)");
    function pH(hc, pc) { return 6.1 + Math.log10(hc / (0.03 * pc)); }
    function upd() { var p = pH(hco, pco), dg = p < 7.38 ? (hco < 22 ? "Acidose métabolique" : pco > 45 ? "Acidose respiratoire" : "Acidose") : p > 7.42 ? (hco > 26 ? "Alcalose métabolique" : pco < 35 ? "Alcalose respiratoire" : "Alcalose") : "Équilibré";
      o1.textContent = fmt(p, 2); o2.textContent = dg; o3.textContent = fmt(Math.pow(10, 9 - p), 0);
      setPlot(c.plotHost, plot({ xmin: 10, xmax: 60, ymin: 6.8, ymax: 7.8, xlabel: "HCO₃⁻ (mmol/L)", ylabel: "pH", aria: "pH selon les bicarbonates", series: [{ pts: curve(function (x) { return pH(x, pco); }, 10, 60, 60) }], marks: [{ x: hco, y: p, label: fmt(p, 2) }] })); }
    c.ctrls.appendChild(h("div", { class: "params" }, range("HCO₃⁻", 10, 60, 1, hco, " mmol/L", 0, function (v) { hco = v; upd(); }), range("PCO₂", 15, 100, 1, pco, " mmHg", 0, function (v) { pco = v; upd(); })));
    upd(); return c.el;
  }
  function nernst() {
    var c = card("Équation de Nernst", "E = (61,5 / z) · log([ion]ₑₓₜ / [ion]ᵢₙₜ) à 37 °C", "Potentiel d'équilibre d'un ion de charge z : calcule celui du K⁺ quand la kaliémie change (hyperkaliémie → dépolarisation)."), ext = 4, int = 140, z = 1;
    var o1 = outCell(c.out, "E (mV)"), o2 = outCell(c.out, "Ratio ext/int");
    function E(e) { return 61.5 / z * Math.log10(e / int); }
    function upd() { o1.textContent = fmt(E(ext), 1); o2.textContent = fmt(ext / int, 3);
      setPlot(c.plotHost, plot({ xmin: 1, xmax: 12, ymin: -110, ymax: 0, xlabel: "[ion] ext (mmol/L)", ylabel: "E (mV)", aria: "Potentiel de Nernst", series: [{ pts: curve(E, 1, 12, 60) }], marks: [{ x: ext, y: E(ext), label: fmt(E(ext), 0) + " mV" }] })); }
    c.ctrls.appendChild(h("div", { class: "params" }, range("[K⁺] extracellulaire", 1, 12, 0.1, ext, " mmol/L", 1, function (v) { ext = v; upd(); }), range("[K⁺] intracellulaire", 100, 160, 1, int, " mmol/L", 0, function (v) { int = v; upd(); })));
    upd(); return c.el;
  }
  function pk() {
    var c = card("Pharmacocinétique", "C(t) = (D/V) · e^(−k·t) ; t½ = ln2 / k", "Médicament en bolus IV, modèle monocompartimental : concentration, demi-vie et accumulation à l'état d'équilibre.");
    var dose = 500, V = 40, t12 = 6, tau = 8;
    var o1 = outCell(c.out, "C0 (mg/L)"), o2 = outCell(c.out, "k (par h)"), o3 = outCell(c.out, "Clairance (L/h)"), o4 = outCell(c.out, "Équilibre après"), o5 = outCell(c.out, "Facteur d'accumulation");
    function upd() { var k = Math.LN2 / t12, C0 = dose / V; o1.textContent = fmt(C0, 1); o2.textContent = fmt(k, 3); o3.textContent = fmt(k * V, 1); o4.textContent = fmt(4.5 * t12, 0) + " h"; o5.textContent = fmt(1 / (1 - Math.exp(-k * tau)), 2);
      var ser = [], rep = 0, lvl = 0; function Cs(t) { var n = Math.floor(t / tau), tt = t - n * tau, acc = (1 - Math.exp(-k * tau * (n + 1))) / (1 - Math.exp(-k * tau)); return C0 * acc * Math.exp(-k * tt); }
      setPlot(c.plotHost, plot({ xmax: 72, ymax: Math.max(C0 * 3, 1), xlabel: "t (h)", ylabel: "mg/L", aria: "Concentrations plasmatiques", series: [{ pts: curve(function (t) { return C0 * Math.exp(-k * t); }, 0, 72, 120), color: "#6C8CFF", dash: "4 3" }, { pts: curve(Cs, 0, 72, 360) }] })); }
    c.ctrls.appendChild(h("div", { class: "params" }, range("Dose", 50, 1000, 10, dose, " mg", 0, function (v) { dose = v; upd(); }), range("Volume de distribution", 10, 200, 1, V, " L", 0, function (v) { V = v; upd(); }), range("Demi-vie", 1, 24, 0.5, t12, " h", 1, function (v) { t12 = v; upd(); }), range("Intervalle entre doses (τ)", 2, 24, 1, tau, " h", 0, function (v) { tau = v; upd(); })));
    upd(); return c.el;
  }

  MED.pages.outils = function (app) {
    app.appendChild(h("div", { class: "lhead" }, h("h1", null, "Outils de calcul"), h("p", { class: "sub" }, "Six calculateurs interactifs pour les questions de calcul de PASS et de DFGSM : déplace les curseurs et regarde les courbes réagir.")));
    var grid = h("div", { class: "tools" }); [michaelis, decay, diag, acid, nernst, pk].forEach(function (f) { grid.appendChild(f()); });
    app.appendChild(grid);
    return { destroy: function () { } };
  };
})();
