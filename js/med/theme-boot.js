// Same theme choice as the app (saved on this device). Runs before the page paints, from a file so the Content-Security-Policy stays strict.
(function () {
  var d = document.documentElement, s = null;
  try { s = localStorage.getItem("tpk-theme"); } catch (e) {}
  if (s === "dark" || s === "light") d.setAttribute("data-theme", s);
})();
