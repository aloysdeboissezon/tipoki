// Lab "Réponse immunitaire": réponse primaire/secondaire (IgM, IgG), mémoire, rappel vaccinal, infection.
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, clamp = MED.clamp;
  var DAYS = 90, DT = 0.25;

  function bump(t, t0, lag, rise, decay, amp) {
    var x = t - t0 - lag; if (x <= 0) return 0;
    var k = (1 - Math.exp(-x / rise)) * Math.exp(-x / decay), peakX = rise * Math.log(1 + decay / rise), kp = (1 - Math.exp(-peakX / rise)) * Math.exp(-peakX / decay);
    return amp * k / kp;
  }
  // P : { boost: jour du rappel (0 = aucun), inf: jour d'infection (0 = aucune), adj: adjuvant (1 ou 2) }
  function simulate(P) {
    var n = Math.round(DAYS / DT) + 1, igm = new Float32Array(n), igg = new Float32Array(n), mem = new Float32Array(n), pat = new Float32Array(n);
    var ev = [{ t: 0 }]; if (P.boost) ev.push({ t: P.boost }); if (P.inf) ev.push({ t: P.inf, inf: true });
    ev.sort(function (a, b) { return a.t - b.t; });
    ev.forEach(function (e, k) {
      var prev = k ? ev[k - 1].t : null, gap = prev == null ? 0 : e.t - prev;
      e.first = k === 0; e.gain = e.first ? 1 : (gap >= 14 ? 12 : gap >= 7 ? 4 : 1.5);
    });
    var i, t, k, e;
    for (i = 0; i < n; i++) {
      t = i * DT; var m = 0, g = 0, mm = 0;
      for (k = 0; k < ev.length; k++) {
        e = ev[k];
        if (e.first) { m += bump(t, e.t, 4, 3, 12, 60 * P.adj); g += bump(t, e.t, 7, 5, 45, 90 * P.adj); }
        else { m += bump(t, e.t, 3, 3, 10, 20 * P.adj); g += bump(t, e.t, 2, 1.8, 70, 90 * P.adj * e.gain * (e.inf ? 0.9 : 1)); }
        mm += (1 - Math.exp(-Math.max(0, t - e.t) / 14)) * 100 * (e.first ? 1 : 1.8) / (ev.length > 1 ? 1.4 : 1);
      }
      igm[i] = m + 1; igg[i] = g + 1; mem[i] = Math.min(mm, 300);
    }
    // pathogène (si infection)
    if (P.inf) {
      var p = 0;
      for (i = 0; i < n; i++) {
        t = i * DT;
        if (t >= P.inf) { if (p === 0) p = 1; var ab = igm[i] + igg[i]; p += DT * (1.1 * p * (1 - p / 5000) - 0.012 * ab * p); if (p < 0.05) p = 0.05; if (p > 5000) p = 5000; pat[i] = p; }
      }
    }
    return { igm: igm, igg: igg, mem: mem, pat: pat, ev: ev, n: n };
  }

  var QUESTIONS = [
    { q: "Lors d'un premier contact avec un antigène, quelle immunoglobuline apparaît en premier ?", o: ["IgG", "IgM", "IgE", "IgA"], a: 1, e: "Les IgM sont produites en premier (pentamères, très efficaces pour activer le complément). Après commutation de classe, les plasmocytes produisent surtout des IgG." },
    { q: "Qu'est-ce qui distingue la réponse secondaire de la réponse primaire ?", o: ["Plus lente et plus faible", "Plus rapide, plus forte, IgG dominantes", "Uniquement des IgM", "Sans lymphocytes B"], a: 1, e: "Grâce aux lymphocytes B et T mémoire, la réponse secondaire démarre en quelques jours, atteint un titre bien plus élevé et repose surtout sur des IgG de haute affinité (maturation d'affinité)." },
    { q: "Pourquoi espace-t-on les doses d'un vaccin de plusieurs semaines ?", o: ["Pour éviter que le patient ne s'habitue", "Pour laisser s'installer la mémoire immunitaire, et que le rappel soit une vraie réponse secondaire", "Pour détruire les anticorps du premier vaccin", "Parce que les anticorps sont toxiques"], a: 1, e: "Si le rappel est trop précoce, il rencontre des anticorps circulants qui neutralisent l'antigène et la mémoire n'est pas mature. Un intervalle de quelques semaines donne un rappel bien plus efficace (essaie le curseur)." },
    { q: "Quelle cellule présente l'antigène aux lymphocytes T CD4⁺ naïfs ?", o: ["Le polynucléaire neutrophile", "La cellule dendritique, via le CMH de classe II", "Le plasmocyte", "L'hématie"], a: 1, e: "Les cellules dendritiques captent l'antigène, migrent vers le ganglion et le présentent sur le CMH II aux LT CD4⁺. Cette coopération T-B est nécessaire à la commutation de classe et à la mémoire pour les antigènes protéiques." },
    { q: "Un patient a des IgM spécifiques d'un virus mais pas d'IgG. Que suggère ce profil ?", o: ["Une infection ancienne guérie", "Une infection récente (réponse primaire)", "Une vaccination ancienne", "Une allergie"], a: 1, e: "Les IgM apparaissent en premier et disparaissent en quelques semaines : leur présence isolée évoque un contact récent. Les IgG seules évoquent plutôt une immunité ancienne (infection guérie ou vaccin)." }
  ];

  function build() {
    var W = 520, H = 230, L = 46, R = 12, T = 12, B = 26, svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Titre d'anticorps (IgM, IgG) et charge du pathogène en fonction du temps, échelle logarithmique" });
    function x(d) { return L + (W - L - R) * d / DAYS; }
    function y(v) { return T + (4 - Math.log10(Math.max(v, 1))) / 4 * (H - T - B); }
    svg.appendChild(s("rect", { width: W, height: H, fill: "#0b1220" }));
    [1, 10, 100, 1000, 10000].forEach(function (v) { svg.appendChild(s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: "#1c2a44" })); svg.appendChild(s("text", { x: L - 6, y: y(v) + 4, fill: "#6f82a8", "font-size": 10, "text-anchor": "end" }, v >= 1000 ? v / 1000 + "k" : String(v))); });
    for (var d = 0; d <= 90; d += 15) svg.appendChild(s("text", { x: x(d), y: H - 8, fill: "#6f82a8", "font-size": 10, "text-anchor": "middle" }, "J" + d));
    svg.appendChild(s("text", { x: 4, y: 10, fill: "#6f82a8", "font-size": 10 }, "titre"));
    var prot = s("line", { x1: L, x2: W - R, y1: y(30), y2: y(30), stroke: "#38f5a2", "stroke-dasharray": "4 4", opacity: 0.7 });
    svg.appendChild(prot); svg.appendChild(s("text", { x: W - R - 2, y: y(30) - 4, fill: "#38f5a2", "font-size": 10, "text-anchor": "end" }, "seuil de protection (didactique)"));
    var evG = s("g"); svg.appendChild(evG);
    var pM = s("path", { fill: "none", stroke: "#ffa04d", "stroke-width": 2.2 }), pG = s("path", { fill: "none", stroke: "#59d0ff", "stroke-width": 2.6 }), pP = s("path", { fill: "none", stroke: "#ff5a6e", "stroke-width": 2, "stroke-dasharray": "5 3" });
    svg.appendChild(pM); svg.appendChild(pG); svg.appendChild(pP);
    svg.appendChild(s("text", { x: L + 6, y: T + 12, fill: "#ffa04d", "font-size": 11 }, "● IgM")); svg.appendChild(s("text", { x: L + 52, y: T + 12, fill: "#59d0ff", "font-size": 11 }, "● IgG")); svg.appendChild(s("text", { x: L + 98, y: T + 12, fill: "#ff5a6e", "font-size": 11 }, "● pathogène"));
    var cur = s("line", { y1: T, y2: H - B, stroke: "#fff", "stroke-width": 1.2, opacity: 0.7 }); svg.appendChild(cur);
    return { svg: svg, x: x, y: y, pM: pM, pG: pG, pP: pP, cur: cur, evG: evG, W: W, H: H };
  }
  function buildCells() {
    var W = 520, H = 150, svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Anticorps se fixant sur des pathogènes" });
    svg.appendChild(s("rect", { width: W, height: H, fill: "#101a33" }));
    var path = [], ab = [], i;
    for (i = 0; i < 26; i++) { var c = s("circle", { r: 9, fill: "#cf3b4f", stroke: "#ff9aa6", "stroke-width": 1.5 }); svg.appendChild(c); path.push({ el: c, x: 30 + Math.random() * 190, y: 20 + Math.random() * 110, vx: (Math.random() - 0.5) * 12, vy: (Math.random() - 0.5) * 12 }); }
    for (i = 0; i < 70; i++) { var g = s("path", { d: "M0 0V-6M0 -6L-4 -11M0 -6L4 -11", stroke: "#59d0ff", "stroke-width": 1.8, fill: "none", "stroke-linecap": "round" }); svg.appendChild(g); ab.push({ el: g, x: 240 + Math.random() * 270, y: 10 + Math.random() * 130, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, tgt: -1 }); }
    svg.appendChild(s("text", { x: 10, y: 14, fill: "#ffb3bb", "font-size": 10 }, "pathogènes")); svg.appendChild(s("text", { x: W - 10, y: 14, fill: "#8fdcff", "font-size": 10, "text-anchor": "end" }, "anticorps"));
    return { svg: svg, path: path, ab: ab };
  }

  MED.registerLab({
    id: "immun",
    sub: "Vaccine, fais un rappel, puis expose-toi au pathogène : compare réponse primaire, réponse secondaire et protection.",
    mount: function (root, ctx) {
      var P = { boost: 28, inf: 0, adj: 1 }, S = simulate(P), ch = build(), cells = buildCells(), day = 0;
      var stage = h("div", { class: "stage" }, ch.svg, cells.svg);
      var kv = {}, dl = h("dl", { class: "kv" });
      [["Jour", "d"], ["IgM", "igm"], ["IgG", "igg"], ["Lymphocytes mémoire", "mem"], ["Pathogène", "pat"]].forEach(function (r) { var dd = h("dd"); kv[r[1]] = dd; dl.appendChild(h("dt", null, r[0])); dl.appendChild(dd); });
      var phase = h("p", { class: "phase" }), ptxt = h("p");
      var live = h("div", { class: "panel live" }, h("h3", null, "En ce moment"), phase, ptxt, dl);
      var clock = new MED.Clock(function (tt) { day = (tt * 10) % DAYS; draw(); }, { speed: 1 });
      function redraw() {
        function pth(arr) { var d = ""; for (var i = 0; i < S.n; i += 2) d += (i ? "L" : "M") + ch.x(i * DT).toFixed(1) + " " + ch.y(arr[i]).toFixed(1); return d; }
        ch.pM.setAttribute("d", pth(S.igm)); ch.pG.setAttribute("d", pth(S.igg)); ch.pP.setAttribute("d", P.inf ? pth(S.pat) : "");
        MED.clear(ch.evG);
        S.ev.forEach(function (e) { ch.evG.appendChild(s("line", { x1: ch.x(e.t), x2: ch.x(e.t), y1: 12, y2: ch.H - 26, stroke: e.inf ? "#ff5a6e" : "#ffd36a", "stroke-dasharray": "2 4" })); ch.evG.appendChild(s("text", { x: ch.x(e.t) + 3, y: ch.H - 32, fill: e.inf ? "#ff8a99" : "#ffd36a", "font-size": 10 }, e.inf ? "infection" : e.first ? "vaccin" : "rappel")); });
        draw();
      }
      function draw() {
        var i = Math.min(S.n - 1, Math.round(day / DT)), igm = S.igm[i], igg = S.igg[i], pat = P.inf && day >= P.inf ? S.pat[i] : 0;
        ch.cur.setAttribute("x1", ch.x(day)); ch.cur.setAttribute("x2", ch.x(day));
        kv.d.textContent = "J" + MED.fmt(day, 0); kv.igm.textContent = MED.fmt(igm - 1, 0); kv.igg.textContent = MED.fmt(igg - 1, 0); kv.mem.textContent = MED.fmt(S.mem[i], 0) + " (unités arbitraires)"; kv.pat.textContent = !P.inf ? "aucun" : day < P.inf ? "pas encore exposé" : MED.fmt(pat, 0) + " (unités arbitraires)";
        var tot = igm + igg, firstEv = S.ev[0].t, ph;
        if (P.inf && day >= P.inf && pat > 200) ph = ["Infection non contrôlée", "Le pathogène se multiplie plus vite que les anticorps ne le neutralisent. Cherche à vacciner plus tôt ou à faire le rappel."];
        else if (P.inf && day >= P.inf) ph = ["Protégé", "Les anticorps déjà présents (ou produits très vite par la mémoire) maîtrisent l'infection."];
        else if (day < 4) ph = ["Phase de latence", "L'antigène est capté par les cellules dendritiques, qui migrent vers le ganglion. Aucun anticorps n'est encore détectable."];
        else if (P.boost && day >= P.boost && day < P.boost + 10) ph = ["Réponse secondaire", "Les lymphocytes mémoire reconnaissent l'antigène : latence de 2 à 3 jours, montée rapide, surtout des IgG, titres bien plus élevés."];
        else if (day < 25) ph = ["Réponse primaire", "Les IgM apparaissent d'abord, puis les IgG après commutation de classe. Le titre reste modeste et décline en quelques semaines."];
        else ph = ["Mémoire", "Les anticorps décroissent mais les lymphocytes B et T mémoire persistent et répondront plus vite à la prochaine rencontre."];
        phase.textContent = ph[0]; ptxt.textContent = ph[1] + (tot >= 30 && !(P.inf && day >= P.inf) ? " Titre au-dessus du seuil de protection." : "");
        // cellules
        var nA = Math.round(clamp(Math.log10(tot) / 3.2, 0, 1) * 70), nP = pat ? Math.round(clamp(Math.log10(pat) / 3.4, 0.05, 1) * 26) : (P.inf && day < P.inf ? 0 : 0);
        cells.path.forEach(function (p, k) { var on = k < nP; p.el.setAttribute("opacity", on ? 1 : 0); if (on) { p.x += p.vx * 0.016; p.y += p.vy * 0.016; if (p.x < 12 || p.x > 230) p.vx = -p.vx; if (p.y < 12 || p.y > 138) p.vy = -p.vy; p.el.setAttribute("cx", p.x); p.el.setAttribute("cy", p.y); } });
        cells.ab.forEach(function (a, k) {
          var on = k < nA; if (!on) { a.el.setAttribute("opacity", 0); return; }
          a.el.setAttribute("opacity", 1);
          var tgt = nP ? cells.path[k % Math.max(1, nP)] : null;
          if (tgt && nP) { var dx = tgt.x + Math.cos(k) * 11 - a.x, dy = tgt.y + Math.sin(k) * 11 - a.y, d = Math.hypot(dx, dy) || 1; a.x += dx / d * Math.min(d, 55 * 0.016); a.y += dy / d * Math.min(d, 55 * 0.016); }
          else { a.x += a.vx * 0.016; a.y += a.vy * 0.016; if (a.x < 240 || a.x > 510) a.vx = -a.vx; if (a.y < 10 || a.y > 140) a.vy = -a.vy; }
          a.el.setAttribute("transform", "translate(" + a.x.toFixed(1) + "," + a.y.toFixed(1) + ") rotate(" + ((k * 53 + day * 20) % 360) + ")");
        });
      }
      var rBoost = MED.range({ label: "Rappel au jour (0 = pas de rappel)", min: 0, max: 60, step: 1, value: 28, unit: "J", onInput: function (v) { P.boost = v; S = simulate(P); redraw(); } });
      var rInf = MED.range({ label: "Exposition au pathogène au jour (0 = jamais)", min: 0, max: 80, step: 1, value: 0, unit: "J", onInput: function (v) { P.inf = v; S = simulate(P); redraw(); } });
      var rAdj = MED.range({ label: "Adjuvant (puissance du vaccin)", min: 50, max: 200, step: 10, value: 100, unit: "%", onInput: function (v) { P.adj = v / 100; S = simulate(P); redraw(); } });
      var controls = MED.controls({ clock: clock, stepSize: 0.3, speeds: [0.25, 0.5, 1, 2], onRestart: function () { day = 0; draw(); } });
      var left = h("div", null, stage, controls, h("div", { class: "params" }, rBoost, rInf, rAdj));
      var qi = 0, qHost = h("div");
      function nextQ() { MED.clear(qHost); var box = MED.predict(QUESTIONS[qi % QUESTIONS.length], function () { if (ctx && ctx.done) ctx.done(); }); var nb = h("button", { type: "button", class: "btn", style: { marginTop: "8px" } }, "Question suivante →"); nb.onclick = function () { qi++; nextQ(); }; box.appendChild(nb); qHost.appendChild(box); }
      nextQ();
      var recall = h("div", { class: "panel recall" }, h("h3", null, "À retenir"),
        h("ul", null,
          h("li", null, "Réponse primaire : latence de quelques jours, IgM puis IgG, titre modeste, déclin."),
          h("li", null, "Réponse secondaire : latence plus courte, IgG de haute affinité, titre bien plus élevé et durable (cellules mémoire)."),
          h("li", null, "Coopération T-B : cellule dendritique → LT CD4⁺ (CMH II) → lymphocyte B → centre germinatif → commutation de classe et maturation d'affinité."),
          h("li", null, "IgM isolées = infection récente ; IgG seules = immunité ancienne (infection guérie ou vaccin)."),
          h("li", null, "Un rappel est plus efficace s'il est donné après installation de la mémoire (plusieurs semaines).")),
        h("div", { class: "mnemo" }, "Les courbes sont un modèle pédagogique (unités arbitraires). Les titres réels dépendent de l'antigène, de l'âge et de l'individu."));
      root.appendChild(left); root.appendChild(h("div", { class: "side" }, live, qHost, recall));
      day = 6; redraw();
      if (!MED.reduced()) clock.play();
      return { destroy: function () { clock.destroy(); } };
    }
  });
})();
