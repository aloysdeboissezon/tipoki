// Médecine: shared helpers (DOM, SVG, animation clock, controls, small stores).
// No dependency, no build step. Every lab file registers itself with MED.registerLab().
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var MED = (window.MED = window.MED || {});
  MED.labs = {};
  MED.pending = {};

  // ---- DOM ----------------------------------------------------------------
  function setAttrs(n, a) {
    if (!a) return n;
    for (var k in a) {
      var v = a[k];
      if (v == null || v === false) continue;
      if (k === "class") n.setAttribute("class", v);
      else if (k === "style" && typeof v === "object") { for (var s in v) n.style[s] = v[s]; }
      else if (k.slice(0, 2) === "on" && typeof v === "function") n.addEventListener(k.slice(2), v);
      else if (k === "text") n.textContent = v;
      else if (k === "html") n.innerHTML = v;   // only ever used with strings written in this repo
      else n.setAttribute(k, v === true ? "" : v);
    }
    return n;
  }
  function add(n, kids) {
    for (var i = 0; i < kids.length; i++) {
      var c = kids[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) add(n, c);
      else n.appendChild(typeof c === "object" ? c : document.createTextNode(String(c)));
    }
    return n;
  }
  MED.h = function (tag, attrs) { return add(setAttrs(document.createElement(tag), attrs), [].slice.call(arguments, 2)); };
  MED.s = function (tag, attrs) { return add(setAttrs(document.createElementNS(NS, tag), attrs), [].slice.call(arguments, 2)); };
  MED.$ = function (sel, root) { return (root || document).querySelector(sel); };
  MED.clear = function (n) { while (n.firstChild) n.removeChild(n.firstChild); return n; };
  // build an SVG fragment from a string we wrote ourselves
  MED.svgFrom = function (str) {
    var d = new DOMParser().parseFromString('<svg xmlns="' + NS + '">' + str + "</svg>", "image/svg+xml");
    var g = document.createElementNS(NS, "g");
    while (d.documentElement.firstChild) g.appendChild(document.importNode(d.documentElement.firstChild, true));
    return g;
  };

  // ---- math ---------------------------------------------------------------
  MED.clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  MED.lerp = function (a, b, t) { return a + (b - a) * t; };
  MED.smooth = function (t) { t = MED.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  MED.ease = function (t) { t = MED.clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  MED.fmt = function (x, d) { return (Math.round(x * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).toLocaleString("fr-FR", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  MED.reduced = function () { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };


  // ---- curves -------------------------------------------------------------
  // monotone cubic interpolation through [x,y] points (no overshoot between points); returns f(x)
  MED.pchip = function (pts) {
    var xs = [], ys = [];
    pts.forEach(function (p) { if (!xs.length || p[0] > xs[xs.length - 1] + 1e-6) { xs.push(p[0]); ys.push(p[1]); } });
    var n = xs.length, d = [], m = [], i;
    if (n < 2) return function () { return ys[0] || 0; };
    for (i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      var a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { var t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    return function (x) {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      var lo = 0, hi = n - 1;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (xs[mid] <= x) lo = mid; else hi = mid; }
      var h = xs[hi] - xs[lo], t = (x - xs[lo]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[lo] + (t3 - 2 * t2 + t) * h * m[lo] + (-2 * t3 + 3 * t2) * ys[hi] + (t3 - t2) * h * m[hi];
    };
  };
  // closed smooth path through points (Catmull-Rom converted to Bézier)
  MED.smoothClosed = function (P) {
    var n = P.length, d = "M" + P[0][0] + " " + P[0][1];
    for (var i = 0; i < n; i++) {
      var p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      d += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0] + " " + p2[1];
    }
    return d + "Z";
  };
  MED.ellipsePts = function (cx, cy, rx, ry, n) {
    var P = []; n = n || 10;
    for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2; P.push([+(cx + rx * Math.cos(a)).toFixed(1), +(cy + ry * Math.sin(a)).toFixed(1)]); }
    return P;
  };
  MED.gauss = function (x, c, w, a) { var z = (x - c) / w; return a * Math.exp(-z * z); };

  // ---- storage ------------------------------------------------------------
  MED.store = {
    get: function (k, d) { try { var v = localStorage.getItem("med-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("med-" + k, JSON.stringify(v)); } catch (e) {} }
  };

  // ---- animation clock ----------------------------------------------------
  // t is in "lab seconds" (already multiplied by speed). Pauses by itself when the tab is hidden.
  MED.Clock = function (onTick, opts) {
    opts = opts || {};
    var c = this, raf = 0, last = 0;
    c.t = 0; c.speed = opts.speed || 1; c.playing = false; c.onTick = onTick; c.listeners = [];
    function frame(now) {
      raf = 0;
      if (!c.playing) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      c.t += dt * c.speed;
      c.onTick(c.t, dt * c.speed);
      raf = requestAnimationFrame(frame);
    }
    c.play = function () { if (c.playing) return; c.playing = true; last = performance.now(); raf = requestAnimationFrame(frame); c.emit(); };
    c.pause = function () { c.playing = false; if (raf) cancelAnimationFrame(raf); raf = 0; c.emit(); };
    c.toggle = function () { c.playing ? c.pause() : c.play(); };
    c.seek = function (t) { c.t = t; c.onTick(c.t, 0); };
    c.step = function (dt) { c.t += dt; c.onTick(c.t, dt); };
    c.emit = function () { c.listeners.forEach(function (f) { f(c.playing); }); };
    c.destroy = function () { c.playing = false; if (raf) cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", vis); c.listeners = []; };
    var wasPlaying = false;
    function vis() { if (document.hidden) { wasPlaying = c.playing; if (c.playing) c.pause(); } else if (wasPlaying) { wasPlaying = false; c.play(); } }
    document.addEventListener("visibilitychange", vis);
  };

  // ---- UI blocks ----------------------------------------------------------
  var h = MED.h;
  // play/pause, step, restart, speed. opts: {clock, stepSize, onRestart, speeds}
  MED.controls = function (o) {
    var c = o.clock, speeds = o.speeds || [0.25, 0.5, 1, 2];
    var play = h("button", { type: "button", class: "ib", "aria-pressed": "false", "aria-label": "Lecture / pause" }, "▶ Lecture");
    var step = h("button", { type: "button", class: "ib", "aria-label": "Avancer pas à pas", title: "Pas à pas" }, "⏭ Pas");
    var rst = h("button", { type: "button", class: "ib", "aria-label": "Recommencer", title: "Recommencer" }, "↺");
    var sel = h("select", { "aria-label": "Vitesse", class: "ib" });
    speeds.forEach(function (s) { sel.appendChild(h("option", { value: s, selected: s === (c.speed || 1) }, "× " + s)); });
    function sync(p) { play.setAttribute("aria-pressed", p ? "true" : "false"); play.textContent = p ? "⏸ Pause" : "▶ Lecture"; }
    c.listeners.push(sync); sync(c.playing);
    play.onclick = function () { c.toggle(); };
    step.onclick = function () { c.pause(); c.step(o.stepSize || 0.05); };
    rst.onclick = function () { c.seek(0); if (o.onRestart) o.onRestart(); };
    sel.onchange = function () { c.speed = parseFloat(sel.value); };
    return h("div", { class: "ctrl" }, play, step, rst, h("span", { class: "sp" }, "Vitesse ", sel), o.extra || null);
  };

  // labelled slider. o: {label, min, max, step, value, unit, digits, onInput}
  MED.range = function (o) {
    var id = "r" + Math.random().toString(36).slice(2, 8);
    var out = h("output", { for: id }), inp = h("input", { type: "range", id: id, min: o.min, max: o.max, step: o.step || 1, value: o.value });
    function upd() { out.textContent = MED.fmt(parseFloat(inp.value), o.digits || 0) + (o.unit ? " " + o.unit : ""); }
    inp.oninput = function () { upd(); o.onInput(parseFloat(inp.value)); };
    upd();
    var box = h("div", { class: "rng" }, h("label", { for: id }, h("span", null, o.label), out), inp);
    box.set = function (v) { inp.value = v; upd(); };
    box.get = function () { return parseFloat(inp.value); };
    return box;
  };

  // "predict then see": a single question inside a lab. q: {q, o:[...], a:index, e}
  MED.predict = function (q, onAnswer) {
    var box = h("div", { class: "panel predict" }), done = false;
    box.appendChild(h("h3", null, "Prédis, puis vérifie"));
    box.appendChild(h("p", { class: "q" }, q.q));
    var expl = h("div", { class: "expl", hidden: true });
    var btns = q.o.map(function (t, i) {
      var b = h("button", { type: "button", class: "opt" }, t);
      b.onclick = function () {
        if (done) return; done = true;
        btns.forEach(function (x, j) { x.disabled = true; if (j === q.a) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
        expl.hidden = false; expl.textContent = q.e;
        if (onAnswer) onAnswer(i === q.a);
      };
      return b;
    });
    btns.forEach(function (b) { box.appendChild(b); });
    box.appendChild(expl);
    return box;
  };

  // ---- labs registry ------------------------------------------------------
  MED.registerLab = function (def) { MED.labs[def.id] = def; var p = MED.pending[def.id]; if (p) { delete MED.pending[def.id]; p(def); } };
  MED.loadScript = function (src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { rej(new Error("load " + src)); };
      document.head.appendChild(s);
    });
  };
  MED.loadLab = function (id) {
    if (MED.labs[id]) return Promise.resolve(MED.labs[id]);
    return MED.loadScript("/js/med/labs/" + id + ".js?v=1").then(function () {
      if (!MED.labs[id]) throw new Error("lab " + id + " did not register");
      return MED.labs[id];
    });
  };

  // theme button (same key as the app)
  document.addEventListener("DOMContentLoaded", function () {
    var b = document.getElementById("mTheme"); if (!b) return;
    b.onclick = function () {
      var r = document.documentElement, dark = r.getAttribute("data-theme") === "dark" || (!r.getAttribute("data-theme") && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
      var t = dark ? "light" : "dark"; r.setAttribute("data-theme", t);
      try { localStorage.setItem("tpk-theme", t); } catch (e) {}
    };
  });
})();
