/* Fills the "Common scams explained" strip on the home page from SCAM_GUIDES */
(function () {
  "use strict";
  const esc = (s) => SS.esc(s);
  function renderGuides() {
    const host = document.getElementById("guides-strip");
    const all = window.SCAM_GUIDES && window.SCAM_GUIDES[SS.lang === "it" ? "it" : "en"];
    if (!host || !all) return;
    host.innerHTML = all.slice(0, 8).map((g) => '<a href="' + esc(g.f) + '"><span>' + esc(g.t) + "</span>" + SS.icon("arrow") + "</a>").join("");
  }
  document.addEventListener("DOMContentLoaded", renderGuides);
})();
