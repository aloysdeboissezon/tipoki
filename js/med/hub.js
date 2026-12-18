// Médecine: hub page, lab page shell and the hash router.  #/  #/lab/<id>  #/outils  #/concours
(function () {
  "use strict";
  var MED = window.MED, h = MED.h, s = MED.s;
  var app = document.getElementById("app");
  var current = null;   // {destroy}

  function teardown() { if (current && current.destroy) { try { current.destroy(); } catch (e) {} } current = null; }
  function setNav(k) {
    [].forEach.call(document.querySelectorAll(".mnav a"), function (a) { if (a.dataset.nav === k) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }
  function title(t) { document.title = t + " | qwebbo Médecine"; }
  function focusMain() { try { app.focus({ preventScroll: true }); } catch (e) {} }

  // ---- hero monitor: a scrolling ECG -------------------------------------
  function heroMonitor() {
    var W = 520, H = 300, N = 260, path = s("path", { fill: "none", stroke: "#3DF2A4", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", style: { filter: "drop-shadow(0 0 5px #3DF2A4)" } });
    var bpmT = s("text", { x: 24, y: 52, fill: "#3DF2A4", "font-size": 40, "font-weight": 700 }, "72");
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Tracé d'électrocardiogramme animé" },
      s("rect", { width: W, height: H, fill: "#0B1220" }),
      s("path", { d: "M0 60H520M0 120H520M0 180H520M0 240H520M65 0V300M130 0V300M195 0V300M260 0V300M325 0V300M390 0V300M455 0V300", stroke: "#1A2742", "stroke-width": 1, fill: "none" }),
      s("text", { x: 24, y: 80, fill: "#7F8DB0", "font-size": 13 }, "FC (bpm)"),
      bpmT, path,
      s("text", { x: 24, y: 280, fill: "#7F8DB0", "font-size": 12 }, "DII · 25 mm/s"));
    // one beat as a function of phase 0..1 (P, QRS, T)
    function beat(p) {
      function g(c, w, a) { return a * Math.exp(-Math.pow((p - c) / w, 2)); }
      return g(0.12, 0.025, 0.12) - g(0.265, 0.008, 0.12) + g(0.285, 0.012, 1) - g(0.305, 0.01, 0.22) + g(0.5, 0.05, 0.22);
    }
    var t0 = performance.now(), alive = true, raf = 0, reduced = MED.reduced();
    function draw(now) {
      var t = (now - t0) / 1000, per = 0.83, d = "";
      for (var i = 0; i < N; i++) {
        var tt = t - (N - i) * 0.012, ph = ((tt % per) + per) % per / per;
        var x = 20 + (i / (N - 1)) * (W - 40), y = 190 - beat(ph) * 110;
        d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      }
      path.setAttribute("d", d);
      if (alive && !reduced) raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
    var box = h("div", { class: "monitor" }, svg);
    box.destroy = function () { alive = false; cancelAnimationFrame(raf); };
    return box;
  }

  // ---- hub ----------------------------------------------------------------
  function renderHub() {
    teardown(); setNav("hub"); title("Laboratoires animés");
    MED.clear(app);
    var mon = heroMonitor();
    var done = MED.store.get("done", {});
    app.appendChild(h("section", { class: "hero" },
      h("div", null,
        h("h1", null, "Comprendre le corps humain, ", h("em", null, "en mouvement"), "."),
        h("p", null, "Chaque cours devient une animation que tu pilotes : tu fais varier les paramètres, tu vois ce qui change, puis tu te testes. Pas de cartes à retourner : de la physiologie qui bouge."),
        h("div", { class: "cta" }, h("a", { class: "btn p", href: "#/lab/coeur" }, "▶ Commencer par le cœur"), h("a", { class: "btn", href: "#/concours" }, "Concours blanc"), h("a", { class: "btn", href: "#/outils" }, "Outils de calcul"))),
      mon));
    current = { destroy: function () { mon.destroy && mon.destroy(); } };

    var chips = h("div", { class: "chips" }, h("span", { class: "lbl" }, "Niveau"));
    var filter = "Tous", grid = h("div", { class: "grid", "aria-live": "polite" });
    ["Tous", "PASS", "DFGSM2", "DFGSM3"].forEach(function (f) {
      var b = h("button", { type: "button", class: "chip", "aria-pressed": f === filter ? "true" : "false" }, f);
      b.onclick = function () { filter = f;[].forEach.call(chips.querySelectorAll(".chip"), function (x) { x.setAttribute("aria-pressed", x.textContent === f ? "true" : "false"); }); draw(); };
      chips.appendChild(b);
    });
    function draw() {
      MED.clear(grid);
      MED.LABS.filter(function (l) { return filter === "Tous" || l.lv.indexOf(filter) >= 0; }).forEach(function (l) {
        var a = h("a", { class: "lcard", href: "#/lab/" + l.id },
          h("span", { class: "thumb", html: l.icon }),
          h("span", { class: "body" }, h("b", null, l.title), h("span", { class: "d" }, l.d),
            h("span", { class: "tags" }, h("span", { class: "tag lv" }, l.lv), l.ue.map(function (u) { return h("span", { class: "tag" }, u); }))),
          done[l.id] ? h("span", { class: "done-dot" }, "✓ fait") : null);
        grid.appendChild(a);
      });
    }
    draw();
    app.appendChild(h("div", { class: "sec" }, h("h2", null, "Laboratoires animés"), h("p", null, MED.LABS.length + " animations interactives")));
    app.appendChild(chips); app.appendChild(grid);

    // course map
    function map(list, lab) {
      return h("div", { class: "ue-map" }, list.map(function (u) {
        var id = lab ? u[1] : u[2], name = lab ? u[0] : u[1], code = lab ? "" : u[0];
        var href = id === "outils" ? "#/outils" : id ? "#/lab/" + id : null;
        var inner = [h("small", null, code || "cours"), h("b", null, name), h("span", { class: "n" }, href ? (id === "outils" ? "→ outils" : "→ animation") : "→ concours")];
        return href ? h("a", { class: "ue", href: href }, inner) : h("a", { class: "ue", href: "#/concours" }, inner);
      }));
    }
    app.appendChild(h("div", { class: "sec" }, h("h2", null, "Où est quoi dans ton programme ?"), h("p", null, "Les 12 UE de la majeure santé du PASS (Université Paris Cité, 2026-2027)")));
    app.appendChild(map(MED.PASS, false));
    app.appendChild(h("div", { class: "sec" }, h("h2", null, "Deuxième année (DFGSM2)")));
    app.appendChild(map(MED.DFGSM2, false));
    app.appendChild(h("p", { class: "note" }, "À partir de la rentrée 2027, le PASS et la L.AS laissent la place à la licence portail santé : les notions de base restent les mêmes, ce sont les modalités d'accès qui changent. Contenu rédigé pour qwebbo à partir des intitulés des programmes publics des facultés de santé ; il complète tes cours, il ne les remplace pas. Pour la rigueur de référence, appuie-toi sur le polycopié de ton université."));
    focusMain();
  }

  // ---- lab page -----------------------------------------------------------
  function renderLab(id) {
    teardown(); setNav("hub");
    var meta = MED.LABS.filter(function (l) { return l.id === id; })[0];
    if (!meta) { return renderHub(); }
    title(meta.title);
    MED.clear(app);
    app.appendChild(h("p", { class: "mload" }, "Chargement de l'animation…"));
    MED.loadLab(id).then(function (lab) {
      if (location.hash.indexOf("#/lab/" + id) !== 0) return;
      MED.clear(app);
      app.appendChild(h("div", { class: "lhead" },
        h("div", null, h("a", { class: "crumb", href: "#/" }, "← Laboratoires"), h("h1", null, meta.title), h("p", { class: "sub" }, lab.sub || meta.d)),
        h("div", { class: "tags" }, h("span", { class: "tag lv" }, meta.lv), meta.ue.map(function (u) { return h("span", { class: "tag" }, u); }))));
      var root = h("div", { class: "lab" });
      app.appendChild(root);
      var inst = lab.mount(root, { done: function () { var d = MED.store.get("done", {}); d[id] = 1; MED.store.set("done", d); } });
      current = inst || {};
      focusMain();
    }).catch(function (e) {
      MED.clear(app);
      app.appendChild(h("div", { class: "panel" }, h("h2", null, "Cette animation n'a pas pu se charger"), h("p", null, "Vérifie ta connexion puis recharge la page."), h("a", { class: "btn", href: "#/" }, "Retour")));
      if (window.console) console.error(e);
    });
  }

  // ---- pages in their own files -------------------------------------------
  function renderModule(name, key) {
    teardown(); setNav(name);
    MED.clear(app); app.appendChild(h("p", { class: "mload" }, "Chargement…"));
    MED.loadScript("/js/med/" + name + ".js?v=1").then(function () {
      if (location.hash.indexOf("#/" + (key || name)) !== 0) return;
      MED.clear(app);
      current = MED.pages[name](app, location.hash.split("/").slice(2)) || {};
      focusMain();
    }).catch(function (e) { MED.clear(app); app.appendChild(h("div", { class: "panel" }, h("h2", null, "Page indisponible"), h("p", null, "Recharge la page."))); if (window.console) console.error(e); });
  }
  MED.pages = MED.pages || {};

  function route() {
    var p = location.hash.replace(/^#\/?/, "").split("/");
    window.scrollTo(0, 0);
    if (p[0] === "lab" && p[1]) renderLab(p[1]);
    else if (p[0] === "outils") renderModule("outils");
    else if (p[0] === "concours") renderModule("concours");
    else renderHub();
  }
  window.addEventListener("hashchange", route);
  route();
})();
