/* Renders the Scam of the week page and the home page banner from SCAM_ALERTS */
(function () {
  "use strict";
  const esc = (s) => SS.esc(s);
  const T = (en) => (SS.tr ? SS.tr(en) : en);
  function alerts() { return (SS.lang === "it" && window.SCAM_ALERTS_IT) || window.SCAM_ALERTS || []; }
  function fmtDate(d) {
    const t = Date.parse(d + "T00:00:00");
    return isNaN(t) ? d : new Date(t).toLocaleDateString(SS.lang === "it" ? "it-IT" : undefined, { day: "numeric", month: "long", year: "numeric" });
  }
  function checkerLink(a) {
    const base = SS.lang === "it" ? "link-checker.html" : "link-checker.html";
    return base + "?msg=" + encodeURIComponent(a.example) + "#message";
  }
  function body(a) {
    return '<div class="alert-cols">' +
      "<div><h4>" + SS.icon("info") + T("How it works") + '</h4><ol class="alert-steps">' + a.how.map((h) => "<li>" + esc(h) + "</li>").join("") + "</ol></div>" +
      "<div><h4>" + SS.icon("message") + T("Example message") + '</h4><div class="msg sms"><div class="bubble">' + esc(a.example) + "</div></div>" +
      '<a class="btn btn-ghost btn-sm" style="margin-top:12px" href="' + esc(checkerLink(a)) + '">' + SS.icon("radar") + T("Test this example in the Scam Checker") + "</a></div></div>" +
      '<div class="alert-cols">' +
      '<div class="flag-box"><h4>' + SS.icon("alert") + T("Red flags") + "</h4><ul>" + a.flags.map((f) => "<li>" + esc(f) + "</li>").join("") + "</ul></div>" +
      '<div class="todo-box"><h4>' + SS.icon("checkCircle") + T("What to do") + "</h4><ul>" + a.todo.map((f) => "<li>" + esc(f) + "</li>").join("") + "</ul></div></div>";
  }
  function meta(a) {
    return '<div class="alert-meta"><span class="tag">' + esc(a.tag) + '</span><span class="muted">' + SS.icon("clock") + esc(fmtDate(a.date)) + '</span><span class="muted">' + SS.icon("globe") + esc(a.regions) + "</span></div>";
  }
  function renderPage() {
    const host = document.getElementById("alerts");
    if (!host) return;
    const list = alerts();
    if (!list.length) return;
    const [first, ...rest] = list;
    host.innerHTML =
      '<article class="card glow alert-feature" id="a-' + esc(first.date) + '"><div class="eyebrow" style="margin-bottom:14px"><span class="dot"></span>' + T("This week") + "</div>" + meta(first) +
      "<h2>" + esc(first.title) + '</h2><p class="lead" style="max-width:none">' + esc(first.summary) + "</p>" + body(first) + "</article>" +
      (rest.length ? '<h2 style="margin:40px 0 14px">' + T("Previous alerts") + '</h2><div class="faq alert-list">' + rest.map((a) =>
        '<details id="a-' + esc(a.date) + '"><summary>' + esc(a.title) + ' <span class="muted" style="font-weight:500;font-size:13px">· ' + esc(fmtDate(a.date)) + "</span></summary>" + meta(a) + "<p>" + esc(a.summary) + "</p>" + body(a) + "</details>").join("") + "</div>" : "");
    if (location.hash) { const d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView(); } }
  }
  function renderBanner() {
    const host = document.getElementById("alert-banner");
    if (!host) return;
    const a = alerts()[0];
    if (!a) { host.hidden = true; return; }
    host.innerHTML = '<a class="card alert-banner" href="scams.html"><span class="ab-icon">' + SS.icon("alert") + '</span><span class="ab-txt"><span class="ab-k">' + T("Scam of the week") + " · " + esc(fmtDate(a.date)) + '</span><b>' + esc(a.title) + '</b><span class="muted">' + esc(a.summary.length > 140 ? a.summary.slice(0, 140) + "…" : a.summary) + '</span></span><span class="go">' + T("Read the alert") + " " + SS.icon("arrow") + "</span></a>";
  }
  document.addEventListener("DOMContentLoaded", () => { renderPage(); renderBanner(); });
})();
