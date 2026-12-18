// Lab "Le cœur en action": a beating four-chamber heart tied to a Wiggers diagram (ECG, pressures, LV volume, phonocardiogram).
// Everything comes from one small model of the cardiac cycle, so the picture and the curves can never disagree.
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s, clamp = MED.clamp, lerp = MED.lerp, sm = MED.smooth, pchip = MED.pchip;
  var RED = "#E5384F", BLUE = "#3B7BE8";

  // ---------------------------------------------------------------------------
  // Model. t = seconds since QRS onset, 0 <= t < T. k stretches systole a little with the cycle length.
  // ---------------------------------------------------------------------------
  function model(HR, cond) {
    var T = 60 / HR, k = clamp(Math.sqrt(T / 0.8), 0.72, 1.3), sa = cond === "sa", im = cond === "im";
    var m = { T: T, k: k, HR: HR, cond: cond };
    m.tS1 = 0.02 * k;
    m.tAo = (sa ? 0.11 : im ? 0.07 : 0.09) * k;
    m.tS2 = (sa ? 0.40 : 0.34) * k;
    m.tMo = m.tS2 + 0.07 * k;
    m.tAt = T - 0.12 * k;
    if (m.tMo > m.tAt - 0.02) { m.tS2 = m.tAt - 0.02 - 0.07 * k; m.tMo = m.tS2 + 0.07 * k; }
    m.tRF = Math.min(m.tMo + 0.14 * k, m.tAt);
    var L = function (x) { return Math.min(x, m.tAt - 0.012); };
    // volumes (mL)
    var fill = clamp((T - m.tMo) / 0.39, 0, 1.3);
    m.EDV = im ? 150 : 120 * (0.8 + 0.2 * Math.min(fill, 1.15));
    m.ESV = sa ? 54 : im ? 55 : 50;
    m.SV = m.EDV - m.ESV;
    m.SVf = im ? m.SV * 0.6 : m.SV;          // forward (useful) stroke volume
    m.EF = m.SV / m.EDV;
    m.CO = m.SVf * HR / 1000;
    // pressures (mmHg)
    m.PaoPk = sa ? 100 : clamp(52 + 0.95 * m.SVf, 90, 150);
    m.Pnotch = m.PaoPk - 14;
    var tn = m.tS2 + 0.035 * k, tau = 1.64;
    m.Pdia = m.Pnotch * Math.exp(-(T - tn) / tau);
    m.PlvPk = m.PaoPk + (sa ? 90 : 5);
    var EDP = sa ? 15 : im ? 12 : 9;
    var tPk = (sa ? 0.24 : 0.18) * k, tPkA = (sa ? 0.27 : 0.17) * k;
    var lv = pchip([[0, EDP], [m.tS1, EDP + 4], [m.tAo, m.Pdia], [tPk, m.PlvPk], [lerp(tPk, m.tS2, 0.55), lerp(m.PlvPk, m.Pnotch + 4, 0.6)], [m.tS2, m.Pnotch + 4],
      [m.tS2 + 0.03 * k, 40], [m.tMo, 4], [L(m.tMo + 0.04 * k), 2.5], [L(m.tMo + 0.1 * k), 6], [m.tAt, 8], [m.tAt + 0.07 * k, EDP + 2], [T, EDP]]);
    var aoHead = pchip([[0, m.Pdia], [m.tAo, m.Pdia], [tPkA, m.PaoPk], [lerp(tPkA, m.tS2, 0.5), m.PaoPk - 4], [m.tS2, m.Pnotch + 3], [m.tS2 + 0.015 * k, m.Pnotch - 3], [tn, m.Pnotch]]);
    var la = pchip(im
      ? [[0, 16], [m.tS1, 17], [m.tAo, 22], [0.2 * k, 30], [m.tS2, 34], [m.tMo, 31], [L(m.tMo + 0.1 * k), 10], [L(m.tMo + 0.2 * k), 11], [m.tAt, 12], [m.tAt + 0.06 * k, 17], [T, 16]]
      : [[0, sa ? 15 : 11], [m.tS1, sa ? 16 : 12.5], [0.09 * k, 6.5], [0.24 * k, 8], [m.tS2 + 0.02 * k, 13.5], [m.tMo, 12.5], [L(m.tMo + 0.1 * k), 5], [L(m.tMo + 0.2 * k), 7], [m.tAt, 8], [m.tAt + 0.06 * k, sa ? 17 : 12], [T, sa ? 15 : 11]]);
    m.plv = function (t) { return lv(t); };
    m.pao = function (t) { return t < tn ? aoHead(t) : m.Pnotch * Math.exp(-(t - tn) / tau); };
    m.pla = function (t) { return la(t); };
    m.vol = function (t) {
      var x;
      if (t < m.tAo) return m.EDV;
      if (t < m.tS2) { x = (t - m.tAo) / (m.tS2 - m.tAo); return m.EDV - m.SV * (1 - Math.pow(1 - x, 1.8)); }
      if (t < m.tMo) return m.ESV;
      if (t < m.tRF) { x = (t - m.tMo) / (m.tRF - m.tMo); return m.ESV + 0.70 * m.SV * (1 - Math.pow(1 - x, 2)); }
      if (t < m.tAt) { x = (t - m.tRF) / Math.max(1e-3, m.tAt - m.tRF); return m.ESV + m.SV * (0.70 + 0.05 * x); }
      x = (t - m.tAt) / (T - m.tAt); return m.ESV + m.SV * (0.75 + 0.25 * sm(x));
    };
    m.dv = function (t) { var e = 0.004; return (m.vol((t + e) % T) - m.vol((t - e + T) % T)) / (2 * e); };
    m.ecg = function (t) {
      function dd(c) { var d = t - c; if (d > T / 2) d -= T; if (d < -T / 2) d += T; return d; }
      var g = MED.gauss;
      return g(dd(T - 0.115 * k), 0, 0.022 * k, 0.12) + g(t, 0.005 * k, 0.008 * k, -0.1) + g(t, 0.027 * k, 0.011 * k, 1) + g(t, 0.052 * k, 0.011 * k, -0.22) + g(t, 0.26 * k, 0.05 * k, 0.32);
    };
    function burst(t, c, A, dur, f) { var d = t - c; if (d < 0 || d > dur * 4) return 0; return A * Math.sin(2 * Math.PI * f * d) * Math.exp(-d / dur); }
    function noise(t) { return Math.sin(t * 1900) * 0.6 + Math.sin(t * 1311 + 1.7) * 0.4; }
    m.pcg = function (t) {
      var v = burst(t, m.tS1, 0.9, 0.02, 48) + burst(t, m.tS2, sa ? 0.3 : 0.7, 0.017, 64);
      if (sa && t > m.tAo && t < m.tS2 - 0.02) v += 0.5 * Math.sin(Math.PI * (t - m.tAo) / (m.tS2 - 0.02 - m.tAo)) * noise(t);
      if (im && t > m.tS1 + 0.025 && t < m.tS2) v += 0.28 * noise(t);
      return v;
    };
    // valve openness 0..1
    function ramp(t, a, b) { return sm((t - a) / (b - a)); }
    m.mitral = function (t) { return t < m.tS1 + 0.01 ? 1 - ramp(t, m.tS1 - 0.01, m.tS1 + 0.01) : ramp(t, m.tMo, m.tMo + 0.02); };
    m.aortic = function (t) { return ramp(t, m.tAo, m.tAo + 0.015) * (1 - ramp(t, m.tS2 - 0.01, m.tS2 + 0.005)); };
    m.tricuspid = function (t) { return m.mitral(t - 0.006 < 0 ? t : t - 0.006); };
    m.pulm = function (t) { return ramp(t, m.tAo - 0.012, m.tAo + 0.005) * (1 - ramp(t, m.tS2 + 0.002, m.tS2 + 0.02)); };
    // the seven classic phases
    var ph = [
      { id: "sa", n: "Systole auriculaire", a: m.tAt, b: T },
      { id: "civ", n: "Contraction isovolumique", a: 0, b: m.tAo },
      { id: "er", n: "Éjection rapide", a: m.tAo, b: 0.2 * k > m.tS2 ? (m.tAo + m.tS2) / 2 : 0.2 * k },
      { id: "elr", n: "Éjection lente", a: 0, b: m.tS2 },
      { id: "riv", n: "Relaxation isovolumique", a: m.tS2, b: m.tMo },
      { id: "rr", n: "Remplissage rapide", a: m.tMo, b: m.tRF },
      { id: "dia", n: "Diastasis", a: m.tRF, b: m.tAt }
    ];
    ph[3].a = ph[2].b;
    m.phases = ph;
    return m;
  }

  var TEXT = {
    sa: "Les oreillettes se contractent juste après l'onde P. Elles terminent le remplissage des ventricules (environ 25 % du volume au repos). Les valves auriculo-ventriculaires sont ouvertes, les sigmoïdes fermées.",
    civ: "Après le QRS, les ventricules se contractent. Dès que la pression du VG dépasse celle de l'OG, la valve mitrale se ferme (B1). Mais la pression du VG n'a pas encore dépassé celle de l'aorte : toutes les valves sont fermées, le volume ne change pas.",
    er: "La pression du VG dépasse la pression aortique : la valve aortique s'ouvre et le sang est éjecté vite. Le volume du VG chute, la pression aortique monte jusqu'à son pic (la systolique).",
    elr: "L'éjection ralentit, la pression du VG redescend (repolarisation, onde T). L'inertie du sang maintient la valve ouverte jusqu'à ce que la pression du VG passe sous celle de l'aorte.",
    riv: "La valve aortique se ferme (B2) et crée l'incisure dicrote sur la courbe aortique. Toutes les valves sont fermées : le volume reste égal au volume télésystolique, la pression du VG s'effondre.",
    rr: "La pression du VG passe sous celle de l'OG : la valve mitrale s'ouvre. Le sang accumulé dans l'OG se précipite dans le VG (environ 70 % du remplissage). C'est la descente y de l'OG.",
    dia: "Le remplissage ralentit, les pressions de l'OG et du VG s'égalisent. Quand la fréquence augmente, c'est cette phase qui disparaît en premier."
  };
  var COND = {
    normal: { n: "Cœur normal", t: "" },
    sa: { n: "Sténose aortique", t: "La valve aortique est rétrécie : le VG doit monter bien plus haut que l'aorte pour éjecter (gradient). Souffle systolique en « losange », B2 diminué, montée lente de la pression aortique." },
    im: { n: "Insuffisance mitrale", t: "La valve mitrale fuit : pendant la systole une partie du sang repart dans l'OG, qui voit sa pression monter (onde v géante). Souffle holosystolique, volume télédiastolique augmenté." }
  };
  var QUESTIONS = [
    { q: "Pendant la contraction isovolumique, que devient le volume du ventricule gauche ?", o: ["Il augmente", "Il diminue", "Il reste constant", "Il dépend de la fréquence"], a: 2, e: "Toutes les valves sont fermées : la pression monte, mais aucun sang n'entre ni ne sort. Le volume est égal au volume télédiastolique." },
    { q: "La fréquence passe de 60 à 150 bpm. Quelle phase raccourcit le plus ?", o: ["La systole", "La diastole", "Les deux pareil", "Aucune"], a: 1, e: "La durée de la systole varie peu. Le cycle raccourcit surtout aux dépens de la diastole, donc du remplissage et de la perfusion coronaire." },
    { q: "Quel événement produit le deuxième bruit du cœur (B2) ?", o: ["Fermeture des valves auriculo-ventriculaires", "Fermeture des valves aortique et pulmonaire", "Ouverture de la valve mitrale", "Contraction des oreillettes"], a: 1, e: "B1 = fermeture mitrale + tricuspide (début de systole). B2 = fermeture aortique + pulmonaire (début de diastole)." },
    { q: "Une valve s'ouvre quand…", o: ["Le muscle papillaire la tire", "La pression en amont dépasse la pression en aval", "L'électrocardiogramme l'indique", "Le volume du ventricule est maximal"], a: 1, e: "Les valves cardiaques sont passives : elles suivent le gradient de pression. Ouverture si amont > aval, fermeture si aval > amont." },
    { q: "Choisis la condition « Sténose aortique » puis observe : que fait la pression systolique du VG par rapport à celle de l'aorte ?", o: ["Elle est égale", "Elle est plus basse", "Elle est nettement plus haute (gradient)", "Elle ne peut pas être mesurée"], a: 2, e: "Le VG doit vaincre l'obstacle : pic de pression du VG très supérieur au pic aortique. Ce gradient mesure la sévérité du rétrécissement." },
    { q: "Une onde v géante sur la courbe de pression de l'oreillette gauche évoque…", o: ["Une sténose aortique", "Une insuffisance mitrale", "Une bradycardie", "Un bloc auriculo-ventriculaire"], a: 1, e: "Pendant la systole, le sang refluant à travers la mitrale surcharge l'OG : la pression y monte fortement (onde v)." }
  ];

  // ---------------------------------------------------------------------------
  // Heart drawing
  // ---------------------------------------------------------------------------
  var ROUTES = {
    rarv: { pts: [[130, 150], [136, 236], [150, 310]], col: BLUE },
    rvpa: { pts: [[190, 310], [216, 240], [218, 150], [216, 96], [196, 52], [150, 30], [100, 30]], col: BLUE },
    lalv: { pts: [[345, 145], [338, 236], [335, 330]], col: RED },
    lvao: { pts: [[335, 330], [296, 250], [282, 200], [282, 120], [300, 64], [352, 40], [414, 56], [444, 110], [450, 190], [450, 260]], col: RED },
    mreg: { pts: [[338, 236], [345, 190], [352, 150]], col: RED },
    svc: { pts: [[105, 16], [108, 70], [122, 140]], col: BLUE },
    ivc: { pts: [[36, 330], [46, 236], [66, 196], [100, 180]], col: BLUE },
    pv1: { pts: [[500, 112], [440, 126], [392, 138]], col: RED },
    pv2: { pts: [[500, 186], [440, 176], [392, 160]], col: RED }
  };
  Object.keys(ROUTES).forEach(function (k) {
    var r = ROUTES[k], L = [0], i;
    for (i = 1; i < r.pts.length; i++) L.push(L[i - 1] + Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]));
    r.L = L; r.len = L[L.length - 1];
  });
  function along(r, u) {
    var d = u * r.len, i = 1;
    while (i < r.L.length - 1 && r.L[i] < d) i++;
    var a = r.pts[i - 1], b = r.pts[i], f = (d - r.L[i - 1]) / (r.L[i] - r.L[i - 1] || 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }

  function buildHeart() {
    var RV = [[100, 240], [170, 236], [236, 240], [240, 292], [228, 342], [196, 398], [160, 370], [122, 322], [102, 278]];
    var LV = [[268, 242], [335, 238], [402, 242], [414, 292], [400, 342], [352, 398], [310, 374], [278, 324], [266, 278]];
    var RAp = MED.ellipsePts(130, 172, 50, 52, 10), LAp = MED.ellipsePts(345, 150, 52, 44, 10);
    var dRV = MED.smoothClosed(RV), dLV = MED.smoothClosed(LV), dRA = MED.smoothClosed(RAp), dLA = MED.smoothClosed(LAp);
    function tube(d, col) {
      return [s("path", { d: d, fill: "none", stroke: "#2A0D16", "stroke-width": 38, "stroke-linecap": "round", "stroke-linejoin": "round" }),
        s("path", { d: d, fill: "none", stroke: "#7A2335", "stroke-width": 32, "stroke-linecap": "round", "stroke-linejoin": "round" }),
        s("path", { d: d, fill: "none", stroke: col, "stroke-width": 24, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0.55 })];
    }
    function pathOf(r) { return "M" + r.pts.map(function (p) { return p[0] + " " + p[1]; }).join("L"); }
    var vessels = s("g", null,
      tube("M282 238L282 120Q284 56 352 40Q414 36 444 100L450 270", RED), tube("M217 240L217 110Q214 52 150 32L96 30", BLUE),
      tube("M104 4L108 70L124 146", BLUE), tube("M34 340L44 236Q56 196 100 184", BLUE),
      tube("M510 110L440 126L392 138", RED), tube("M510 190L440 178L392 162", RED));
    // static muscle: stays still while the cavity shrinks inside it, so the wall visibly thickens
    function wall(d) { return [s("path", { d: d, fill: "#2A0D16", stroke: "#2A0D16", "stroke-width": 40, "stroke-linejoin": "round" }), s("path", { d: d, fill: "#7A2335", stroke: "#7A2335", "stroke-width": 32, "stroke-linejoin": "round" })]; }
    var wRV = s("path", { d: dRV, fill: "#6B1B2A", stroke: "#6B1B2A", "stroke-width": 32, "stroke-linejoin": "round" }), wLV = s("path", { d: dLV, fill: "#6B1B2A", stroke: "#6B1B2A", "stroke-width": 32, "stroke-linejoin": "round" });
    var walls = s("g", null, wall(dRA), wall(dLA), wall(dRV), wall(dLV), wRV, wLV);
    function cav(d, col) { return s("path", { d: d, fill: col, opacity: 0.92 }); }
    var cRA = cav(dRA, BLUE), cLA = cav(dLA, RED), cRV = cav(dRV, BLUE), cLV = cav(dLV, RED);
    var vTop = function (d, cx, cy) { return d; };
    // valves
    function leaf() { return s("path", { d: "M0 0", fill: "none", stroke: "#F4E9CF", "stroke-width": 5, "stroke-linecap": "round" }); }
    var VAL = {
      mitral: { a: [[303, 238], [373, 238]], closed: [[333, 256], [343, 256]], open: [[306, 292], [370, 292]], el: [leaf(), leaf()] },
      tricuspid: { a: [[98, 236], [168, 236]], closed: [[128, 254], [138, 254]], open: [[101, 290], [165, 290]], el: [leaf(), leaf()] },
      aortic: { a: [[268, 240], [296, 240]], closed: [[279, 226], [285, 226]], open: [[266, 204], [298, 204]], el: [leaf(), leaf()] },
      pulm: { a: [[204, 240], [232, 240]], closed: [[215, 226], [221, 226]], open: [[203, 204], [233, 204]], el: [leaf(), leaf()] }
    };
    function setValve(v, o) {
      for (var i = 0; i < 2; i++) {
        var a = v.a[i], c = v.closed[i], p = v.open[i];
        var tx = lerp(c[0], p[0], o), ty = lerp(c[1], p[1], o), mx = (a[0] + tx) / 2 + (i ? 4 : -4) * (1 - o * 0.6), my = (a[1] + ty) / 2;
        v.el[i].setAttribute("d", "M" + a[0] + " " + a[1] + "Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + tx.toFixed(1) + " " + ty.toFixed(1));
      }
    }
    var valves = s("g", null, VAL.mitral.el, VAL.tricuspid.el, VAL.aortic.el, VAL.pulm.el);
    // particles
    var N = 90, P = [], pg = s("g", null);
    for (var i = 0; i < N; i++) { var c = s("circle", { r: 3.2, cx: -10, cy: -10, opacity: 0 }); pg.appendChild(c); P.push({ el: c, on: false, r: null, u: 0, sp: 1, jx: 0, jy: 0 }); }
    var acc = {};
    // labels
    function lab(x, y, t, sz, col) { return s("text", { x: x, y: y, "text-anchor": "middle", fill: col || "#EAF0FF", "font-size": sz || 13, "font-weight": 600, "paint-order": "stroke", stroke: "#0B1220", "stroke-width": 3 }, t); }
    var labels = s("g", null, lab(130, 176, "OD"), lab(345, 154, "OG"), lab(176, 318, "VD"), lab(342, 322, "VG", 15),
      lab(52, 28, "Veine cave sup.", 11, "#9DB8FF"), lab(30, 372, "Veine cave inf.", 11, "#9DB8FF"), lab(470, 96, "Veines pulm.", 11, "#FFB3BD"),
      lab(284, 30, "Aorte", 12, "#FFB3BD"), lab(150, 18, "Tronc pulmonaire", 11, "#9DB8FF"),
      lab(133, 266, "tricuspide", 10, "#F4E9CF"), lab(338, 270, "mitrale", 10, "#F4E9CF"), lab(282, 198, "aortique", 10, "#F4E9CF"), lab(216, 204, "pulm.", 10, "#F4E9CF"));
    var svg = s("svg", { viewBox: "0 0 520 420", role: "img", "aria-label": "Coupe schématique du cœur : quatre cavités, quatre valves, sang oxygéné en rouge et sang pauvre en oxygène en bleu" },
      s("rect", { width: 520, height: 420, fill: "#0B1220" }), vessels, walls, cRA, cLA, cRV, cLV, pg, valves, labels);
    function scaleAbout(el, cx, cy, sx, sy) { el.setAttribute("transform", "translate(" + cx + " " + cy + ") scale(" + sx.toFixed(3) + " " + sy.toFixed(3) + ") translate(" + (-cx) + " " + (-cy) + ")"); }
    var api = { svg: svg, labels: labels, ROUTES: ROUTES };
    api.update = function (m, t, dt) {
      var V = m.vol(t), Vr = 50 + ((V - m.ESV) / m.SV) * 70;
      var sc = 0.46 + 0.54 * (V / 120), scr = 0.46 + 0.54 * (Vr / 120);
      scaleAbout(cLV, 334, 250, 0.5 + 0.5 * sc, sc); scaleAbout(cRV, 170, 250, 0.5 + 0.5 * scr, scr);
      var pla = m.pla(t), sa = (m.cond === "im" ? 1.1 : 1) * (0.86 + 0.14 * clamp((pla - 4) / 12, 0, 1.3));
      scaleAbout(cLA, 345, 150, sa, sa);
      var pra = 0.86 + 0.14 * clamp((pla * 0.55 - 3) / 8, 0, 1.3); scaleAbout(cRA, 130, 172, pra, pra);
      var con = clamp((m.plv(t) - 20) / 100, 0, 1), mc = "rgb(" + Math.round(lerp(107, 150, con)) + "," + Math.round(lerp(27, 40, con)) + "," + Math.round(lerp(42, 58, con)) + ")";
      wRV.setAttribute("fill", mc); wRV.setAttribute("stroke", mc); wLV.setAttribute("fill", mc); wLV.setAttribute("stroke", mc);
      setValve(VAL.mitral, m.mitral(t)); setValve(VAL.tricuspid, m.tricuspid(t)); setValve(VAL.aortic, m.aortic(t)); setValve(VAL.pulm, m.pulm(t));
      // flows (normalised so that ~350 mL/s is 1)
      var dv = m.dv(t), qin = Math.max(0, dv) / 350, qout = Math.max(0, -dv) / 350;
      var qreg = m.cond === "im" ? qout * 0.4 : 0, qfw = qout - qreg;
      var ven = 0.28 + (t > m.tS1 && t < m.tMo ? 0.2 : 0) - (t > m.tAt ? 0.12 : 0);
      var fl = { lalv: qin, lvao: qfw, mreg: qreg, rarv: qin, rvpa: qout, svc: ven, ivc: ven * 0.8, pv1: ven, pv2: ven };
      if (dt > 0) {
        Object.keys(fl).forEach(function (r) {
          acc[r] = (acc[r] || 0) + fl[r] * dt * 60 * (r === "svc" || r === "ivc" || r === "pv1" || r === "pv2" ? 0.5 : 1);
          while (acc[r] >= 1) {
            acc[r] -= 1;
            for (var i = 0; i < N; i++) if (!P[i].on) { var p = P[i]; p.on = true; p.r = r; p.u = 0; p.sp = 0.8 + Math.random() * 0.5; p.jx = (Math.random() - 0.5) * 12; p.jy = (Math.random() - 0.5) * 8; break; }
          }
        });
      }
      for (var i = 0; i < N; i++) {
        var p = P[i]; if (!p.on) continue;
        var rt = ROUTES[p.r], q = fl[p.r] || 0;
        p.u += dt * p.sp * (0.55 + 1.8 * Math.min(q, 1.3)) * 90 / rt.len;
        if (p.u >= 1) { p.on = false; p.el.setAttribute("opacity", 0); continue; }
        var pos = along(rt, p.u), edge = Math.min(p.u / 0.08, (1 - p.u) / 0.12, 1);
        p.el.setAttribute("cx", (pos[0] + p.jx * 0.5).toFixed(1)); p.el.setAttribute("cy", (pos[1] + p.jy * 0.5).toFixed(1));
        p.el.setAttribute("fill", rt.col === RED ? "#FFC9D0" : "#BBD3FF"); p.el.setAttribute("opacity", (0.9 * clamp(edge, 0, 1)).toFixed(2));
      }
    };
    api.flush = function () { for (var i = 0; i < N; i++) { P[i].on = false; P[i].el.setAttribute("opacity", 0); } acc = {}; };
    setValve(VAL.mitral, 1); setValve(VAL.tricuspid, 1); setValve(VAL.aortic, 0); setValve(VAL.pulm, 0);
    return api;
  }

  // ---------------------------------------------------------------------------
  // Wiggers diagram
  // ---------------------------------------------------------------------------
  var GW = 760, GH = 500, X0 = 58, WW = 690;
  var STRIP = { ecg: { y0: 26, y1: 106 }, prs: { y0: 128, y1: 308 }, vol: { y0: 332, y1: 412 }, pcg: { y0: 430, y1: 486 } };
  function buildGraph() {
    var svg = s("svg", { viewBox: "0 0 " + GW + " " + GH, role: "img", "aria-label": "Diagramme de Wiggers : ECG, pressions aortique, ventriculaire et auriculaire gauches, volume du ventricule gauche, phonocardiogramme" });
    svg.appendChild(s("rect", { width: GW, height: GH, fill: "#0B1220" }));
    var defs = s("defs", null, s("clipPath", { id: "wclip" }, s("rect", { id: "wclipr", x: X0, y: 0, width: 0, height: GH })));
    svg.appendChild(defs);
    var bands = s("g", null), grid = s("g", null), dim = s("g", { opacity: 0.3 }), bright = s("g", { "clip-path": "url(#wclip)" }), marks = s("g", null), dots = s("g", null);
    svg.appendChild(bands); svg.appendChild(grid); svg.appendChild(dim); svg.appendChild(bright); svg.appendChild(marks);
    var cursor = s("line", { x1: X0, x2: X0, y1: 14, y2: 490, stroke: "#FFFFFF", "stroke-width": 1.5, opacity: 0.85 });
    svg.appendChild(cursor); svg.appendChild(dots);
    function lab(x, y, t, col, sz, anchor) { return s("text", { x: x, y: y, fill: col || "#7F8DB0", "font-size": sz || 11, "text-anchor": anchor || "start" }, t); }
    // strip titles + y axes (static)
    grid.appendChild(lab(8, 40, "ECG", "#9FB4E8", 12)); grid.appendChild(lab(8, 140, "mmHg", "#9FB4E8", 12)); grid.appendChild(lab(8, 346, "VG (mL)", "#9FB4E8", 11)); grid.appendChild(lab(8, 444, "Bruits", "#9FB4E8", 12));
    [0, 40, 80, 120].forEach(function (p) { var y = STRIP.prs.y1 - p / 140 * 180; grid.appendChild(s("line", { x1: X0, x2: X0 + WW, y1: y, y2: y, stroke: "#1C2842", "stroke-width": 1 })); grid.appendChild(lab(X0 - 6, y + 4, p, "#5E6C92", 10, "end")); });
    [50, 90, 130].forEach(function (v) { var y = STRIP.vol.y1 - (v - 40) / 100 * 80; grid.appendChild(s("line", { x1: X0, x2: X0 + WW, y1: y, y2: y, stroke: "#1C2842", "stroke-width": 1 })); grid.appendChild(lab(X0 - 6, y + 4, v, "#5E6C92", 10, "end")); });
    grid.appendChild(s("line", { x1: X0, x2: X0 + WW, y1: 86, y2: 86, stroke: "#1C2842" }));
    // legend
    var leg = s("g", null);
    [["Aorte", "#FF5A70", 70], ["VG", "#F2B04C", 128], ["OG", "#3CD0D0", 170]].forEach(function (l) { leg.appendChild(s("rect", { x: X0 + WW - 175 + (l[2] - 70) * 1.3, y: 134, width: 12, height: 4, fill: l[1], rx: 2 })); leg.appendChild(lab(X0 + WW - 160 + (l[2] - 70) * 1.3, 139, l[0], l[1], 11)); });
    svg.appendChild(leg);
    var api = { svg: svg, bands: bands, marks: marks };
    var curves = {};
    function path(col, w) { return s("path", { d: "M0 0", fill: "none", stroke: col, "stroke-width": w || 2.4, "stroke-linejoin": "round", "stroke-linecap": "round" }); }
    var defsC = { ecg: "#3DF2A4", ao: "#FF5A70", lv: "#F2B04C", la: "#3CD0D0", vol: "#B58CFF", pcg: "#DDE6FA" };
    Object.keys(defsC).forEach(function (k) {
      var a = path(defsC[k], k === "pcg" ? 1.4 : 2.4), b = path(defsC[k], k === "pcg" ? 1.4 : 2.4);
      if (k === "ecg" || k === "ao" || k === "lv") b.setAttribute("style", "filter:drop-shadow(0 0 3px " + defsC[k] + ")");
      dim.appendChild(a); bright.appendChild(b); curves[k] = [a, b];
    });
    var dotEls = {};
    ["ao", "lv", "la", "vol"].forEach(function (k) { var d = s("circle", { r: 4.5, fill: defsC[k], stroke: "#0B1220", "stroke-width": 1.5 }); dots.appendChild(d); dotEls[k] = d; });
    api.layout = function (m) {
      var T = m.T, d0 = -0.17 * m.k;
      api.d0 = d0; api.T = T;
      function xOf(sx) { return X0 + (sx - d0) / T * WW; }
      api.xOf = xOf;
      function build(fn, yf, n) {
        var d = ""; n = n || 260;
        for (var i = 0; i <= n; i++) { var sx = d0 + T * i / n, t = sx < 0 ? sx + T : sx; d += (i ? "L" : "M") + xOf(sx).toFixed(1) + " " + yf(fn(t)).toFixed(1); }
        return d;
      }
      var prs = function (p) { return STRIP.prs.y1 - clamp(p, 0, 200) / 140 * 180; };
      var set = function (k, d) { curves[k][0].setAttribute("d", d); curves[k][1].setAttribute("d", d); };
      set("ecg", build(m.ecg, function (v) { return 86 - v * 56; }));
      set("ao", build(m.pao, prs)); set("lv", build(m.plv, prs)); set("la", build(m.pla, prs));
      set("vol", build(m.vol, function (v) { return STRIP.vol.y1 - (v - 40) / 100 * 80; }));
      set("pcg", build(m.pcg, function (v) { return 458 - v * 24; }, 520));
      // phase bands (alternating very faint fills) + labels
      MED.clear(bands); MED.clear(marks);
      var cols = { sa: "#6B9BFF", civ: "#F2B04C", er: "#FF5A70", elr: "#FF8A9B", riv: "#B58CFF", rr: "#3CD0D0", dia: "#7BE0B0" };
      m.phases.forEach(function (p) {
        if (p.b - p.a < 0.004) return;
        // a phase that straddles the left edge (systole auriculaire) is drawn twice
        var segs = p.a >= 0 && p.a + 0 >= d0 + T - 1e9 ? [[p.a, p.b]] : [[p.a, p.b]];
        segs.forEach(function (sg) {
          var a = sg[0], b = sg[1];
          var pieces = [];
          if (a >= d0 + T) { pieces.push([a - T, b - T]); } else if (b > d0 + T) { pieces.push([a, d0 + T]); pieces.push([d0, b - T]); } else pieces.push([a, b]);
          pieces.forEach(function (pc, idx) {
            var x1 = xOf(Math.max(pc[0], d0)), x2 = xOf(Math.min(pc[1], d0 + T));
            if (x2 - x1 < 1) return;
            bands.appendChild(s("rect", { x: x1, y: 14, width: x2 - x1, height: 476, fill: cols[p.id], opacity: p.id === "elr" ? 0.05 : 0.09 }));
            if (idx === 0 && x2 - x1 > 22) bands.appendChild(lab((x1 + x2) / 2, 11, { sa: "SA", civ: "CIV", er: "ÉR", elr: "ÉL", riv: "RIV", rr: "RR", dia: "D" }[p.id], cols[p.id], 10.5, "middle"));
          });
        });
      });
      // valve events on the pressure strip
      [[m.tS1, "B1", "FM"], [m.tAo, "", "OA"], [m.tS2, "B2", "FA"], [m.tMo, "", "OM"]].forEach(function (e) {
        var sx = e[0] >= d0 ? e[0] : e[0] + T, x = xOf(sx);
        marks.appendChild(s("line", { x1: x, x2: x, y1: 128, y2: 308, stroke: "#FFFFFF", "stroke-width": 1, "stroke-dasharray": "2 4", opacity: 0.35 }));
        marks.appendChild(lab(x, 322, e[2], "#CFE0FF", 10.5, "middle"));
        if (e[1]) marks.appendChild(lab(x, 424, e[1], "#DDE6FA", 11, "middle"));
      });
      marks.appendChild(lab(X0 + WW, 496, "durée du cycle : " + MED.fmt(T, 2) + " s  ·  FM fermeture mitrale · OA ouverture aortique · FA fermeture aortique · OM ouverture mitrale", "#6C7BA3", 10, "end"));
    };
    api.setCursor = function (m, t) {
      var sx = t >= m.T + api.d0 ? t - m.T : t, x = api.xOf(sx);
      cursor.setAttribute("x1", x); cursor.setAttribute("x2", x);
      document.getElementById("wclipr").setAttribute("width", Math.max(0, x - X0));
      var prs = function (p) { return STRIP.prs.y1 - clamp(p, 0, 200) / 140 * 180; };
      dotEls.ao.setAttribute("cx", x); dotEls.ao.setAttribute("cy", prs(m.pao(t)));
      dotEls.lv.setAttribute("cx", x); dotEls.lv.setAttribute("cy", prs(m.plv(t)));
      dotEls.la.setAttribute("cx", x); dotEls.la.setAttribute("cy", prs(m.pla(t)));
      dotEls.vol.setAttribute("cx", x); dotEls.vol.setAttribute("cy", STRIP.vol.y1 - (m.vol(t) - 40) / 100 * 80);
    };
    api.toTime = function (clientX) {
      var r = svg.getBoundingClientRect(), px = (clientX - r.left) / r.width * GW;
      var f = clamp((px - X0) / WW, 0, 0.9999), sx = api.d0 + f * api.T; return sx < 0 ? sx + api.T : sx;
    };
    return api;
  }

  // ---------------------------------------------------------------------------
  MED.registerLab({
    id: "coeur",
    sub: "Un cœur qui bat, relié point par point au diagramme de Wiggers. Change la fréquence, choisis une pathologie, clique sur le diagramme pour te placer où tu veux.",
    mount: function (root, ctx) {
      var HR = 75, cond = "normal", m = model(HR, cond), heart = buildHeart(), graph = buildGraph(), frac = 0, showLabels = true;
      var heartHost = h("div", { style: { flex: "1 1 300px", minWidth: 0, position: "relative" } }, heart.svg);
      var stage = h("div", { class: "stage", style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "stretch" } },
        heartHost, h("div", { style: { flex: "1.5 1 380px", minWidth: 0 } }, graph.svg));
      var phaseName = h("p", { class: "phase" }), phaseText = h("p"), condText = h("p", { style: { color: "var(--accent)", fontWeight: 600 } });
      var kv = {}, dl = h("dl", { class: "kv" });
      [["Phase", "phase"], ["Pression VG", "plv"], ["Pression aorte", "pao"], ["Pression OG", "pla"], ["Volume VG", "vol"], ["Valve mitrale", "mit"], ["Valve aortique", "aor"]].forEach(function (r) {
        var dd = h("dd"); kv[r[1]] = dd; if (r[1] !== "phase") { dl.appendChild(h("dt", null, r[0])); dl.appendChild(dd); }
      });
      var sums = h("dl", { class: "kv" }); var sk = {};
      [["VTD", "edv"], ["VTS", "esv"], ["VES utile", "sv"], ["FE", "ef"], ["Débit cardiaque", "co"], ["Systole / diastole", "sd"]].forEach(function (r) { var dd = h("dd"); sk[r[1]] = dd; sums.appendChild(h("dt", null, r[0])); sums.appendChild(dd); });
      var live = h("div", { class: "panel live" }, h("h3", null, "En ce moment"), phaseName, phaseText, condText, dl);
      var stepsBox = h("div", { class: "steps", role: "group", "aria-label": "Aller à une phase" });
      var stepBtns = [];
      function renderSteps() {
        MED.clear(stepsBox); stepBtns = [];
        m.phases.forEach(function (p) {
          if (p.b - p.a < 0.004) return;
          var b = h("button", { type: "button", class: "step", "aria-pressed": "false" }, p.n);
          b.onclick = function () { clock.pause(); setPhase((p.a + Math.min(0.01, (p.b - p.a) / 2)) % m.T); };
          b.dataset.id = p.id; stepsBox.appendChild(b); stepBtns.push(b);
        });
      }
      var curPhase = null;
      function phaseAt(t) {
        var best = null;
        m.phases.forEach(function (p) {
          if (p.id === "er" || p.id === "elr") { if (t >= p.a && t < p.b) best = p; return; }
          if (p.id === "sa") { if (t >= p.a) best = p; return; }
          if (t >= p.a && t < p.b) best = p;
        });
        return best || m.phases[1];
      }
      var clock = new MED.Clock(function (tt, dt) { frame(tt, dt); }, { speed: 0.5 });
      function frame(tt, dt) {
        var t = ((tt % m.T) + m.T) % m.T; frac = t / m.T;
        heart.update(m, t, clock.playing ? (dt == null ? 0.016 : dt) : 0);
        graph.setCursor(m, t);
        if (h3) { var tA = m.tAt != null ? m.tAt : m.T - 0.12; h3.update({ lv: clamp01((m.vol(t) - m.ESV) / Math.max(1, m.EDV - m.ESV)), at: t >= tA ? Math.sin(Math.PI * (t - tA) / Math.max(0.01, m.T - tA)) : 0, la: clamp01((m.pla(t) - 4) / 10), ao: clamp01((m.pao(t) - 80) / 40) }); }
        var p = phaseAt(t);
        if (!curPhase || curPhase.id !== p.id) {
          curPhase = p; phaseName.textContent = p.n; phaseText.textContent = TEXT[p.id];
          stepBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.id === p.id ? "true" : "false"); });
        }
        kv.plv.textContent = MED.fmt(m.plv(t), 0) + " mmHg"; kv.pao.textContent = MED.fmt(m.pao(t), 0) + " mmHg"; kv.pla.textContent = MED.fmt(m.pla(t), 0) + " mmHg";
        kv.vol.textContent = MED.fmt(m.vol(t), 0) + " mL"; kv.mit.textContent = m.mitral(t) > 0.5 ? "ouverte" : "fermée"; kv.aor.textContent = m.aortic(t) > 0.5 ? "ouverte" : "fermée";
      }
      function setPhase(t) { clock.t = t; clock.onTick(clock.t, 0); }
      function rebuild() {
        m = model(HR, cond);
        graph.layout(m); renderSteps(); curPhase = null; heart.flush();
        sk.edv.textContent = MED.fmt(m.EDV, 0) + " mL"; sk.esv.textContent = MED.fmt(m.ESV, 0) + " mL"; sk.sv.textContent = MED.fmt(m.SVf, 0) + " mL";
        sk.ef.textContent = MED.fmt(m.EF * 100, 0) + " %"; sk.co.textContent = MED.fmt(m.CO, 1) + " L/min";
        var sys = m.tMo, dia = m.T - m.tMo; sk.sd.textContent = MED.fmt(sys * 1000, 0) + " / " + MED.fmt(dia * 1000, 0) + " ms";
        condText.textContent = COND[cond].t;
        clock.t = frac * m.T; clock.onTick(clock.t, 0);
      }
      var hrR = MED.range({ label: "Fréquence cardiaque", min: 40, max: 150, step: 1, value: HR, unit: "bpm", onInput: function (v) { HR = v; rebuild(); } });
      var lblBtn = h("button", { type: "button", class: "ib", "aria-pressed": "true" }, "Noms");
      lblBtn.onclick = function () { showLabels = !showLabels; lblBtn.setAttribute("aria-pressed", showLabels ? "true" : "false"); heart.labels.style.display = showLabels ? "" : "none"; };
      var h3 = null, h3Busy = false, cutR = null;
      function clamp01(x) { return Math.max(0, Math.min(1, x)); }
      var v3Btn = h("button", { type: "button", class: "ib", "aria-pressed": "false" }, "Vue 3D");
      v3Btn.onclick = function () {
        if (h3Busy) return;
        if (h3) { h3.destroy(); h3 = null; heartHost.removeChild(heartHost.lastChild); heart.svg.style.display = ""; v3Btn.setAttribute("aria-pressed", "false"); cutR.style.display = "none"; lblBtn.style.display = ""; return; }
        h3Busy = true; v3Btn.textContent = "Chargement…";
        MED.heart3d.load().then(function (api) {
          var box = h("div", { style: { position: "absolute", inset: "0", minHeight: "300px" } });
          var hh = Math.max(300, heart.svg.getBoundingClientRect().height);
          heartHost.style.minHeight = hh + "px"; heart.svg.style.display = "none"; heartHost.appendChild(box);
          h3 = api.create(box); h3.setCut(cutR.get() / 100); frame(clock.t, 0);
          v3Btn.setAttribute("aria-pressed", "true"); v3Btn.textContent = "Vue 3D"; cutR.style.display = ""; lblBtn.style.display = "none"; h3Busy = false;
        }).catch(function () { v3Btn.textContent = "Vue 3D indisponible"; h3Busy = false; });
      };
      cutR = MED.range({ label: "Coupe du cœur (3D)", min: 0, max: 100, step: 1, value: 0, unit: "%", onInput: function (v) { if (h3) h3.setCut(v / 100); } }); cutR.style.display = "none";
      var controls = MED.controls({ clock: clock, stepSize: 0.04, speeds: [0.1, 0.25, 0.5, 1], extra: h("span", { style: { display: "inline-flex", gap: "6px" } }, lblBtn, v3Btn) });
      var condBox = h("div", { class: "chips", role: "group", "aria-label": "Condition" }, h("span", { class: "lbl" }, "Cas"));
      Object.keys(COND).forEach(function (k) {
        var b = h("button", { type: "button", class: "chip", "aria-pressed": k === cond ? "true" : "false" }, COND[k].n);
        b.onclick = function () { cond = k;[].forEach.call(condBox.querySelectorAll(".chip"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); rebuild(); };
        condBox.appendChild(b);
      });
      var left = h("div", null, stage, controls, h("div", { class: "params" }, hrR, cutR), h("div", { style: { marginTop: "10px" } }, condBox));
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
          h("li", null, "Les valves sont passives : elles s'ouvrent quand la pression en amont dépasse celle en aval."),
          h("li", null, h("b", null, "B1"), " = fermeture mitrale et tricuspide. ", h("b", null, "B2"), " = fermeture aortique et pulmonaire."),
          h("li", null, "VES = VTD − VTS ≈ 70 mL ; FE = VES / VTD (normale ≥ 55 %) ; débit = FC × VES ≈ 5 L/min."),
          h("li", null, "Quand la fréquence monte, c'est la diastole qui raccourcit : le remplissage devient limitant.")),
        h("div", { class: "mnemo" }, "Chaque phase se lit dans l'état des valves : 4 fermées (CIV), aortique ouverte (éjection), 4 fermées (RIV), mitrale ouverte (remplissage)."),
        h("h3", { style: { marginTop: "12px" } }, "Chiffres du cycle"), sums);
      var side = h("div", { class: "side" }, live, stepsBox, qHost, recall);
      root.appendChild(left); root.appendChild(side);
      // scrubbing: press or drag on the diagram
      var drag = false;
      function scrub(e) { clock.pause(); setPhase(graph.toTime(e.clientX)); }
      graph.svg.addEventListener("pointerdown", function (e) { drag = true; graph.svg.setPointerCapture && graph.svg.setPointerCapture(e.pointerId); scrub(e); });
      graph.svg.addEventListener("pointermove", function (e) { if (drag) scrub(e); });
      graph.svg.addEventListener("pointerup", function () { drag = false; });
      graph.svg.addEventListener("pointercancel", function () { drag = false; });
      graph.svg.style.cursor = "ew-resize";
      rebuild();
      if (!MED.reduced()) clock.play(); else { setPhase(0.3); }
      return { destroy: function () { clock.destroy(); if (h3) { h3.destroy(); h3 = null; } } };
    }
  });
})();
