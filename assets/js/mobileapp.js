/* ExposedYet home page: app style tabs with a bottom tab bar on phones, a slim section rail on wide computer screens. */
(function () {
  "use strict";
  const mq = window.matchMedia("(max-width: 760px)");
  const TABS = [["home", "home", "Home"], ["exposed", "database", "Exposed?"], ["scan", "radar", "Scan"], ["tools", "sparkles", "Tools"], ["learn", "listCheck", "Learn"]];
  const NAMES = TABS.map((t) => t[0]);
  // links inside the page that belong to a tab
  const ANCHOR_TAB = { exposed: "exposed", scan: "scan", exposure: "scan", health: "scan", tools: "tools", faq: "learn" };
  let bar = null, cur = null;
  const CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // newest Scam of the week, so the Learn tab can show a dot until it has been seen
  function latestAlert() {
    const l = (SS.lang === "it" && window.SCAM_ALERTS_IT) || window.SCAM_ALERTS || [];
    return l[0] && l[0].date;
  }

  function buildBar() {
    bar = document.createElement("nav");
    bar.className = "m-tabbar";
    bar.setAttribute("aria-label", SS.tr("Sections"));
    bar.innerHTML = TABS.map(([k, ic, label]) => '<button type="button" data-tab="' + k + '"><span class="mtb-ic">' + SS.icon(ic) + '</span><span class="mtb-l">' + SS.esc(SS.tr(label)) + "</span></button>").join("");
    bar.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.tab === cur) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      setTab(b.dataset.tab);
    }));
    const latest = latestAlert(), lb = bar.querySelector('[data-tab="learn"]');
    if (latest && SS.store("ey-sotw-seen") !== latest) {
      lb.classList.add("dot");
      lb.setAttribute("aria-label", SS.tr("Learn") + ". " + SS.tr("New Scam of the week"));
    }
    document.body.appendChild(bar);
  }
  function seenAlert() {
    const lb = bar && bar.querySelector('[data-tab="learn"].dot');
    if (!lb) return;
    lb.classList.remove("dot");
    lb.removeAttribute("aria-label");
    SS.store("ey-sotw-seen", latestAlert());
  }

  function setTab(t, opts) {
    opts = opts || {};
    if (NAMES.indexOf(t) < 0) t = "home";
    cur = t;
    NAMES.forEach((n) => document.body.classList.toggle("mt-" + n, n === t));
    if (bar) bar.querySelectorAll("button").forEach((b) => { const on = b.dataset.tab === t; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    // sections that fade in on scroll must be visible straight away inside a tab
    document.querySelectorAll('[data-mtab="' + t + '"].reveal, [data-mtab="' + t + '"] .reveal').forEach((e) => e.classList.add("in"));
    if (t === "learn") seenAlert();
    if (!opts.keepScroll) window.scrollTo(0, 0);
    try { sessionStorage.setItem("ey-mtab", t); } catch (e) {}
    try { history.replaceState(null, "", location.pathname + location.search + (t === "home" ? "" : "#" + t)); } catch (e) {}
    window.dispatchEvent(new CustomEvent("ey-tab", { detail: t }));
    if (!opts.silent) SS.event("mtab-" + t, true);
  }

  function tabFromHash() {
    const h = location.hash.replace("#", "");
    if (!h) return null;
    if (NAMES.indexOf(h) >= 0) return h;
    return ANCHOR_TAB[h] || null;
  }

  function enable() {
    document.body.classList.add("m-app");
    if (!bar) buildBar();
    bar.hidden = false;
    let start = tabFromHash();
    if (!start) { try { start = sessionStorage.getItem("ey-mtab"); } catch (e) {} }
    setTab(start || "home", { silent: true });
  }
  function disable() {
    document.body.classList.remove("m-app");
    NAMES.forEach((n) => document.body.classList.remove("mt-" + n));
    if (bar) bar.hidden = true;
    window.dispatchEvent(new CustomEvent("ey-tab", { detail: "all" }));
  }

  // ---------- computers: a slim section rail on the right with the same five sections ----------
  const dq = window.matchMedia("(min-width: 1280px)");
  let rail = null, ticking = false;
  function firstOf(t) { return t === "home" ? document.querySelector(".hero") : document.querySelector('[data-mtab="' + t + '"]'); }
  function spy() {
    ticking = false;
    if (!rail || rail.hidden) return;
    rail.classList.toggle("show", window.scrollY > 420);
    const line = window.innerHeight * 0.4;
    let on = "home";
    NAMES.forEach((t) => { const el = firstOf(t); if (el && el.getBoundingClientRect().top <= line) on = t; });
    rail.querySelectorAll("a").forEach((a) => {
      const yes = a.dataset.tab === on;
      a.classList.toggle("on", yes);
      if (yes) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }
  function buildRail() {
    rail = document.createElement("nav");
    rail.className = "d-rail";
    rail.setAttribute("aria-label", SS.tr("Sections"));
    rail.innerHTML = TABS.map(([k, ic, label]) => '<a href="#' + (k === "home" ? "top" : k) + '" data-tab="' + k + '"><span class="dr-ic">' + SS.icon(ic) + '</span><span class="dr-l">' + SS.esc(SS.tr(label)) + "</span></a>").join("");
    rail.querySelectorAll("a").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const t = a.dataset.tab, el = firstOf(t);
      const y = t === "home" || !el ? 0 : el.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, y), behavior: CALM ? "auto" : "smooth" });
      SS.event("rail-" + t, true);
    }));
    document.body.appendChild(rail);
  }
  function railOn() {
    if (!rail) buildRail();
    rail.hidden = false;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    spy();
  }
  function railOff() {
    if (!rail) return;
    rail.hidden = true;
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!document.querySelector("[data-mtab]")) return;
    // in page links and buttons that point to a tab
    document.addEventListener("click", (e) => {
      if (!document.body.classList.contains("m-app")) return;
      const el = e.target.closest('a[href^="#"], [data-goto]');
      if (!el) return;
      const id = el.dataset.goto || el.getAttribute("href").slice(1);
      const t = NAMES.indexOf(id) >= 0 ? id : ANCHOR_TAB[id];
      if (!t) return;
      e.preventDefault();
      setTab(t);
    });
    // "show all" buttons and tap to open habits
    document.querySelectorAll(".m-more").forEach((b) => b.addEventListener("click", () => {
      const box = document.getElementById(b.dataset.expand);
      if (!box) return;
      const open = box.classList.toggle("m-expanded");
      b.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open) b.scrollIntoView({ block: "center" });
      else window.dispatchEvent(new CustomEvent("ey-tab", { detail: "scan" }));
    }));
    document.querySelectorAll(".tips-sec .tip").forEach((c) => {
      c.setAttribute("tabindex", "0");
      const toggle = () => { if (document.body.classList.contains("m-app")) c.classList.toggle("open"); };
      c.addEventListener("click", toggle);
      c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    });
    window.addEventListener("hashchange", () => { if (document.body.classList.contains("m-app")) { const t = tabFromHash(); if (t && t !== cur) setTab(t); } });
    // index.html starts in app mode so phones get the right layout from the first frame; bigger screens switch it off here
    if (mq.matches) enable(); else if (document.body.classList.contains("m-app")) disable();
    const onChange = (e) => { if (e.matches) enable(); else disable(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
    if (dq.matches) railOn();
    const onDesk = (e) => { if (e.matches) railOn(); else railOff(); };
    if (dq.addEventListener) dq.addEventListener("change", onDesk); else if (dq.addListener) dq.addListener(onDesk);
  });
})();
