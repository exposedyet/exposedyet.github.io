/* New Attacks: cyber attacks and data breaches, newest first, grouped by month, with country filters.
   Data in assets/js/news.js. On the home page the same list is shown short (data-limit) and links to the full entry. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => SS.esc(s);
  const T = (en, vars) => (SS.tr ? SS.tr(en, vars) : en);
  const COUNTRIES = [["ALL", "All"], ["AU", "Australia"], ["UK", "UK"], ["US", "USA"], ["IT", "Italy"], ["EU", "Europe"], ["WW", "Worldwide"]];
  const KIND = { breach: "Data breach", attack: "Cyber attack", outage: "Outage" };
  const loc = () => (SS.lang === "it" ? "it-IT" : "en-AU");

  function items() {
    const n = window.NEWS && Array.isArray(window.NEWS.items) ? window.NEWS.items : [];
    // newest first; same day keeps the order it was written in
    return n.map((x, i) => [x, i]).sort((a, b) => (a[0].d < b[0].d ? 1 : a[0].d > b[0].d ? -1 : a[1] - b[1])).map((p) => p[0]);
  }
  function date(d, opts) {
    const t = Date.parse(d + "T00:00:00");
    return isNaN(t) ? d : new Date(t).toLocaleDateString(loc(), opts || { day: "numeric", month: "long", year: "numeric" });
  }
  function text(x) { return (SS.lang === "it" && x.it) || x.en || {}; }
  function place(code) { return T((COUNTRIES.find((c) => c[0] === code) || ["", "Worldwide"])[1]); }
  function safeUrl(u) { return /^https:\/\//.test(u || "") ? u : ""; }
  // a stable id for each entry, so the home page can link to it: n-2026-12-12-woolworths
  const IDS = new Map();
  function idOf(x) {
    if (IDS.has(x)) return IDS.get(x);
    const base = "n-" + x.d + "-" + (String(x.org || "x").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "x");
    let id = base, i = 2;
    const used = new Set(IDS.values());
    while (used.has(id)) id = base + "-" + i++;
    IDS.set(x, id);
    return id;
  }

  // one entry: what happened is always shown; who is affected and what to do open on a click
  function card(x) {
    const t = text(x), u = safeUrl(x.u);
    return '<article class="bn-item nf-item" id="' + esc(idOf(x)) + '" data-c="' + esc(x.c) + '">' +
      '<div class="nf-meta"><span class="tag nf-k nf-' + esc(x.k) + '">' + esc(T(KIND[x.k] || "Cyber attack")) + "</span>" +
      '<span class="nf-place">' + SS.icon("globe") + esc(place(x.c)) + "</span>" +
      '<time class="bn-when" datetime="' + esc(x.d) + '">' + esc(date(x.d)) + "</time>" +
      (x.un ? '<span class="tag nf-un">' + esc(T("Not fully confirmed")) + "</span>" : "") + "</div>" +
      '<h3><span class="nf-org">' + esc(x.org) + "</span> " + esc(t.t) + "</h3>" +
      '<p class="nf-s">' + esc(t.s) + "</p>" +
      '<div class="nf-foot"><details class="nf-det"><summary>' + SS.icon("arrow") + "<span>" + esc(T("Who is affected and what to do")) + "</span></summary>" +
      '<dl class="bn-facts">' +
      "<dt>" + esc(T("Who is affected")) + "</dt><dd>" + esc(t.who) + "</dd>" +
      "<dt>" + esc(T("What to do")) + "</dt><dd>" + esc(t.todo) + "</dd>" +
      "</dl></details>" +
      (u ? '<p class="nf-src">' + esc(T("Source")) + ': <a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" data-ev="news-source">' + esc(x.src || new URL(u).hostname) + "</a></p>" : "") +
      "</div></article>";
  }

  // short card for the home page: what happened in a few lines, the full entry is one tap away
  function mini(x) {
    const t = text(x);
    return '<a class="nf-c" href="scams.html#' + esc(idOf(x)) + '" data-ev="home-attack">' +
      '<span class="nf-meta"><span class="tag nf-k nf-' + esc(x.k) + '">' + esc(T(KIND[x.k] || "Cyber attack")) + "</span>" +
      '<span class="nf-place">' + SS.icon("globe") + esc(place(x.c)) + "</span>" +
      '<time class="bn-when" datetime="' + esc(x.d) + '">' + esc(date(x.d, { day: "numeric", month: "short" })) + "</time></span>" +
      '<span class="nf-ct"><span class="nf-org">' + esc(x.org) + "</span> " + esc(t.t) + "</span>" +
      '<span class="nf-cs">' + esc(t.s) + "</span>" +
      (x.un ? '<span class="tag nf-un">' + esc(T("Not fully confirmed")) + "</span>" : "") + "</a>";
  }
  function renderShort(host) {
    const all = items();
    const n = Math.max(1, parseInt(host.dataset.limit, 10) || 6);
    host.innerHTML = all.slice(0, n).map(mini).join("");
    SS.hydrateIcons(host);
    const more = document.querySelector(".nf-all");
    if (more && all.length > n) more.lastChild.textContent = T("See all {n} attacks, by country", { n: all.length });
    const k = $("nf-latest-k"), t = $("nf-latest-t"), x = all[0];
    if (k && t && x) {
      k.textContent = T("New Attacks") + " · " + date(x.d, { day: "numeric", month: "short" });
      t.textContent = x.org + ": " + text(x).t;
    }
  }

  // the full page shows 15 entries at a time, filtered by country and by the search box
  const STEP = 15;
  let cur = "ALL", shown = STEP;
  const norm = (v) => String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function matches(x, q) {
    if (!q) return true;
    const t = text(x);
    return norm([x.org, t.t, t.s, t.who, x.src].join(" ")).includes(q);
  }
  function render(code, keep) {
    const host = $("nf-list");
    if (!host) return;
    if (code) cur = code;
    if (!keep) shown = STEP;
    const qEl = $("nf-q"), q = norm(qEl && qEl.value.trim());
    const list = items().filter((x) => (cur === "ALL" || x.c === cur) && matches(x, q));
    if (!list.length) {
      host.innerHTML = q
        ? '<div class="alert info"><i data-icon="search"></i><div><h3>' + esc(T("No match on the list")) + "</h3><p>" +
          esc(T("Nothing here matches {q}. Try another spelling, or search past breaches of any company below.", { q: qEl.value.trim() })) +
          ' <a href="#companies">' + esc(T("Search past breaches")) + "</a></p></div></div>"
        : '<div class="alert good"><i data-icon="checkCircle"></i><div><h3>' + esc(T("Nothing recent here")) + "</h3><p>" +
          esc(T("{place}: no serious incidents on the list lately.", { place: place(cur) })) + "</p></div></div>";
      SS.hydrateIcons(host);
      return;
    }
    let out = "", month = "";
    list.slice(0, shown).forEach((x) => {
      const m = x.d.slice(0, 7);
      if (m !== month) {
        if (month) out += "</div>";
        month = m;
        out += '<h2 class="nf-month">' + esc(date(m + "-01", { month: "long", year: "numeric" })) + '</h2><div class="bn-list">';
      }
      out += card(x);
    });
    out += "</div>";
    const left = list.length - shown;
    if (left > 0) out += '<button class="btn ghost nf-more" type="button" data-ev="news-more">' + SS.icon("arrow") +
      "<span>" + esc(T("Show {n} more ({left} left)", { n: Math.min(STEP, left), left: left })) + "</span></button>";
    host.innerHTML = out;
    SS.hydrateIcons(host);
    const more = host.querySelector(".nf-more");
    if (more) more.addEventListener("click", () => {
      const next = list[shown];
      shown += STEP;
      render(null, true);
      const el = next && document.getElementById(idOf(next));
      if (el) { const f = el.querySelector("summary"); if (f) f.focus({ preventScroll: true }); }
    });
  }

  function buildTabs() {
    const bar = $("nf-tabs");
    if (!bar) return;
    const all = items();
    if (!all.length) { bar.hidden = true; return; }
    const n = (code) => (code === "ALL" ? all.length : all.filter((x) => x.c === code).length);
    bar.innerHTML = COUNTRIES.map(([code, label], i) =>
      '<button class="tab' + (i === 0 ? " on" : "") + '" type="button" role="tab" aria-selected="' + (i === 0) + '" data-c="' + code + '">' +
      esc(T(label)) + ' <span class="bn-n">' + n(code) + "</span></button>").join("");
    bar.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      bar.querySelectorAll("button").forEach((o) => {
        const on = o === b;
        o.classList.toggle("on", on);
        o.setAttribute("aria-selected", on ? "true" : "false");
      });
      SS.event("news-country", true);
      render(b.dataset.c);
    }));
  }

  function stamp() {
    const el = $("nf-stamp");
    if (!el) return;
    const u = window.NEWS && window.NEWS.updated;
    if (u) el.textContent = T("Updated {date}. Checked twice a day.", { date: date(u) });
  }

  // the home page shows only 10 entries, so it loads the full list (data-src) after the page is ready
  function later(host, done) {
    host.innerHTML = '<p class="muted nf-wait">' + esc(T("Loading the latest attacks...")) + "</p>";
    let started = false;
    const go = () => {
      if (started) return; started = true;
      const s = document.createElement("script");
      s.src = host.dataset.src; s.async = true;
      s.onload = done;
      s.onerror = () => { host.innerHTML = '<p class="muted">' + esc(T("Could not load the list. Open New Attacks to see it.")) + "</p>"; };
      document.body.appendChild(s);
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: "800px 0px" });
      io.observe(host);
    }
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
    addEventListener("load", () => idle(go, { timeout: 4000 }));
  }

  document.addEventListener("DOMContentLoaded", () => {
    const host = $("nf-list");
    if (!host) return;
    if (!window.NEWS && host.dataset.src) { later(host, start); return; }
    start();
  });
  function start() {
    const host = $("nf-list");
    if (!items().length) {
      host.innerHTML = '<div class="alert info"><i data-icon="info"></i><div><h3>' + esc(T("Nothing here yet")) + "</h3><p>" + esc(T("The list is checked twice a day.")) + "</p></div></div>";
      SS.hydrateIcons(host);
      return;
    }
    stamp();
    if (host.dataset.limit) { renderShort(host); return; }
    buildTabs();
    const q = $("nf-q");
    if (q) {
      let tm = 0, counted = false;
      q.addEventListener("input", () => {
        clearTimeout(tm);
        tm = setTimeout(() => {
          render(null);
          if (!counted && q.value.trim()) { counted = true; SS.event("news-search", true); }
        }, 150);
      });
    }
    // a link from the home page to one entry: draw enough of the list to include it, open it and scroll to it
    const h = decodeURIComponent(location.hash.slice(1));
    if (h && /^n-/.test(h)) {
      const pos = items().findIndex((x) => idOf(x) === h);
      if (pos >= STEP) shown = Math.ceil((pos + 1) / STEP) * STEP;
    }
    render("ALL", true);
    const el = h && /^n-/.test(h) && document.getElementById(h);
    if (el) {
      el.classList.add("nf-hit");
      const d = el.querySelector("details");
      if (d) d.open = true;
      requestAnimationFrame(() => el.scrollIntoView({ block: "start", behavior: "instant" }));
    }
  }
})();
