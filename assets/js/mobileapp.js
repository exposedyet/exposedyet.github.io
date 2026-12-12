/* ExposedYet home page: app style tabs with a bottom tab bar on phones, a slim section rail on wide computer screens. */
(function () {
  "use strict";
  const mq = window.matchMedia("(max-width: 760px)");
  const TABS = [["home", "home", "Home"], ["exposed", "database", "Exposed?"], ["attacks", "alert", "New Attacks"]];
  const NAMES = TABS.map((t) => t[0]);
  // links inside the page that belong to a tab: the scan, tools and learn sections all live on Home
  const ANCHOR_TAB = { scan: "home", exposure: "home", health: "home", tools: "home", "scams-now": "home", faq: "home" };
  let bar = null, cur = null;
  const CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function buildBar() {
    bar = document.createElement("nav");
    bar.className = "m-tabbar";
    bar.setAttribute("aria-label", SS.tr("Sections"));
    bar.innerHTML = TABS.map(([k, ic, label]) => '<button type="button" data-tab="' + k + '"><span class="mtb-ic">' + SS.icon(ic) + '</span><span class="mtb-l">' + SS.esc(SS.tr(label)) + "</span></button>").join("");
    bar.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.tab === cur) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      setTab(b.dataset.tab);
    }));
    document.body.appendChild(bar);
  }

  function setTab(t, opts) {
    opts = opts || {};
    if (NAMES.indexOf(t) < 0) t = "home";
    cur = t;
    NAMES.forEach((n) => document.body.classList.toggle("mt-" + n, n === t));
    if (bar) bar.querySelectorAll("button").forEach((b) => { const on = b.dataset.tab === t; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    // sections that fade in on scroll must be visible straight away inside a tab
    document.querySelectorAll('[data-mtab="' + t + '"].reveal, [data-mtab="' + t + '"] .reveal').forEach((e) => e.classList.add("in"));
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
  // open the tab that holds a section, then scroll to the section itself when it is not the top of the tab
  function goTo(id, opts) {
    const t = NAMES.indexOf(id) >= 0 ? id : ANCHOR_TAB[id];
    if (!t) return false;
    const el = NAMES.indexOf(id) < 0 ? document.getElementById(id) : null;
    setTab(t, Object.assign({}, opts, { keepScroll: !!el }));
    if (el) requestAnimationFrame(() => {
      // jump straight there: a smooth scroll down a long Home tab takes seconds
      const root = document.documentElement, was = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      el.scrollIntoView({ block: "start" });
      root.style.scrollBehavior = was;
    });
    return true;
  }

  function enable() {
    document.body.classList.add("m-app");
    if (!bar) buildBar();
    bar.hidden = false;
    const h = location.hash.replace("#", "");
    if (h && goTo(h, { silent: true })) return;
    let start = null;
    try { start = sessionStorage.getItem("ey-mtab"); } catch (e) {}
    setTab(start || "home", { silent: true });
  }
  function disable() {
    document.body.classList.remove("m-app");
    NAMES.forEach((n) => document.body.classList.remove("mt-" + n));
    if (bar) bar.hidden = true;
    window.dispatchEvent(new CustomEvent("ey-tab", { detail: "all" }));
  }

  // ---------- computers: a slim section rail on the right with every section of the page ----------
  const dq = window.matchMedia("(min-width: 1280px)");
  const RAIL = [["home", "home", "Home", "top"], ["attacks", "alert", "New Attacks", "attacks"], ["exposed", "database", "Exposed?", "exposed"], ["scan", "radar", "Scan", "scan"], ["tools", "sparkles", "Tools", "tools"], ["learn", "listCheck", "Learn", "scams-now"]];
  let rail = null, ticking = false;
  function firstOf(t) { return t === "home" ? document.querySelector(".hero") : document.querySelector('[data-rail="' + t + '"]'); }
  function spy() {
    ticking = false;
    if (!rail || rail.hidden) return;
    rail.classList.toggle("show", window.scrollY > 420);
    const line = window.innerHeight * 0.4;
    let on = "home";
    RAIL.forEach(([t]) => { const el = firstOf(t); if (el && el.getBoundingClientRect().top <= line) on = t; });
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
    rail.innerHTML = RAIL.map(([k, ic, label, id]) => '<a href="#' + id + '" data-tab="' + k + '"><span class="dr-ic">' + SS.icon(ic) + '</span><span class="dr-l">' + SS.esc(SS.tr(label)) + "</span></a>").join("");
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
      if (NAMES.indexOf(id) < 0 && !ANCHOR_TAB[id]) return;
      e.preventDefault();
      goTo(id);
    });
    // "show all" buttons and tap to open habits
    document.querySelectorAll(".m-more").forEach((b) => b.addEventListener("click", () => {
      const box = document.getElementById(b.dataset.expand);
      if (!box) return;
      const open = box.classList.toggle("m-expanded");
      b.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open) b.scrollIntoView({ block: "center" });
      else window.dispatchEvent(new CustomEvent("ey-tab", { detail: "home" }));
    }));
    document.querySelectorAll(".tips-sec .tip").forEach((c) => {
      c.setAttribute("tabindex", "0");
      const toggle = () => { if (document.body.classList.contains("m-app")) c.classList.toggle("open"); };
      c.addEventListener("click", toggle);
      c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    });
    window.addEventListener("hashchange", () => { if (document.body.classList.contains("m-app")) { const h = location.hash.replace("#", ""); const t = tabFromHash(); if (t && (t !== cur || NAMES.indexOf(h) < 0)) goTo(h); } });
    // index.html starts in app mode so phones get the right layout from the first frame; bigger screens switch it off here
    if (mq.matches) enable(); else if (document.body.classList.contains("m-app")) disable();
    const onChange = (e) => { if (e.matches) enable(); else disable(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
    if (dq.matches) railOn();
    const onDesk = (e) => { if (e.matches) railOn(); else railOff(); };
    if (dq.addEventListener) dq.addEventListener("change", onDesk); else if (dq.addListener) dq.addListener(onDesk);
  });
})();
