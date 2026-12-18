// Cœur 3D temps réel (Three.js r147, version UMD servie par jsDelivr). Modèle procédural : pas de scan médical.
// MED.heart3d.load() -> Promise<{ create(container) }> ; create() renvoie { update(state), setCut(v), setSpin(b), resize(), destroy() }
(function () {
  "use strict";
  var MED = (window.MED = window.MED || {});
  var CDN = "https://cdn.jsdelivr.net/npm/three@0.147.0/";
  var loading = null;

  MED.heart3d = {
    load: function () {
      if (loading) return loading;
      loading = MED.loadScript(CDN + "build/three.min.js").then(function () {
        return MED.loadScript(CDN + "examples/js/controls/OrbitControls.js");
      }).then(function () { return { create: create }; });
      loading.catch(function () { loading = null; });
      return loading;
    }
  };

  // ---- bruit ----------------------------------------------------------------
  function hash3(x, y, z) { var n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); }
  function vnoise(x, y, z) {
    var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
    function sm(t) { return t * t * (3 - 2 * t); }
    var u = sm(xf), v = sm(yf), w = sm(zf);
    function L(a, b, t) { return a + (b - a) * t; }
    return L(L(L(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), L(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
      L(L(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), L(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v), w);
  }
  function fbm(x, y, z) { return vnoise(x, y, z) * 0.55 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.15; }

  function create(container) {
    var T = window.THREE; if (T.ColorManagement) T.ColorManagement.legacyMode = false;
    var W = container.clientWidth || 520, Hh = container.clientHeight || 420;
    var renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, Hh);
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
    renderer.localClippingEnabled = true;
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:none;cursor:grab";
    renderer.domElement.setAttribute("role", "img"); renderer.domElement.setAttribute("aria-label", "Modèle 3D du cœur, que l'on peut faire tourner");
    container.appendChild(renderer.domElement);
    var scene = new T.Scene(), camera = new T.PerspectiveCamera(32, W / Hh, 0.1, 50);
    camera.position.set(1.4, 0.7, 8.0);
    var controls = new T.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false; controls.minDistance = 4.5; controls.maxDistance = 14;
    controls.autoRotate = true; controls.autoRotateSpeed = 0.9; controls.target.set(0, 0.15, 0);
    var stopRot = function () { controls.autoRotate = false; }; renderer.domElement.addEventListener("pointerdown", stopRot);

    // ---- environnement pour les reflets (petit studio) ----
    var envScene = new T.Scene();
    envScene.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ color: 0x1a2236, side: T.BackSide })));
    [[0, 9, 4, 0xfff1e0, 14], [-9, 2, 3, 0xcfe0ff, 6], [8, 1, -4, 0xffd7c0, 5], [0, -7, 2, 0x5a6aa0, 3]].forEach(function (L) {
      var m = new T.Mesh(new T.PlaneGeometry(L[4], L[4] * 0.6), new T.MeshBasicMaterial({ color: new T.Color(L[3]).multiplyScalar(0.9), side: T.DoubleSide }));
      m.position.set(L[0], L[1], L[2]); m.lookAt(0, 0, 0); envScene.add(m);
    });
    var pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, 0.04).texture; pm.dispose();
    scene.add(new T.HemisphereLight(0xbfd0ff, 0x3a1218, 0.2));
    var key = new T.DirectionalLight(0xfff0e0, 1.0); key.position.set(-3, 5, 5); scene.add(key);
    var rim = new T.DirectionalLight(0x8fb4ff, 0.8); rim.position.set(4, 2, -5); scene.add(rim);

    // ---- texture de bosselage (fibres + grain) ----
    var cv = document.createElement("canvas"); cv.width = cv.height = 256; var cx = cv.getContext("2d"), img = cx.createImageData(256, 256);
    for (var yy = 0; yy < 256; yy++) for (var xx = 0; xx < 256; xx++) {
      var n = fbm(xx / 18, yy / 18, 3.3) * 0.65 + fbm(xx / 5, yy / 40, 9.1) * 0.35, g = Math.max(0, Math.min(255, n * 255)), i4 = (yy * 256 + xx) * 4;
      img.data[i4] = img.data[i4 + 1] = img.data[i4 + 2] = g; img.data[i4 + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    var bump = new T.CanvasTexture(cv); bump.wrapS = bump.wrapT = T.RepeatWrapping; bump.repeat.set(2, 2);

    var clip = new T.Plane(new T.Vector3(0, 0, -1), 5); // coupe frontale ; constante > extension = pas de coupe
    function mat(color, extra) {
      var o = { color: color, roughness: 0.42, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.32, bumpMap: bump, bumpScale: 0.35, emissive: 0x240509, emissiveIntensity: 1, side: T.DoubleSide, clippingPlanes: [clip], clipShadows: false, sheen: 0.2, sheenColor: new T.Color(0xff6a70), sheenRoughness: 0.6 };
      for (var k in extra) o[k] = extra[k];
      return new T.MeshPhysicalMaterial(o);
    }
    function smoothSeams(g) {
      g.computeVertexNormals();
      var pos = g.attributes.position, nor = g.attributes.normal, map = {}, i, key;
      for (i = 0; i < pos.count; i++) { key = pos.getX(i).toFixed(4) + "|" + pos.getY(i).toFixed(4) + "|" + pos.getZ(i).toFixed(4); (map[key] = map[key] || []).push(i); }
      for (key in map) { var L = map[key]; if (L.length < 2) continue; var nx = 0, ny = 0, nz = 0; L.forEach(function (j) { nx += nor.getX(j); ny += nor.getY(j); nz += nor.getZ(j); }); var l = Math.hypot(nx, ny, nz) || 1; L.forEach(function (j) { nor.setXYZ(j, nx / l, ny / l, nz / l); }); }
    }
    // ellipsoïde organique : rayons, effet de pointe (apex), amplitude du bruit, graine
    function blob(rx, ry, rz, taper, amp, seed) {
      var g = new T.SphereGeometry(1, 96, 64), p = g.attributes.position, v = new T.Vector3();
      for (var i = 0; i < p.count; i++) {
        v.fromBufferGeometry ? 0 : 0; v.set(p.getX(i), p.getY(i), p.getZ(i));
        var n = (fbm(v.x * 1.8 + seed, v.y * 1.8, v.z * 1.8) - 0.5) * 2 * amp, f = 1 + n;
        var t = v.y < 0 ? Math.pow(-v.y, 1.4) : 0, ts = 1 - taper * t;
        p.setXYZ(i, v.x * rx * f * ts, v.y * ry * f, v.z * rz * f * ts);
      }
      smoothSeams(g); return g;
    }
    function tube(pts, r, seg, mid) {
      var c = new T.CatmullRomCurve3(pts.map(function (a) { return new T.Vector3(a[0], a[1], a[2]); }), false, "centripetal");
      var g = new T.TubeGeometry(c, seg || 64, r, 28, false);
      var p = g.attributes.position, v = new T.Vector3();
      for (var i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)); var d = (fbm(v.x * 5, v.y * 5, v.z * 5) - 0.5) * 0.012; var cp = c.getPointAt(Math.min(1, Math.floor(i / 29) / (seg || 64))); var dir = v.clone().sub(cp).normalize(); p.setXYZ(i, v.x + dir.x * d, v.y + dir.y * d, v.z + dir.z * d); }
      smoothSeams(g); return { geo: g, curve: c };
    }
    var heart = new T.Group(); scene.add(heart); heart.rotation.set(0.06, 0, -0.08);
    function add(g, m, x, y, z, rx, ry, rz) { var mesh = new T.Mesh(g, m); mesh.position.set(x, y, z); mesh.rotation.set(rx || 0, ry || 0, rz || 0); heart.add(mesh); return mesh; }
    var mMus = mat(0x8f1f2b), mRV = mat(0x9a262f, { bumpScale: 0.3 }), mAt = mat(0x7d2540, { roughness: 0.5 }), mAo = mat(0xb83a33, { roughness: 0.38, bumpScale: 0.06 }), mPa = mat(0x3f58b0, { roughness: 0.4, bumpScale: 0.06, emissive: 0x070b25 }), mVe = mat(0x3d4496, { roughness: 0.45, bumpScale: 0.06, emissive: 0x070b25 }), mPv = mat(0xa83a44, { roughness: 0.42, bumpScale: 0.06 }), mCor = mat(0xe02020, { roughness: 0.3, bumpScale: 0.05, clearcoat: 0.9 }), mFat = mat(0xd2a95a, { roughness: 0.55, bumpScale: 0.6, emissive: 0x1f1300, sheen: 0.2 });
    var lv = add(blob(0.78, 1.18, 0.66, 0.55, 0.05, 1.3), mMus, 0.34, -0.3, -0.12, 0, 0, 0.42);
    var rv = add(blob(0.62, 0.98, 0.46, 0.5, 0.05, 7.7), mRV, -0.38, -0.28, 0.4, 0, 0, -0.18);
    var ra = add(blob(0.42, 0.58, 0.4, 0, 0.06, 4.1), mAt, -0.92, 0.3, -0.05);
    var raa = add(blob(0.26, 0.34, 0.15, 0.4, 0.08, 2.5), mAt, -0.46, 0.85, 0.42, 0, 0, 0.9);
    var la = add(blob(0.56, 0.38, 0.42, 0, 0.06, 5.9), mAt, 0.38, 0.72, -0.52);
    var laa = add(blob(0.24, 0.32, 0.14, 0.4, 0.08, 6.1), mAt, 0.84, 0.62, 0.12, 0, 0, -0.9);
    // gros vaisseaux
    var aorta = add(tube([[0.05, 0.4, 0.02], [0.06, 0.95, 0.0], [0.1, 1.38, -0.08], [0.38, 1.62, -0.25], [0.72, 1.4, -0.45], [0.78, 0.9, -0.55], [0.8, 0.1, -0.6], [0.8, -0.7, -0.55]], 0.2, 90).geo, mAo, 0, 0, 0);
    add(new T.SphereGeometry(0.27, 40, 28), mAo, 0.05, 0.42, 0.0);
    [[[0.08, 1.52, -0.1], [0.0, 1.95, -0.02]], [[0.28, 1.62, -0.2], [0.3, 2.0, -0.2]], [[0.52, 1.56, -0.34], [0.62, 1.92, -0.35]]].forEach(function (b, i) { add(tube(b, 0.075 - i * 0.008, 24).geo, mAo, 0, 0, 0); });
    var pt = add(tube([[-0.16, 0.7, 0.42], [-0.12, 1.05, 0.3], [-0.05, 1.35, 0.05]], 0.19, 40).geo, mPa, 0, 0, 0);
    add(tube([[-0.05, 1.35, 0.05], [-0.5, 1.5, -0.1], [-1.1, 1.4, -0.3]], 0.13, 40).geo, mPa, 0, 0, 0);
    add(tube([[-0.05, 1.35, 0.05], [0.55, 1.42, -0.2], [1.2, 1.3, -0.5]], 0.13, 40).geo, mPa, 0, 0, 0);
    add(tube([[-1.0, 0.7, -0.08], [-1.02, 1.3, -0.1], [-1.0, 2.0, -0.14]], 0.17, 40).geo, mVe, 0, 0, 0);
    add(tube([[-0.95, -0.15, -0.1], [-0.95, -0.75, -0.14], [-0.9, -1.5, -0.2]], 0.2, 40).geo, mVe, 0, 0, 0);
    [[[0.2, 0.8, -0.7], [0.9, 1.0, -0.9], [1.55, 1.1, -0.95]], [[0.25, 0.6, -0.72], [0.95, 0.5, -0.9], [1.6, 0.5, -1.0]], [[0.0, 0.8, -0.7], [-0.5, 0.9, -0.95], [-1.0, 1.0, -1.0]], [[0.0, 0.62, -0.72], [-0.55, 0.55, -0.95], [-1.05, 0.5, -1.0]]].forEach(function (pv) { add(tube(pv, 0.1, 30).geo, mPv, 0, 0, 0); });
    // coronaires collées à la surface : on lance des rayons sur les ventricules
    heart.updateMatrixWorld(true);
    var ray = new T.Raycaster();
    function snap(p, off) {
      var wp = new T.Vector3(p[0] * 3, p[1] * 0.4, p[2] * 3 + 3.2); var dir = new T.Vector3(p[0], p[1], p[2]).sub(wp).normalize();
      var o = new T.Vector3(p[0], p[1], p[2]).sub(dir.clone().multiplyScalar(-0)); o = new T.Vector3(p[0], p[1], p[2] + 2.5); ray.set(o, new T.Vector3(0, 0, -1)); ray.far = 6;
      var hit = ray.intersectObjects([lv, rv], false)[0];
      if (!hit) return p;
      var n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      return [hit.point.x + n.x * off, hit.point.y + n.y * off, hit.point.z + n.z * off];
    }
    function coronary(pts, r) { var sp = pts.map(function (p) { return snap(p, 0.012); }); add(tube(sp, r, 70).geo, mCor, 0, 0, 0); }
    coronary([[-0.05, 0.62, 0.45], [0.1, 0.35, 0.5], [0.26, -0.1, 0.55], [0.42, -0.55, 0.45], [0.55, -1.0, 0.3]], 0.034);   // IVA
    coronary([[0.02, 0.62, 0.35], [0.5, 0.55, 0.2], [0.85, 0.15, 0.0], [0.95, -0.35, 0.0]], 0.03);                              // circonflexe (vue de face approximative)
    coronary([[-0.4, 0.75, 0.35], [-0.78, 0.55, 0.3], [-0.9, 0.0, 0.3], [-0.78, -0.55, 0.3]], 0.032);                           // coronaire droite
    // graisse dans les sillons
    [[[-0.05, 0.62, 0.5], [0.12, 0.2, 0.62], [0.3, -0.3, 0.62], [0.5, -0.8, 0.45]], [[-0.85, 0.2, 0.42], [-0.9, -0.3, 0.38], [-0.7, -0.8, 0.3]]].forEach(function (pts) { var sp = pts.map(function (p) { return snap(p, 0.03); }); add(tube(sp, 0.055, 50).geo, mFat, 0, 0, 0); });
    // apex : léger repère pour la torsion
    var base = { lv: lv.scale.clone(), rv: rv.scale.clone(), ra: ra.scale.clone(), la: la.scale.clone(), lvPos: lv.position.clone(), rvPos: rv.position.clone() };
    var st = { lv: 1, at: 0, la: 0.5, ao: 0 }, run = true, raf = 0, last = performance.now(), t0 = last;
    function render(now) {
      raf = requestAnimationFrame(render);
      if (!run || document.hidden) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var f = st.lv, sq = 0.86 + 0.14 * f;
      lv.scale.set(base.lv.x * sq, base.lv.y * (0.93 + 0.07 * f), base.lv.z * sq);
      lv.position.y = base.lvPos.y + (1 - f) * 0.06; lv.rotation.y = (1 - f) * 0.07;
      rv.scale.set(base.rv.x * (0.9 + 0.1 * f), base.rv.y * (0.95 + 0.05 * f), base.rv.z * (0.9 + 0.1 * f)); rv.rotation.y = (1 - f) * 0.05;
      var a = 1 - 0.07 * st.at; ra.scale.set(base.ra.x * a, base.ra.y * a, base.ra.z * a);
      var b = 0.93 + 0.1 * st.la - 0.06 * st.at; la.scale.set(base.la.x * b, base.la.y * b, base.la.z * b);
      mAo.emissiveIntensity = 1 + 3 * st.ao; mAo.emissive.setRGB(0.14 * st.ao, 0.02 * st.ao, 0.01 * st.ao);
      controls.update(); renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(render);
    var ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(function () { resize(); }) : null; if (ro) ro.observe(container);
    function resize() { var w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    return {
      el: renderer.domElement,
      update: function (s) { st.lv = s.lv; st.at = s.at; st.la = s.la; st.ao = s.ao; },
      setCut: function (v) { clip.constant = v <= 0 ? 5 : 1.1 - 1.9 * v; },   // 0 = pas de coupe ; 1 = coupe profonde
      setSpin: function (b) { controls.autoRotate = !!b; },
      resize: resize,
      renderNow: function () { controls.update(); renderer.render(scene, camera); },
      destroy: function () { run = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); controls.dispose(); renderer.dispose(); if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement); }
    };
  }
})();
