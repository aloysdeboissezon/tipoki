// Lab "Embryologie": jours 0 à 56 — clivage, blastocyste, implantation, gastrulation, neurulation, organogenèse.
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, clamp = MED.clamp, lerp = MED.lerp, sm = MED.smooth;
  var W = 520, H = 330;

  var STAGES = [
    { a: 0, b: 1, n: "Fécondation", w: "Jour 0–1", t: "Le spermatozoïde fusionne avec l'ovocyte II dans l'ampoule de la trompe : le zygote (46 chromosomes) se forme. La réaction corticale empêche la polyspermie.", d: "Zygote diploïde" },
    { a: 1, b: 4, n: "Clivage et morula", w: "Jour 1–4", t: "Divisions mitotiques rapides sans croissance : 2, 4, 8, 16 blastomères. Vers J3–J4, la morula (16 cellules) atteint l'utérus ; la compaction rend les cellules internes distinctes des externes.", d: "Blastomères" },
    { a: 4, b: 6, n: "Blastocyste", w: "Jour 4–6", t: "Une cavité (blastocèle) apparaît. Le trophoblaste (cellules externes) formera le placenta ; le bouton embryonnaire (embryoblaste) formera l'embryon. La zone pellucide se rompt (éclosion).", d: "Trophoblaste, embryoblaste" },
    { a: 6, b: 14, n: "Implantation et disque bilaminaire", w: "Jour 6–14", t: "Le trophoblaste se différencie en cytotrophoblaste et syncytiotrophoblaste, qui sécrète l'hCG (maintien du corps jaune, base du test de grossesse). L'embryoblaste devient le disque bilaminaire : épiblaste et hypoblaste.", d: "Épiblaste, hypoblaste, cavité amniotique" },
    { a: 14, b: 18, n: "Gastrulation", w: "Jour 15–18 (semaine 3)", t: "La ligne primitive apparaît sur l'épiblaste. Les cellules migrent et s'invaginent : elles forment l'endoblaste (endoderme), le mésoblaste (mésoderme) et l'ectoderme. Le disque devient trilaminaire ; la notochorde s'induit.", d: "Endoderme, mésoderme, ectoderme" },
    { a: 18, b: 28, n: "Neurulation", w: "Jour 18–28 (semaines 3–4)", t: "La notochorde induit la plaque neurale, puis la gouttière neurale, qui se ferme en tube neural (fermeture des neuropores crânial ≈ J25 et caudal ≈ J27). Le mésoderme paraxial se segmente en somites. L'acide folique réduit le risque d'anomalie de fermeture (spina bifida).", d: "Tube neural, crêtes neurales, somites" },
    { a: 28, b: 42, n: "Organogenèse précoce", w: "Semaines 4–6", t: "L'embryon se plie en C. Le tube cardiaque bat dès ≈ J22–23. Les bourgeons des membres supérieurs (J26–28) puis inférieurs apparaissent ; les placodes optique et otique se forment ; les arcs pharyngés se développent.", d: "Cœur, bourgeons de membres, arcs pharyngés" },
    { a: 42, b: 57, n: "Fin de la période embryonnaire", w: "Semaines 6–8", t: "Les doigts se séparent (apoptose des espaces interdigitaux), le visage se forme, la hernie ombilicale physiologique apparaît. À la fin de la semaine 8 (≈ 10 SA), l'embryon devient fœtus : les organes sont ébauchés ; la période de sensibilité aux tératogènes est maximale (semaines 3 à 8).", d: "Organes ébauchés" }
  ];
  var QUESTIONS = [
    { q: "À quel stade l'embryon devient-il trilaminaire ?", o: ["À la fécondation", "Au stade blastocyste", "Pendant la gastrulation (semaine 3)", "Au moment de l'implantation"], a: 2, e: "La gastrulation (semaine 3) transforme le disque bilaminaire en disque trilaminaire grâce à la ligne primitive : ectoderme, mésoderme, endoderme." },
    { q: "Quelle hormone, sécrétée par le syncytiotrophoblaste, permet le test de grossesse ?", o: ["La progestérone", "L'hCG", "La FSH", "L'œstradiol"], a: 1, e: "L'hCG, produite par le syncytiotrophoblaste, maintient le corps jaune et est détectable dans le sang ou l'urine dès ≈ J8–J10 après la fécondation." },
    { q: "Quelle structure induit la formation de la plaque neurale ?", o: ["La notochorde", "Le tube cardiaque", "Les somites", "Le trophoblaste"], a: 0, e: "La notochorde (mésoderme axial) induit l'ectoderme sus-jacent à former la plaque neurale. Chez l'adulte, elle persiste sous forme de nucleus pulposus des disques intervertébraux." },
    { q: "Une anomalie de fermeture du neuropore caudal peut donner :", o: ["Une anencéphalie", "Un spina bifida", "Une cardiopathie", "Une fente labiale"], a: 1, e: "Le neuropore caudal se ferme vers J27 ; son défaut est à l'origine du spina bifida. L'anencéphalie correspond à un défaut du neuropore crânial (≈ J25)." },
    { q: "Pendant quelle période l'embryon est-il le plus sensible aux tératogènes ?", o: ["Semaines 1–2", "Semaines 3 à 8", "Semaines 20–24", "Dernier trimestre"], a: 1, e: "La période embryonnaire (organogenèse) est la plus à risque de malformations majeures. Pendant les deux premières semaines, c'est plutôt la loi du tout ou rien (mort ou développement normal)." },
    { q: "À quel moment la morula atteint-elle la cavité utérine ?", o: ["J1", "J3–J4", "J10", "J14"], a: 1, e: "Le zygote migre dans la trompe en se divisant ; la morula de ≈ 16 cellules arrive dans l'utérus vers J3–J4, et le blastocyste s'implante vers J6–J7." }
  ];

  function stageOf(d) { for (var i = 0; i < STAGES.length; i++) if (d < STAGES[i].b) return i; return STAGES.length - 1; }
  function circ(g, x, y, r, f, st, sw, op) { var c = s("circle", { cx: x, cy: y, r: r, fill: f, stroke: st || "none", "stroke-width": sw || 0, opacity: op == null ? 1 : op }); g.appendChild(c); return c; }
  function lbl(g, x, y, t, col, anchor) { g.appendChild(s("text", { x: x, y: y, fill: col || "#cfd9f5", "font-size": 11, "text-anchor": anchor || "middle" }, t)); }

  function drawCells(g, d) {
    var cx = 260, cy = 165, zp = 98;
    circ(g, cx, cy, zp, "rgba(120,160,255,.08)", "#5d7bd9", 2);
    lbl(g, cx, cy + zp + 18, "Zone pellucide");
    if (d < 1) { var r = 56; circ(g, cx, cy, r, "#f3d9b4", "#c99a5b", 2); circ(g, cx - 14, cy - 8, 14, "#8e6bd6"); circ(g, cx + 14, cy + 8, 14, "#4aa3e8"); lbl(g, cx, cy + 4, "", "#fff"); lbl(g, cx, cy - zp + 6, "Pronoyaux mâle et femelle", "#cfd9f5"); lbl(g, cx, cy + 4, "", ""); return "Zygote"; }
    var nbl = d < 2 ? 2 : d < 3 ? 4 : d < 3.6 ? 8 : 16;
    if (d < 4) {
      var R = nbl === 2 ? 38 : nbl === 4 ? 32 : nbl === 8 ? 25 : 18, i, pos = [];
      if (nbl === 2) pos = [[-R, 0], [R, 0]];
      else if (nbl === 4) pos = [[-R * 0.9, -R * 0.9], [R * 0.9, -R * 0.9], [-R * 0.9, R * 0.9], [R * 0.9, R * 0.9]];
      else if (nbl === 8) for (i = 0; i < 8; i++) pos.push([Math.cos(i * 0.785 + 0.3) * 46, Math.sin(i * 0.785 + 0.3) * 46]);
      else { for (i = 0; i < 10; i++) pos.push([Math.cos(i * 0.628) * 56, Math.sin(i * 0.628) * 56]); for (i = 0; i < 6; i++) pos.push([Math.cos(i * 1.047 + 0.5) * 26, Math.sin(i * 1.047 + 0.5) * 26]); }
      pos.forEach(function (p, k) { circ(g, cx + p[0], cy + p[1], R, "#f3d9b4", "#c99a5b", 1.6); circ(g, cx + p[0], cy + p[1], R * 0.28, "#8e6bd6"); });
      lbl(g, cx, cy - zp - 6, nbl + " blastomères" + (nbl === 16 ? " : morula" : ""), "#ffd978"); return nbl + " cellules";
    }
    // blastocyste
    var k2 = sm(clamp((d - 4) / 2, 0, 1)), Rb = 62 + k2 * 8, i2;
    for (i2 = 0; i2 < 22; i2++) { var an = i2 / 22 * Math.PI * 2; circ(g, cx + Math.cos(an) * Rb, cy + Math.sin(an) * Rb, 8.5, "#e7b4c4", "#b86d8a", 1.4); circ(g, cx + Math.cos(an) * Rb, cy + Math.sin(an) * Rb, 2.6, "#8e6bd6"); }
    circ(g, cx, cy, Rb - 9, "rgba(90,150,230,.18)");
    var emb = s("g"); g.appendChild(emb);
    for (i2 = 0; i2 < 7; i2++) circ(emb, cx - 34 + Math.cos(i2 * 0.9) * 16 + i2 * 3, cy - 18 + Math.sin(i2 * 1.4) * 10 + i2 * 3, 9, "#f6d0a0", "#d49a56", 1.4);
    lbl(g, cx + 5, cy + 34, "Blastocèle", "#9ec2ff"); lbl(g, cx - 42, cy - 56, "Embryoblaste", "#ffd978", "end"); lbl(g, cx + Rb + 14, cy - 30, "Trophoblaste", "#ff9fb8", "start");
    return "Blastocyste";
  }
  function drawBilam(g, d) {
    // coupe sagittale schématique de l'implantation (J6–14)
    var k = sm(clamp((d - 6) / 8, 0, 1));
    g.appendChild(s("rect", { x: 0, y: 238, width: W, height: 92, fill: "#6e2c3f" })); lbl(g, 60, 262, "Endomètre", "#ffc4d1");
    var depth = 238 + k * 26, cx = 260, cy = depth - 18 + 20 * (1 - k);
    g.appendChild(s("ellipse", { cx: cx, cy: cy + 10, rx: 70 + k * 22, ry: 48 + k * 14, fill: "rgba(231,180,196,.35)", stroke: "#b86d8a", "stroke-width": 3 }));
    g.appendChild(s("ellipse", { cx: cx, cy: cy + 10, rx: 52 + k * 28, ry: 30 + k * 12, fill: "none", stroke: "#e7b4c4", "stroke-width": 1, "stroke-dasharray": "3 3" }));
    // disque bilaminaire : épiblaste (haut) / hypoblaste (bas)
    g.appendChild(s("rect", { x: cx - 36, y: cy - 6, width: 72, height: 10, rx: 5, fill: "#f6c27a" })); lbl(g, cx + 48, cy - 1, "Épiblaste", "#ffd978", "start");
    g.appendChild(s("rect", { x: cx - 36, y: cy + 6, width: 72, height: 9, rx: 4, fill: "#6fb4e6" })); lbl(g, cx + 48, cy + 14, "Hypoblaste", "#9ec2ff", "start");
    var cav = s("ellipse", { cx: cx, cy: cy - 22, rx: 26, ry: 16, fill: "rgba(120,160,255,.25)", stroke: "#7aa2ff", "stroke-width": 1.6, opacity: k }); g.appendChild(cav); if (k > 0.3) lbl(g, cx, cy - 28, "Cavité amniotique", "#cfd9f5");
    var sy = s("ellipse", { cx: cx, cy: cy + 34, rx: 30, ry: 15, fill: "rgba(255,230,150,.2)", stroke: "#e6c76d", "stroke-width": 1.6, opacity: clamp((k - 0.5) * 2, 0, 1) }); g.appendChild(sy); if (k > 0.6) lbl(g, cx, cy + 38, "Vésicule vitelline", "#f0dc9a");
    var sc = k * 0.9 + 0.1; for (var i = 0; i < 10; i++) { var an = i * 0.7; circ(g, cx + Math.cos(an) * (80 + k * 24), cy + 10 + Math.sin(an) * (52 + k * 16), 4 + sc * 2, "#ff9fb8", null, 0, 0.7); }
    lbl(g, 260, 40, k < 0.35 ? "J6–J8 : le trophoblaste s'enfonce dans l'endomètre" : k < 0.8 ? "J9–J12 : syncytiotrophoblaste et lacunes" : "J13–J14 : disque bilaminaire, cavité amniotique et vésicule vitelline", "#ffd978");
    return "Disque bilaminaire";
  }
  function drawSection(g, d) {
    // coupe transversale : gastrulation puis neurulation
    var gk = sm(clamp((d - 14) / 4, 0, 1)), nk = sm(clamp((d - 18) / 10, 0, 1));
    var cx = 260, base = 200, wing = 170;
    function layer(yoff, col, thick) { var pts = [], i, N = 40; for (i = 0; i <= N; i++) { var x = -wing + 2 * wing * i / N; var u = x / wing; var dip = 0; var curl = nk * 40 * Math.pow(Math.abs(u), 1.6) * 1.0; pts.push([cx + x * (1 - nk * 0.35 * (1 - Math.abs(u))), base + yoff + curl - (Math.abs(u) < 0.22 * (1 - nk * 0.2) ? nk * 38 * (1 - Math.abs(u) / 0.22) * 0 : 0)]); } return pts; }
    var ecto = [], endo = [], meso = [], i, N = 48;
    for (i = 0; i <= N; i++) {
      var u = -1 + 2 * i / N, x = cx + u * 170 * (1 - nk * 0.3), au = Math.abs(u);
      var groove = nk * (au < 0.3 ? 46 * Math.pow(Math.cos(au / 0.3 * Math.PI / 2), 2) : 0);
      var fold = nk * 28 * Math.pow(au, 2.2);
      ecto.push([x, base - 22 + groove * (1 - clamp((nk - 0.7) / 0.3, 0, 1) * 0) - nk * 0 + fold - 0]);
      endo.push([x, base + 22 + fold * 0.9]);
    }
    function poly(pts, col, w) { var d2 = "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L"); var p = s("path", { d: d2, fill: "none", stroke: col, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.appendChild(p); }
    // mésoderme : entre les deux feuillets, apparaît à la gastrulation
    if (gk > 0) { var mpts = []; for (i = 0; i <= N; i++) { var uu = -1 + 2 * i / N, xx = cx + uu * 170 * (1 - nk * 0.3), yy = (ecto[i][1] + endo[i][1]) / 2; mpts.push([xx, yy]); } poly(mpts, "rgba(226,106,106," + (0.75 * gk) + ")", 8 * gk + 2); }
    poly(endo, "#f2c04c", 8); poly(ecto, "#6fb4e6", 8);
    // tube neural quand fermé
    if (nk > 0.9) { var t = sm((nk - 0.9) / 0.1); g.appendChild(s("circle", { cx: cx, cy: base - 8 - 4 * (1 - t), r: 15, fill: "rgba(160,120,230,.65)", stroke: "#a98bf0", "stroke-width": 3 })); g.appendChild(s("circle", { cx: cx, cy: base - 8 - 4 * (1 - t), r: 4, fill: "#0b1220" })); lbl(g, cx, base - 44, "Tube neural", "#c9b6ff"); }
    // notochorde
    if (gk > 0.5) { circ(g, cx, base + 2, 7 * gk, "#ff9f6e", "#ffd2b0", 1.4, 1); lbl(g, cx, base + 66, "Notochorde (au centre)", "#ffb990"); }
    // somites
    if (nk > 0.4) { var so = sm(clamp((nk - 0.4) / 0.4, 0, 1)); [-1, 1].forEach(function (sd) { circ(g, cx + sd * (52 + nk * 4), base + 2, 13 * so, "#e26a6a", "#ffb0b0", 1.4); }); lbl(g, cx + 110, base + 28, "Somite", "#ff9f9f", "start"); }
    // légende + flèches d'ingression
    if (gk > 0 && gk < 1) { for (i = 0; i < 3; i++) { var yy2 = base - 22 + 12 * i * gk; g.appendChild(s("path", { d: "M" + (cx - 30 + i * 30) + " " + (base - 40) + "L" + (cx - 30 + i * 30) + " " + (base - 4), stroke: "#ffd978", "stroke-width": 2, "marker-end": "none", opacity: 1 - gk, "stroke-dasharray": "3 3" })); } lbl(g, cx, base - 56, "Ingression des cellules de l'épiblaste (ligne primitive)", "#ffd978"); }
    lbl(g, 14, base - 30, "Ectoderme", "#9ec2ff", "start"); lbl(g, 14, base + 50, "Endoderme", "#f2d27a", "start"); if (gk > 0.3) lbl(g, 14, base + 10, "Mésoderme", "#ff9f9f", "start");
    return nk > 0.95 ? "Tube neural fermé" : nk > 0 ? "Neurulation" : gk > 0 ? "Gastrulation" : "Disque";
  }
  function drawBody(g, d) {
    var k = sm(clamp((d - 28) / 28, 0, 1)), cx = 250, cy = 190, sc = 0.5 + k * 0.5;
    var body = s("g", { transform: "translate(" + cx + "," + cy + ") scale(" + sc + ")" }); g.appendChild(body);
    // courbure en C : corps sous forme de chemin épais
    body.appendChild(s("path", { d: "M-20 -90 C-80 -70 -85 20 -40 80 C-15 105 30 100 55 70", fill: "none", stroke: "#e9a28a", "stroke-width": 62, "stroke-linecap": "round", opacity: 0.95 }));
    body.appendChild(s("path", { d: "M-20 -90 C-80 -70 -85 20 -40 80 C-15 105 30 100 55 70", fill: "none", stroke: "#f2bfa6", "stroke-width": 38, "stroke-linecap": "round", opacity: 0.8 }));
    body.appendChild(s("circle", { cx: -10, cy: -85, r: 40 + k * 8, fill: "#e9a28a" }));
    body.appendChild(s("circle", { cx: 8 + k * 4, cy: -88, r: 6 + k * 3, fill: "#0b1220" }));
    var hb = sm(clamp((d - 22) / 6, 0, 1)); body.appendChild(s("circle", { cx: -48, cy: -4, r: 20 * Math.min(1, hb + 0.01), fill: "#d4414f", opacity: 0.95 }));
    var limb = sm(clamp((d - 27) / 6, 0, 1)), fing = sm(clamp((d - 44) / 12, 0, 1));
    body.appendChild(s("ellipse", { cx: -70, cy: -30, rx: 8 + limb * 22, ry: 6 + limb * 12, fill: "#e9a28a", stroke: "#f2bfa6", "stroke-width": 1.5 }));
    body.appendChild(s("ellipse", { cx: 20, cy: 90, rx: 8 + limb * 18, ry: 6 + limb * 10, fill: "#e9a28a", stroke: "#f2bfa6", "stroke-width": 1.5, opacity: limb }));
    if (fing > 0) for (var i = 0; i < 5; i++) body.appendChild(s("line", { x1: -92 - 2, y1: -38 + i * 7, x2: -92 - 2 - 10 * fing, y2: -38 + i * 7, stroke: "#f2bfa6", "stroke-width": 3, "stroke-linecap": "round" }));
    if (d > 28) body.appendChild(s("path", { d: "M60 72 q22 4 26 -14", fill: "none", stroke: "#e9a28a", "stroke-width": 8 * (1 - k * 0.7) + 3, "stroke-linecap": "round" }));
    lbl(g, 90, 288, "", ""); lbl(g, 40, 40, "Cœur (tube cardiaque, bat dès ≈ J22)", "#ff9fa6", "start"); lbl(g, 40, 58, d > 27 ? "Bourgeons de membres" : "", "#f2c4ad", "start"); lbl(g, 40, 76, d > 44 ? "Doigts individualisés" : "", "#f2c4ad", "start");
    return "";
  }
  function crl(d) { if (d < 28) return d < 18 ? "< 1 mm (disque embryonnaire)" : "≈ " + (1 + (d - 18) * 0.3).toFixed(1) + " mm"; return "≈ " + (4 + (d - 28) * 0.93).toFixed(0) + " mm"; }

  MED.registerLab({
    id: "embryo",
    sub: "Fais défiler les 8 premières semaines : clivage, blastocyste, implantation, gastrulation, neurulation, organogenèse. Chaque étape est reliée aux malformations et aux hormones à connaître.",
    mount: function (root, ctx) {
      var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Schéma du développement embryonnaire" });
      svg.appendChild(s("rect", { width: W, height: H, fill: "#0b1220" }));
      var g = s("g"); svg.appendChild(g);
      var day = 0, playing = false, last = 0;
      var stage = h("div", { class: "stage" }, svg);
      var title = h("p", { class: "phase" }), txt = h("p"), derive = h("p", { style: { color: "var(--accent)", fontWeight: 600 } }), meta = h("p", { style: { fontFamily: "var(--mono, monospace)", fontSize: "13px" } });
      var live = h("div", { class: "panel live" }, h("h3", null, "Étape"), title, txt, meta, derive);
      var sl = MED.range({ label: "Jour après fécondation", min: 0, max: 56, step: 0.1, value: 0, unit: " j", digits: 0, onInput: function (v) { day = v; render(); } });
      var steps = h("div", { class: "steps", role: "group", "aria-label": "Aller à une étape" });
      var btns = STAGES.map(function (st, i) { var b = h("button", { type: "button", class: "step", "aria-pressed": "false" }, st.n); b.onclick = function () { day = st.a + 0.01; sl.set(day); render(); }; steps.appendChild(b); return b; });
      var playB = h("button", { type: "button", class: "btn" }, "▶ Lecture"); var raf = 0;
      function tick(ts) { if (!playing) return; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; day = Math.min(56, day + dt * 3.2); sl.set(day); render(); if (day >= 56) { playing = false; playB.textContent = "↻ Rejouer"; return; } raf = requestAnimationFrame(tick); }
      playB.onclick = function () { if (playing) { playing = false; playB.textContent = "▶ Lecture"; return; } if (day >= 56) day = 0; playing = true; playB.textContent = "❚❚ Pause"; last = performance.now(); raf = requestAnimationFrame(tick); };
      function render() {
        var i = stageOf(day), st = STAGES[i]; while (g.firstChild) g.removeChild(g.firstChild);
        if (day < 6) drawCells(g, day); else if (day < 14) drawBilam(g, day); else if (day < 28) drawSection(g, day); else drawBody(g, day);
        title.textContent = st.n + " — " + st.w; txt.textContent = st.t; derive.textContent = "À retenir : " + st.d;
        meta.textContent = "J" + Math.round(day) + " · semaine " + (Math.floor(day / 7) + 1) + " · ≈ " + (Math.round(day) + 14) + " jours d'aménorrhée (SA ≈ " + ((day + 14) / 7).toFixed(1) + ") · taille : " + (day < 28 ? (day < 18 ? "microscopique" : crl(day)) : crl(day));
        btns.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      }
      var qi = 0, qHost = h("div");
      function nextQ() { MED.clear(qHost); var box = MED.predict(QUESTIONS[qi % QUESTIONS.length], function () { if (ctx && ctx.done) ctx.done(); }); var nb = h("button", { type: "button", class: "btn", style: { marginTop: "8px" } }, "Question suivante →"); nb.onclick = function () { qi++; nextQ(); }; box.appendChild(nb); qHost.appendChild(box); }
      nextQ();
      var recall = h("div", { class: "panel recall" }, h("h3", null, "À retenir"), h("ul", null,
        h("li", null, "J0 fécondation · J3–4 morula · J5–6 blastocyste · J6–7 implantation · J14 disque bilaminaire · J15–18 gastrulation · J18–28 neurulation."),
        h("li", null, "hCG : syncytiotrophoblaste. Ectoderme → peau et système nerveux ; mésoderme → muscles, os, cœur, reins ; endoderme → tube digestif et poumons."),
        h("li", null, "Neuropore crânial ≈ J25 (anencéphalie), caudal ≈ J27 (spina bifida) : acide folique en prévention."),
        h("li", null, "Semaines 3 à 8 : période de sensibilité maximale aux tératogènes (alcool, thalidomide, rétinoïdes, rubéole).")));
      root.appendChild(h("div", null, stage, h("div", { style: { marginTop: "10px" } }, sl, h("div", { style: { marginTop: "8px" } }, playB))));
      root.appendChild(h("div", { class: "side" }, live, steps, qHost, recall));
      render();
      return { destroy: function () { playing = false; cancelAnimationFrame(raf); } };
    }
  });
})();
