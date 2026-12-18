// Lab "Cellule": mitose animée (phase pilotable) + expression des gènes (transcription, traduction, mutations).
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, clamp = MED.clamp, lerp = MED.lerp, sm = MED.smooth;

  var PH = [
    { id: "inter", n: "Interphase (G2)", a: 0, b: 0.1, t: "L'ADN a été répliqué en phase S : chaque chromosome est formé de deux chromatides sœurs. Les chromosomes sont décondensés (chromatine) dans le noyau. Le centrosome a été dupliqué." },
    { id: "pro", n: "Prophase", a: 0.1, b: 0.27, t: "La chromatine se condense en chromosomes visibles (2 chromatides reliées au centromère). Les deux centrosomes migrent vers les pôles et le fuseau mitotique se forme." },
    { id: "prom", n: "Prométaphase", a: 0.27, b: 0.36, t: "L'enveloppe nucléaire se désagrège. Les microtubules du fuseau s'attachent aux kinétochores des chromosomes, qui sont tirés vers le centre de la cellule." },
    { id: "meta", n: "Métaphase", a: 0.36, b: 0.5, t: "Les chromosomes sont alignés sur la plaque équatoriale. Le point de contrôle du fuseau (SAC) vérifie que tous les kinétochores sont attachés avant de passer à l'anaphase." },
    { id: "ana", n: "Anaphase", a: 0.5, b: 0.65, t: "La séparase coupe les cohésines : les chromatides sœurs se séparent et sont tirées vers les pôles opposés. La cellule s'allonge." },
    { id: "telo", n: "Télophase", a: 0.65, b: 0.78, t: "Les chromosomes arrivent aux pôles et se décondensent. Une enveloppe nucléaire se reforme autour de chaque lot. Le fuseau disparaît." },
    { id: "cyto", n: "Cytodiérèse", a: 0.78, b: 1, t: "Un anneau d'actine et de myosine étrangle la cellule (sillon de division) : deux cellules filles identiques, chacune avec 46 chromosomes." }
  ];
  var MCQ = [
    { q: "À quelle phase les chromatides sœurs se séparent-elles ?", o: ["Prophase", "Métaphase", "Anaphase", "Télophase"], a: 2, e: "À l'anaphase, la séparase coupe les cohésines du centromère : chaque chromatide devient un chromosome fils tiré vers un pôle." },
    { q: "Une cellule humaine diploïde (2n = 46) entre en mitose. Combien de chromosomes, et de chromatides, observe-t-on en métaphase ?", o: ["46 chromosomes, 46 chromatides", "46 chromosomes, 92 chromatides", "92 chromosomes, 92 chromatides", "23 chromosomes, 46 chromatides"], a: 1, e: "L'ADN a été répliqué en phase S : chaque chromosome comporte 2 chromatides sœurs, soit 46 chromosomes et 92 chromatides. Le nombre de chromosomes ne double qu'à l'anaphase (92 chromosomes fils)." },
    { q: "Quel est le rôle du point de contrôle du fuseau (SAC) ?", o: ["Vérifier l'intégrité de l'ADN avant la phase S", "Empêcher l'anaphase tant que tous les chromosomes ne sont pas correctement attachés au fuseau", "Déclencher la cytodiérèse", "Dupliquer les centrosomes"], a: 1, e: "Le SAC inhibe l'APC/C tant qu'un kinétochore n'est pas attaché : la séparase reste inactive et l'anaphase ne démarre pas, ce qui évite l'aneuploïdie." },
    { q: "Quelle mutation d'un seul nucléotide a le plus souvent l'effet le plus grave sur la protéine (sans compter les cas particuliers) ?", o: ["Substitution silencieuse", "Substitution faux-sens", "Substitution non-sens (codon stop prématuré)", "Aucune, toutes sont équivalentes"], a: 2, e: "Un codon stop prématuré tronque la protéine, qui est le plus souvent non fonctionnelle. Une substitution silencieuse ne change pas l'acide aminé (code génétique dégénéré)." },
    { q: "Quel est l'effet d'une délétion d'un seul nucléotide dans une région codante ?", o: ["Un décalage du cadre de lecture", "Une substitution d'un acide aminé", "Aucun effet", "Un arrêt de la transcription"], a: 0, e: "Les codons se lisent par 3 : retirer 1 base décale tout le cadre en aval, ce qui change tous les acides aminés suivants et crée souvent un stop prématuré. Une délétion de 3 bases garde le cadre." },
    { q: "Dans quel sens la polymérase à ARN lit-elle le brin matrice, et dans quel sens est synthétisé l'ARN ?", o: ["Lecture 5'→3', synthèse 3'→5'", "Lecture 3'→5', synthèse 5'→3'", "Lecture et synthèse 5'→3'", "Lecture et synthèse 3'→5'"], a: 1, e: "Toutes les polymérases synthétisent de 5' vers 3'. Elles lisent donc la matrice de 3' vers 5'. L'ARN produit a la même séquence que le brin codant (avec U à la place de T)." }
  ];

  // ---- code génétique ----
  var BASES = "TCAG", AA = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  var NAMES = { F: "Phe", L: "Leu", S: "Ser", Y: "Tyr", C: "Cys", W: "Trp", P: "Pro", H: "His", Q: "Gln", R: "Arg", I: "Ile", M: "Met", T: "Thr", N: "Asn", K: "Lys", V: "Val", A: "Ala", D: "Asp", E: "Glu", G: "Gly", "*": "Stop" };
  function codonAA(c) { var i = BASES.indexOf(c[0]) * 16 + BASES.indexOf(c[1]) * 4 + BASES.indexOf(c[2]); return AA[i]; }
  function translate(dna) { var out = [], i; for (i = 0; i + 2 < dna.length; i += 3) { var a = codonAA(dna.substr(i, 3)); out.push(a); if (a === "*") break; } return out; }
  var GENE = "ATGGCTAAGGTTTGGCACGAGTGA";

  function buildMitosis() {
    var W = 520, H = 260, CX = 260, CY = 130, svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Cellule en division : mitose" });
    svg.appendChild(s("rect", { width: W, height: H, fill: "#0b1220" }));
    var cellA = s("ellipse", { fill: "#16264a", stroke: "#4d6bbd", "stroke-width": 3 }), cellB = s("ellipse", { fill: "#16264a", stroke: "#4d6bbd", "stroke-width": 3 });
    svg.appendChild(cellA); svg.appendChild(cellB);
    var nucA = s("ellipse", { fill: "#2a2150", stroke: "#8b7fd0", "stroke-width": 2, "stroke-dasharray": "3 3" }), nucB = s("ellipse", { fill: "#2a2150", stroke: "#8b7fd0", "stroke-width": 2, "stroke-dasharray": "3 3" });
    svg.appendChild(nucA); svg.appendChild(nucB);
    var chroma = s("g"), tangles = []; svg.appendChild(chroma); var chroma2 = null;
    for (var i = 0; i < 6; i++) { var d = "M"; for (var k = 0; k < 8; k++) d += (k ? "L" : "") + (CX - 38 + Math.random() * 76).toFixed(0) + " " + (CY - 30 + Math.random() * 60).toFixed(0); var tg = s("path", { d: d, fill: "none", stroke: "#c9a3ff", "stroke-width": 1.4, opacity: 0.7, "stroke-linejoin": "round" }); chroma.appendChild(tg); tangles.push(tg); }
    var spindle = s("g"); svg.appendChild(spindle);
    var cent = [s("circle", { r: 5, fill: "#ffd36a" }), s("circle", { r: 5, fill: "#ffd36a" })]; svg.appendChild(cent[0]); svg.appendChild(cent[1]);
    var chs = [], defs = [{ L: 30, y: -54, c: "#ff8a99" }, { L: 24, y: -18, c: "#7fe3ff" }, { L: 20, y: 18, c: "#ffe08a" }, { L: 16, y: 54, c: "#8fffc0" }];
    defs.forEach(function (d0, i) {
      var a = s("path", { fill: "none", stroke: d0.c, "stroke-width": 6, "stroke-linecap": "round" }), b = s("path", { fill: "none", stroke: d0.c, "stroke-width": 6, "stroke-linecap": "round", opacity: 0.85 });
      svg.appendChild(a); svg.appendChild(b); chs.push({ a: a, b: b, L: d0.L, y: d0.y, ix: Math.cos(i * 2.3) * 24, iy: Math.sin(i * 2.7) * 24, ia: i * 1.4 });
    });
    function frame(p) {
      var q = clamp((p - 0.78) / 0.22, 0, 1), elong = 1 + 0.3 * sm((p - 0.5) / 0.28);
      var rx = 118 * elong * (1 - 0.5 * sm(q)), ry = 96 * (1 - 0.06 * elong * 0.5), off = 84 * sm(q);
      cellA.setAttribute("rx", rx); cellA.setAttribute("ry", ry); cellA.setAttribute("cx", CX - off); cellA.setAttribute("cy", CY);
      cellB.setAttribute("rx", rx); cellB.setAttribute("ry", ry); cellB.setAttribute("cx", CX + off); cellB.setAttribute("cy", CY); cellB.style.display = q > 0 ? "" : "none";
      // noyaux
      var nv = p < 0.2 ? 1 : p < 0.34 ? 1 - sm((p - 0.2) / 0.14) : 0, nt = p < 0.65 ? 0 : sm((p - 0.65) / 0.1);
      nucA.setAttribute("cx", CX); nucA.setAttribute("cy", CY); nucA.setAttribute("rx", 56); nucA.setAttribute("ry", 50); nucA.setAttribute("opacity", nv);
      var pole = 64 * elong;
      nucB.setAttribute("cx", CX - pole); nucB.setAttribute("cy", CY); nucB.setAttribute("rx", 36 * nt); nucB.setAttribute("ry", 34 * nt); nucB.setAttribute("opacity", nt);
      if (!nucC) { nucC = nucB.cloneNode(false); svg.insertBefore(nucC, spindle); }
      nucC.setAttribute("cx", CX + pole); nucC.setAttribute("cy", CY); nucC.setAttribute("rx", 36 * nt); nucC.setAttribute("ry", 34 * nt); nucC.setAttribute("opacity", nt);
      if (nt > 0) { nucA.setAttribute("opacity", 0); }
      // chromatine
      var tOp = p < 0.12 ? 0.8 : p < 0.27 ? 0.8 * (1 - (p - 0.12) / 0.15) : p > 0.7 ? 0.8 * sm((p - 0.7) / 0.08) : 0;
      if (!chroma2) { chroma2 = chroma.cloneNode(true); svg.insertBefore(chroma2, spindle); }
      chroma.setAttribute("opacity", 1); chroma2.setAttribute("opacity", p > 0.7 ? 1 : 0);
      tangles.forEach(function (t) { t.setAttribute("opacity", tOp); }); [].forEach.call(chroma2.childNodes, function (t) { t.setAttribute("opacity", tOp); });
      chroma.setAttribute("transform", p > 0.7 ? "translate(" + (-pole) + ",0)" : ""); chroma2.setAttribute("transform", "translate(" + pole + ",0)");
      // centrosomes et fuseau
      var cd = p < 0.1 ? 22 : p < 0.27 ? lerp(22, 88, sm((p - 0.1) / 0.17)) : 88 * elong;
      var cy0 = p < 0.1 ? CY - 52 : CY;
      cent[0].setAttribute("cx", CX - cd); cent[1].setAttribute("cx", CX + cd); cent[0].setAttribute("cy", p < 0.1 ? cy0 : CY); cent[1].setAttribute("cy", p < 0.1 ? cy0 : CY);
      MED.clear(spindle);
      var sp = p < 0.17 ? 0 : p < 0.78 ? sm((p - 0.17) / 0.12) * (p > 0.68 ? 1 - sm((p - 0.68) / 0.1) : 1) : 0;
      // chromosomes
      chs.forEach(function (c, i) {
        var cond = sm((p - 0.1) / 0.14), a = p < 0.3 ? 1 : 1, x, y, ang;
        var pm = sm((p - 0.27) / 0.13);                          // vers la plaque
        var px = lerp(CX + c.ix, CX, pm), py = lerp(CY + c.iy, CY + c.y, pm);
        var an = sm((p - 0.5) / 0.15), sep = 36 * elong * an;       // séparation vers les pôles
        var ar = clamp((p - 0.65) / 0.12, 0, 1);
        ang = lerp(c.ia, Math.PI / 2, pm);
        var op = cond * (p > 0.72 ? 1 - sm((p - 0.72) / 0.07) : 1);
        // chromatide gauche et droite
        function chromatid(el, dir) {
          var cx = px + dir * sep * (1 + 0.8 * an * 1) - dir * 0, cy = py, L = c.L * (0.6 + 0.4 * cond);
          // en métaphase : bras le long de l'axe du fuseau ; en anaphase : forme en V, centromère vers le pôle
          var bend = an > 0 ? 0.5 : 0, ax = Math.cos(ang), ay = Math.sin(ang);
          var ex = cx + dir * L * (an > 0 ? 0.9 : 0.15) * 1 + ax * 0, ey = cy + (dir * (an > 0 ? 0 : 1)) * L * 0.5 * (an > 0 ? 0 : 1);
          var d;
          if (an > 0) { d = "M" + (cx - dir * 0) + " " + (cy - L * 0.5) + "L" + (cx - dir * 0 - dir * -2) + " " + cy + "L" + cx + " " + (cy + L * 0.5); d = "M" + (cx + dir * L * 0.45) + " " + (cy - L * 0.5) + "L" + cx + " " + cy + "L" + (cx + dir * L * 0.45) + " " + (cy + L * 0.5); }
          else { var ae = ang + dir * 0.42; d = "M" + (cx - Math.cos(ae) * L * 0.5) + " " + (cy - Math.sin(ae) * L * 0.5) + "L" + (cx + Math.cos(ae) * L * 0.5) + " " + (cy + Math.sin(ae) * L * 0.5); }
          el.setAttribute("d", d);
          el.setAttribute("opacity", op);
          return [cx, cy];
        }
        // avant l'anaphase les deux chromatides sont accolées (décalées de 5 px)
        var l = chromatid(c.a, -1), r = chromatid(c.b, 1);
        
        var tx = (op > 0.1 && sp > 0.05);
        if (tx) { spindle.appendChild(s("line", { x1: CX - cd, y1: CY, x2: l[0], y2: l[1], stroke: "#7ea6ff", "stroke-width": 1.2, opacity: 0.6 * sp })); spindle.appendChild(s("line", { x1: CX + cd, y1: CY, x2: r[0], y2: r[1], stroke: "#7ea6ff", "stroke-width": 1.2, opacity: 0.6 * sp })); }
      });
    }
    var nucC = null;
    return { svg: svg, frame: frame };
  }

  MED.registerLab({
    id: "cellule",
    sub: "Deux animations : la mitose pilotable phase par phase, et l'expression d'un gène (transcription, traduction) avec mutations pour comprendre leurs conséquences.",
    mount: function (root, ctx) {
      var mode = "mito", p = 0, mi = buildMitosis();
      var clock = new MED.Clock(function (tt) { if (mode === "mito") { p = (tt * 0.06) % 1; mitoUpdate(); } else { gTime = tt; geneUpdate(); } }, { speed: 1 });
      var left = h("div"), side = h("div", { class: "side" });
      root.appendChild(left); root.appendChild(side);
      var modeBox = h("div", { class: "chips", role: "group", "aria-label": "Animation" }, h("span", { class: "lbl" }, "Animation"));
      [["mito", "Mitose"], ["gene", "Expression des gènes"]].forEach(function (m) { var b = h("button", { type: "button", class: "chip", "aria-pressed": m[0] === mode ? "true" : "false" }, m[1]); b.onclick = function () { setMode(m[0]); }; modeBox.appendChild(b); });
      var host = h("div"), qHost = h("div"), qi = 0;
      left.appendChild(modeBox); left.appendChild(host); side.appendChild(qHost);
      function nextQ() { MED.clear(qHost); var box = MED.predict(MCQ[qi % MCQ.length], function () { if (ctx && ctx.done) ctx.done(); }); var nb = h("button", { type: "button", class: "btn", style: { marginTop: "8px" } }, "Question suivante →"); nb.onclick = function () { qi++; nextQ(); }; box.appendChild(nb); qHost.appendChild(box); }
      // --- mitose ---
      var mPhase = h("p", { class: "phase" }), mTxt = h("p"), mLive = h("div", { class: "panel live" }, h("h3", null, "En ce moment"), mPhase, mTxt);
      var stepBox = h("div", { class: "steps", role: "group", "aria-label": "Aller à une phase" }), stepBtns = [];
      PH.forEach(function (ph) { var b = h("button", { type: "button", class: "step", "aria-pressed": "false" }, ph.n.replace(" (G2)", "")); b.onclick = function () { clock.pause(); p = ph.a + (ph.b - ph.a) * 0.45; clock.t = p / 0.06; mitoUpdate(); slider.set(Math.round(p * 1000)); }; stepBox.appendChild(b); stepBtns.push(b); });
      var slider = MED.range({ label: "Avancement de la division", min: 0, max: 999, step: 1, value: 0, unit: "‰", onInput: function (v) { clock.pause(); p = v / 1000; clock.t = p / 0.06; mitoUpdate(); } });
      function mitoUpdate() { mi.frame(p); var cur = PH[0]; PH.forEach(function (ph) { if (p >= ph.a) cur = ph; }); mPhase.textContent = cur.n; mTxt.textContent = cur.t; stepBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", PH[i] === cur ? "true" : "false"); }); if (clock.playing) slider.set(Math.round(p * 999)); }
      var mitoControls = MED.controls({ clock: clock, stepSize: 0.5, speeds: [0.5, 1, 2], onRestart: function () { p = 0; mitoUpdate(); } });
      var mitoView = h("div", null, h("div", { class: "stage" }, mi.svg), mitoControls, h("div", { class: "params" }, slider));
      var mitoRecall = h("div", { class: "panel recall" }, h("h3", null, "À retenir"), h("ul", null,
        h("li", null, "Cycle : G1 → S (réplication) → G2 → M (mitose). Points de contrôle : G1/S, G2/M, métaphase/anaphase (fuseau)."),
        h("li", null, "Chromosome après S : 2 chromatides sœurs (2n chromosomes, 4n d'ADN). Après anaphase : 2n chromosomes simples par cellule fille."),
        h("li", null, "Cyclines et CDK pilotent le cycle ; p53 arrête le cycle en cas de lésion de l'ADN."),
        h("li", null, "Mitose = cellules filles identiques (2n). Méiose = gamètes (n) avec brassage génétique.")));
      // --- gènes ---
      var gTime = 0, dna = GENE, mut = { type: "none", pos: 6, base: "A" }, cut = 0;
      var geneStage = h("div", { class: "stage", style: { padding: "14px", fontFamily: "var(--mono)", color: "#dbe6ff", fontSize: "13px" } });
      var geneInfo = h("div", { class: "panel live" }, h("h3", null, "Conséquence"), h("p", { class: "phase" }), h("p"));
      var gPhase = geneInfo.querySelector(".phase"), gTxt = geneInfo.querySelectorAll("p")[1];
      var geneControls = MED.controls({ clock: clock, stepSize: 0.4, speeds: [0.5, 1, 2] });
      var mutBox = h("div", { class: "chips", role: "group", "aria-label": "Mutation" }, h("span", { class: "lbl" }, "Mutation"));
      [["none", "Gène normal"], ["sub", "Substitution"], ["ins", "Insertion de 1 base"], ["del", "Délétion de 1 base"], ["ins3", "Insertion de 3 bases"]].forEach(function (m) { var b = h("button", { type: "button", class: "chip", "aria-pressed": m[0] === mut.type ? "true" : "false" }, m[1]); b.onclick = function () { mut.type = m[0];[].forEach.call(mutBox.querySelectorAll(".chip"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); geneBuild(); }; mutBox.appendChild(b); });
      var posR = MED.range({ label: "Position de la mutation (base n°)", min: 1, max: GENE.length, step: 1, value: 6, unit: "", onInput: function (v) { mut.pos = v; geneBuild(); } });
      var baseBox = h("div", { class: "chips", role: "group", "aria-label": "Base" }, h("span", { class: "lbl" }, "Base"));
      "ACGT".split("").forEach(function (bse) { var b = h("button", { type: "button", class: "chip", "aria-pressed": bse === mut.base ? "true" : "false" }, bse); b.onclick = function () { mut.base = bse;[].forEach.call(baseBox.querySelectorAll(".chip"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); geneBuild(); }; baseBox.appendChild(b); });
      var geneView = h("div", null, geneStage, geneControls, h("div", { style: { marginTop: "10px" } }, mutBox), h("div", { class: "params" }, posR), h("div", { style: { marginTop: "8px" } }, baseBox));
      var geneRecall = h("div", { class: "panel recall" }, h("h3", null, "À retenir"), h("ul", null,
        h("li", null, "Transcription : ADN → ARNm (T remplacé par U), 5'→3', par l'ARN polymérase, qui lit le brin matrice 3'→5'."),
        h("li", null, "Traduction : l'ARNm est lu par codons (3 bases) ; AUG = début (Met), UAA, UAG, UGA = stop."),
        h("li", null, "Code dégénéré : plusieurs codons pour un même acide aminé, donc des substitutions silencieuses."),
        h("li", null, "Faux-sens : un autre acide aminé. Non-sens : stop prématuré. Décalage du cadre : insertion/délétion de 1 ou 2 bases (pas de multiple de 3).")));
      var mutDNA;
      function applyMut() {
        var d = GENE, i = mut.pos - 1;
        if (mut.type === "sub") { if (d[i] === mut.base) { var alt = "ACGT".replace(mut.base, ""); d = d.slice(0, i) + alt[0] + d.slice(i + 1); } else d = d.slice(0, i) + mut.base + d.slice(i + 1); }
        else if (mut.type === "ins") d = d.slice(0, i) + mut.base + d.slice(i);
        else if (mut.type === "del") d = d.slice(0, i) + d.slice(i + 1);
        else if (mut.type === "ins3") d = d.slice(0, i) + mut.base.repeat(3) + d.slice(i);
        return d;
      }
      var cdn = [];
      function geneBuild() {
        dna = applyMut(); var prot0 = translate(GENE), prot = translate(dna);
        MED.clear(geneStage);
        var rows = h("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px 4px" } });
        cdn = [];
        for (var i = 0; i < dna.length; i += 3) {
          var cod = dna.substr(i, 3), box = h("div", { style: { border: "1px solid #2c3b5c", borderRadius: "8px", padding: "6px 7px", textAlign: "center", minWidth: "58px", background: "#101a33" } });
          var dnaRow = h("div", { style: { color: "#8fb4ff", letterSpacing: "2px" } }, cod), rna = h("div", { style: { color: "#ffd36a", letterSpacing: "2px" } }, cod.replace(/T/g, "U")), aa = h("div", { style: { marginTop: "4px", fontWeight: 700, color: "#38f5a2" } }, cod.length === 3 ? (NAMES[codonAA(cod)] || "?") : "…");
          box.appendChild(dnaRow); box.appendChild(rna); box.appendChild(aa); rows.appendChild(box); cdn.push({ el: box, dna: dnaRow, rna: rna, aa: aa, i: i / 3, stop: prot.length <= i / 3 });
        }
        geneStage.appendChild(h("div", { style: { fontSize: "11px", color: "#7f93bb", marginBottom: "8px" } }, "ADN codant (en bleu) → ARNm (en jaune) → acide aminé (en vert)"));
        geneStage.appendChild(rows);
        var same = prot.join("") === prot0.join("");
        var verdict;
        if (mut.type === "none") verdict = ["Gène normal", "Protéine de " + prot.length + " acides aminés (Met - Ala - Lys - Val - Trp - His - Glu, puis stop)."];
        else if (mut.type === "sub") verdict = same ? ["Mutation silencieuse", "Le codon change mais code le même acide aminé : la protéine est identique (code génétique dégénéré)."] : prot.length < prot0.length ? ["Mutation non-sens", "Un codon stop apparaît trop tôt : la protéine est tronquée (" + prot.length + " acides aminés au lieu de " + prot0.length + ")."] : prot.length > prot0.length ? ["Perte du codon stop", "Le stop est muté : la traduction continue au-delà (protéine allongée)."] : ["Mutation faux-sens", "Un acide aminé est remplacé par un autre : l'effet dépend de l'importance du résidu."];
        else if (mut.type === "ins3") verdict = ["Insertion en phase (3 bases)", "Le cadre de lecture est conservé : un acide aminé de plus (ou un changement local), le reste est inchangé."];
        else verdict = dna.length % 3 === 0 ? ["Cadre conservé", "La longueur reste multiple de 3."] : ["Décalage du cadre de lecture", "Tous les codons en aval sont lus autrement : la protéine est profondément modifiée, et un stop prématuré est fréquent (ici " + prot.length + " acides aminés)."];
        gPhase.textContent = verdict[0]; gTxt.textContent = verdict[1];
        geneUpdate();
      }
      function geneUpdate() {
        var k = (gTime * 1.4) % (cdn.length + 3);
        cdn.forEach(function (c) {
          var on = c.i < k, tr = c.i < k - 1.2;
          c.rna.style.opacity = on ? 1 : 0.15; c.aa.style.opacity = tr && !c.stop ? 1 : 0.1; c.el.style.borderColor = Math.abs(c.i + 0.5 - k) < 0.6 ? "#ffd36a" : c.stop && tr ? "#e5384f" : "#2c3b5c";
          c.aa.style.color = c.stop ? "#ff6b7e" : "#38f5a2"; if (c.stop && tr) c.aa.textContent = c.aa.textContent;
        });
      }
      function setMode(m) {
        mode = m; qi = m === "mito" ? 0 : 3; nextQ(); clock.pause(); clock.t = 0; p = 0; MED.clear(host); MED.clear(side); side.appendChild(qHost);
        [].forEach.call(modeBox.querySelectorAll(".chip"), function (x, i) { x.setAttribute("aria-pressed", (i === 0) === (m === "mito") ? "true" : "false"); });
        if (m === "mito") { host.appendChild(mitoView); side.insertBefore(mLive, qHost); side.insertBefore(stepBox, qHost); side.appendChild(mitoRecall); mitoUpdate(); }
        else { host.appendChild(geneView); side.insertBefore(geneInfo, qHost); side.appendChild(geneRecall); geneBuild(); }
        if (!MED.reduced()) clock.play();
      }
      nextQ(); setMode("mito");
      return { destroy: function () { clock.destroy(); } };
    }
  });
})();
