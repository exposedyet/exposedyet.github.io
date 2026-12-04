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
    return base + "?msg=" + encodeURIComponent(T(a.example)) + "#message";
  }
  // Example message with tappable red flags
  function exampleHtml(a) {
    const text = T(a.example);
    if (!a.spots || !a.spots.length) return '<div class="msg sms"><div class="bubble">' + esc(text) + "</div></div>";
    const isIt = SS.lang === "it" && text !== a.example;
    const ranges = a.spots.map((sp, i) => { const k = isIt ? sp.it : sp.en; const p = k ? text.indexOf(k) : -1; return p < 0 ? null : { p, e: p + k.length, i }; })
      .filter(Boolean).sort((x, y) => x.p - y.p).filter((r, j, arr) => j === 0 || r.p >= arr[j - 1].e);
    let out = "", at = 0;
    ranges.forEach((r) => { out += esc(text.slice(at, r.p)) + '<button type="button" class="spot" data-i="' + r.i + '">' + esc(text.slice(r.p, r.e)) + "</button>"; at = r.e; });
    out += esc(text.slice(at));
    return '<div class="spot-game" data-total="' + ranges.length + '">' +
      '<p class="spot-hint">' + SS.icon("zap") + "<span>" + T("Spot the scam: tap the suspicious parts of the message.") + "</span></p>" +
      '<div class="msg sms"><div class="bubble" translate="no">' + out + "</div></div>" +
      '<div class="spot-bar"><span class="spot-count">' + T("{n} of {t} red flags found").replace("{n}", "0").replace("{t}", ranges.length) + '</span><button type="button" class="how-btn spot-all">' + T("Show all") + "</button></div>" +
      '<ol class="spot-list">' + ranges.map((r) => '<li data-i="' + r.i + '" hidden><b translate="no">' + esc(text.slice(r.p, r.e)) + "</b><span>" + esc(T(a.spots[r.i].why)) + "</span></li>").join("") + "</ol></div>";
  }
  function initSpots(root) {
    root.addEventListener("click", (e) => {
      const spot = e.target.closest(".spot");
      const all = e.target.closest(".spot-all");
      const share = e.target.closest(".share-alert");
      if (share) { shareAlert(share.dataset.date, share.dataset.title); return; }
      if (!spot && !all) return;
      const game = (spot || all).closest(".spot-game");
      const reveal = (i) => {
        game.querySelectorAll('.spot[data-i="' + i + '"]').forEach((b) => b.classList.add("found"));
        const li = game.querySelector('.spot-list li[data-i="' + i + '"]'); if (li) li.hidden = false;
      };
      if (spot) reveal(spot.dataset.i); else game.querySelectorAll(".spot").forEach((b) => reveal(b.dataset.i));
      const total = +game.dataset.total, found = game.querySelectorAll(".spot.found").length;
      game.querySelector(".spot-count").textContent = T("{n} of {t} red flags found").replace("{n}", found).replace("{t}", total);
      if (found === total && !game.dataset.done) { game.dataset.done = "1"; SS.event("scam-spot-complete"); game.classList.add("done"); if (spot) SS.toast(T("Well spotted! You found every red flag.")); }
    });
  }
  async function shareAlert(date, title) {
    const url = location.origin + location.pathname + "#a-" + date;
    if (navigator.share) { try { await navigator.share({ title: title + " · ExposedYet", text: T("Scam of the week") + ": " + title, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    SS.copyText(url);
  }
  function body(a) {
    return '<div class="alert-cols">' +
      "<div><h3>" + SS.icon("info") + T("How it works") + '</h3><ol class="alert-steps">' + a.how.map((h) => "<li>" + esc(T(h)) + "</li>").join("") + "</ol></div>" +
      "<div><h3>" + SS.icon("message") + T("Example message") + "</h3>" + exampleHtml(a) +
      '<a class="btn btn-ghost btn-sm" style="margin-top:12px" href="' + esc(checkerLink(a)) + '">' + SS.icon("radar") + T("Test this example in the Scam Checker") + "</a></div></div>" +
      '<div class="alert-cols">' +
      '<div class="flag-box"><h3>' + SS.icon("alert") + T("Red flags") + "</h3><ul>" + a.flags.map((f) => "<li>" + esc(T(f)) + "</li>").join("") + "</ul></div>" +
      '<div class="todo-box"><h3>' + SS.icon("checkCircle") + T("What to do") + "</h3><ul>" + a.todo.map((f) => "<li>" + esc(T(f)) + "</li>").join("") + "</ul></div></div>" +
      '<div class="alert-share"><button type="button" class="btn btn-ghost btn-sm share-alert" data-date="' + esc(a.date) + '" data-title="' + esc(T(a.title)) + '">' + SS.icon("users") + T("Share this alert with family") + "</button></div>";
  }
  function meta(a) {
    return '<div class="alert-meta"><span class="tag">' + esc(T(a.tag)) + '</span><span class="muted">' + SS.icon("clock") + esc(fmtDate(a.date)) + '</span><span class="muted">' + SS.icon("globe") + esc(T(a.regions)) + "</span></div>";
  }
  function renderPage() {
    const host = document.getElementById("alerts");
    if (!host) return;
    const list = alerts();
    if (!list.length) return;
    const [first, ...rest] = list;
    host.innerHTML =
      '<article class="card glow alert-feature" id="a-' + esc(first.date) + '"><div class="eyebrow" style="margin-bottom:14px"><span class="dot"></span>' + T("This week") + "</div>" + meta(first) +
      "<h2>" + esc(T(first.title)) + '</h2><p class="lead" style="max-width:none">' + esc(T(first.summary)) + "</p>" + body(first) + "</article>" +
      (rest.length ? '<h2 style="margin:40px 0 14px">' + T("Previous alerts") + '</h2><div class="faq alert-list">' + rest.map((a) =>
        '<details id="a-' + esc(a.date) + '"><summary>' + esc(T(a.title)) + ' <span class="muted" style="font-weight:500;font-size:13px">· ' + esc(fmtDate(a.date)) + "</span></summary>" + meta(a) + "<p>" + esc(T(a.summary)) + "</p>" + body(a) + "</details>").join("") + "</div>" : "");
    initSpots(host);
    if (location.hash) { const d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView(); } }
  }
  function renderBanner() {
    const host = document.getElementById("alert-banner");
    if (!host) return;
    const a = alerts()[0];
    if (!a) { host.hidden = true; return; }
    const sum = T(a.summary);
    host.innerHTML = '<a class="card alert-banner" href="scams.html"><span class="ab-icon">' + SS.icon("alert") + '</span><span class="ab-txt"><span class="ab-k">' + T("Scam of the week") + " · " + esc(fmtDate(a.date)) + '</span><b>' + esc(T(a.title)) + '</b><span class="muted">' + esc(sum.length > 150 ? sum.slice(0, 150) + "…" : sum) + '</span></span><span class="go">' + T("Read the alert") + " " + SS.icon("arrow") + "</span></a>";
  }
  function renderGuides() {
    const host = document.getElementById("guides-strip");
    const all = window.SCAM_GUIDES && window.SCAM_GUIDES[SS.lang === "it" ? "it" : "en"];
    if (!host || !all) return;
    host.innerHTML = all.slice(0, 8).map((g) => '<a href="' + esc(g.f) + '"><span>' + esc(g.t) + "</span>" + SS.icon("arrow") + "</a>").join("");
  }
  document.addEventListener("DOMContentLoaded", () => { renderPage(); renderBanner(); renderGuides(); });
})();
