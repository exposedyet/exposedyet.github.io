/* ExposedYet shared script: icons, header, footer, background, helpers */
(function () {
  "use strict";

  const SITE = {
    name: "ExposedYet",
    // Paste the Google Form (or other form) link here to switch the feedback button to it.
    feedbackUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdag-HoBq2LaZSp-GGNF0OM_zr8a6IGC31mvU4JV9nSH3GiIw/viewform",
    linkedin: "https://www.linkedin.com/in/diego-valente-cyber",
    email: "hello@exposedyet.com",
    // Cookie-free visit counter. Create the site "exposedyet" on goatcounter.com for this to start counting.
    goatcounter: "https://exposedyet.goatcounter.com/count",
  };
  let logoN = 0;
  function logo() { logoN++; return '<svg class="logo-svg" aria-hidden="true" viewBox="0 0 64 64"><defs><linearGradient id="' + 'eyg' + logoN + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".55" stop-color="#3b82f6"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs><path d="M32 4 L54 12 V30 C54 45 44 55 32 60 C20 55 10 45 10 30 V12 Z" fill="#06101c" stroke="url(#' + 'eyg' + logoN + ')" stroke-width="3.5" stroke-linejoin="round"/><g fill="none" stroke="url(#' + 'eyg' + logoN + ')" stroke-width="2.3" stroke-linecap="round"><path d="M30.2 41 V31.5 a1.8 2.2 0 0 1 3.6 0 V37"/><path d="M26.8 45 V31 a5.2 5.8 0 0 1 10.4 0 V35.5 c0 3 -.6 5.6 -1.9 8"/><path d="M23.4 41.5 V30.5 a8.6 9.2 0 0 1 17.2 0 V36.5 c0 3.6 -.9 7 -2.6 10"/><path d="M20 36.5 V30 a12 12.6 0 0 1 24 0 V33.5"/><path d="M20.4 41 c.9 3.4 2.4 6.2 4.6 8.6"/><path d="M18.4 22.6 a15.4 15.6 0 0 1 27.2 0"/></g></svg>'; }
  const LANG = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
  const ROOT = LANG === "it" ? "../" : "";
  const LOCALE = LANG === "it" ? "it-IT" : undefined;
  // ---------- translation (Italian pages only) ----------
  let REs = null;
  function compiled() {
    if (!REs) REs = (window.I18N_IT_RE || []).map(([p, r]) => { try { return [new RegExp(p), r]; } catch (e) { return null; } }).filter(Boolean);
    return REs;
  }
  // English text in, Italian out when the page is Italian and a translation exists
  function tr(en, vars) {
    let out = en;
    if (LANG === "it" && window.I18N_IT && en) {
      const key = String(en).replace(/\s+/g, " ").trim();
      if (Object.prototype.hasOwnProperty.call(window.I18N_IT, key)) out = window.I18N_IT[key];
      else {
        for (const [re, rep] of compiled()) {
          const m = key.match(re);
          if (m) { out = rep.replace(/\$(T?)(\d)/g, (x, t, n) => (t ? tr(m[+n] || "") : m[+n] || "")); break; }
        }
      }
    }
    if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return out;
  }
  // translate text created by the tools as it appears on Italian pages
  function startDomTranslation() {
    if (LANG !== "it" || !window.I18N_IT || !("MutationObserver" in window)) return;
    const done = new WeakMap();
    const ATTRS = ["placeholder", "aria-label", "title", "alt"];
    const skip = (el) => !el || el.closest("script,style,textarea,[translate='no'],.leaflet-control-attribution");
    function textNode(n) {
      if (!n.parentElement || skip(n.parentElement)) return;
      const v = n.nodeValue;
      if (done.get(n) === v || !/[A-Za-z]{2}/.test(v)) return;
      const core = v.trim();
      const t = tr(core);
      if (t !== core) { const nv = v.replace(core, t); n.nodeValue = nv; done.set(n, nv); } else done.set(n, v);
    }
    function element(el) {
      if (skip(el)) return;
      for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } }
    }
    function walk(root) {
      if (root.nodeType === 3) return textNode(root);
      if (root.nodeType !== 1 || skip(root)) return;
      element(root);
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n;
      while ((n = w.nextNode())) { if (n.nodeType === 3) textNode(n); else element(n); }
    }
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === "characterData") textNode(m.target);
        else if (m.type === "attributes") element(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    walk(document.body);
  }

  // ---------- Icon set (24px stroke icons) ----------
  const P = {
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    shieldAlert: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.39-1.61"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="m2 2 20 20"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><path d="M12 20h.01"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    xCircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M8 16H3v5"/>',
    hook: '<path d="M18 4v7a6 6 0 0 1-12 0v-1"/><path d="m3 13 3-3 3 3"/><circle cx="18" cy="3" r="1"/>',
    listCheck: '<path d="M11 12H3M16 6H3M16 18H3"/><path d="m15 12 2 2 4-4"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    userSearch: '<circle cx="10" cy="7" r="4"/><path d="M10.3 15H7a4 4 0 0 0-4 4v2"/><circle cx="17" cy="17" r="3"/><path d="m21 21-1.9-1.9"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    fingerprint: '<path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4"/><path d="M5 19.5C5.5 18 6 15 6 12c0-.7.12-1.37.34-2"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M9 6.8a6 6 0 0 1 9 5.2c0 .47 0 1.17-.02 2"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    bug: '<rect x="8" y="6" width="8" height="14" rx="4"/><path d="m19 7-3 2M5 7l3 2M19 19l-3-2M5 19l3-2M20 13h-4M4 13h4M10 4l1 2M14 4l-1 2"/>',
    skull: '<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="m12.5 17-.5-1-.5 1h1z"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/>',
    gpu: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="9" cy="12" r="3"/><circle cx="16.5" cy="12" r="1.5"/><path d="M6 18v2M18 18v2"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
    phoneCall: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    radar: '<path d="M19.07 4.93A10 10 0 0 0 6.99 3.34"/><path d="M4 6h.01"/><path d="M2.29 9.62A10 10 0 1 0 21.31 8.35"/><path d="M16.24 7.76A6 6 0 1 0 8.23 16.67"/><path d="M12 18h.01"/><path d="M17.99 11.66A6 6 0 0 1 15.77 16.67"/><circle cx="12" cy="12" r="2"/><path d="m13.41 10.59 5.66-5.66"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  };
  function icon(name, cls) {
    const body = P[name] || P.info;
    return '<svg class="ico' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }
  function hydrateIcons(root) {
    (root || document).querySelectorAll("i[data-icon]").forEach((el) => {
      el.outerHTML = icon(el.getAttribute("data-icon"), el.className);
    });
  }

  // ---------- Header & footer ----------
  const NAV = [
    { href: "index.html", label: "Home", icon: "home" },
    { href: "scan-me.html", label: "Scan me", icon: "radar" },
    { href: "remove-my-data.html", label: "Remove me", icon: "eyeOff" },
    { href: "scams.html", label: "New Attacks", icon: "alert" },
    { href: "tools.html", label: "All tools", icon: "sparkles" },
  ];
  function currentPage() {
    const p = location.pathname.split("/").pop();
    return p === "" ? "index.html" : p.endsWith(".html") ? p : p + ".html";
  }
  function counterpartUrl() {
    // pages that only exist in one language point to their own counterpart (for example the scam guides)
    const alt = document.documentElement.getAttribute("data-alt");
    if (alt) return alt;
    const file = currentPage() + location.search + location.hash;
    return LANG === "it" ? "../" + file : "it/" + file;
  }
  function langSwitch() {
    return '<div class="lang-switch" role="group" aria-label="Language / Lingua">' +
      (LANG === "it" ? '<a href="' + counterpartUrl() + '" lang="en" hreflang="en" data-lang="en">EN</a><span class="on" aria-current="true">IT</span>'
                     : '<span class="on" aria-current="true">EN</span><a href="' + counterpartUrl() + '" lang="it" hreflang="it" data-lang="it">IT</a>') + "</div>";
  }
  function suggestItalian() {
    if (LANG !== "en") return;
    const pref = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    if (!/^it\b/i.test(pref) || store("ey-lang-dismissed")) return;
    const bar = document.createElement("div");
    bar.className = "lang-bar"; bar.setAttribute("lang", "it");
    bar.innerHTML = '<span>' + icon("globe") + 'Questo sito è disponibile anche in italiano.</span><a class="btn btn-primary btn-sm" href="' + counterpartUrl() + '">Passa all\'italiano</a><button type="button" class="icon-btn" aria-label="Chiudi">' + icon("x") + "</button>";
    bar.querySelector("button").addEventListener("click", () => { store("ey-lang-dismissed", 1); bar.remove(); });
    const header = document.getElementById("site-header");
    header.after(bar);
  }
  // ---------- Light / dark theme (dark by default, choice saved on this device) ----------
  const isLight = () => document.documentElement.getAttribute("data-theme") === "light";
  function themeBtn() {
    const l = isLight();
    return '<button type="button" class="theme-btn" aria-label="' + tr(l ? "Switch to dark mode" : "Switch to light mode") + '" title="' + tr(l ? "Switch to dark mode" : "Switch to light mode") + '">' + icon(l ? "moon" : "sun") + "</button>";
  }
  function setTheme(light) {
    if (light) document.documentElement.setAttribute("data-theme", "light"); else document.documentElement.removeAttribute("data-theme");
    try { localStorage.setItem("ey-theme", light ? "light" : "dark"); } catch (e) {}
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", light ? "#f4f7fc" : "#050912");
    const b = document.querySelector(".theme-btn"); if (b) b.outerHTML = themeBtn();
    bindTheme();
  }
  function bindTheme() { const b = document.querySelector(".theme-btn"); if (b) b.addEventListener("click", () => setTheme(!isLight())); }

  function renderHeader() {
    const host = document.getElementById("site-header");
    if (!host) return;
    const cur = currentPage();
    host.className = "site-header";
    host.innerHTML =
      '<div class="container nav">' +
      '<a class="brand" href="index.html"><span class="brand-logo">' + logo() + "</span><span>Exposed<b>Yet?</b><sup class='tm' aria-hidden='true'>™</sup><span class='sr-only'> " + tr("home page") + "</span></span></a>" +
      langSwitch() + themeBtn() +
      '<button class="nav-toggle" aria-label="Open menu" aria-expanded="false">' + icon("menu") + "</button>" +
      '<ul class="nav-links">' +
      NAV.map((n) => '<li><a href="' + n.href + '"' + (n.href === cur ? ' class="active" aria-current="page"' : "") + ">" + icon(n.icon) + n.label + "</a></li>").join("") +
      "</ul></div>";
    bindTheme();
    if (isLight()) { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", "#f4f7fc"); }
    const btn = host.querySelector(".nav-toggle");
    const links = host.querySelector(".nav-links");
    btn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.innerHTML = icon(open ? "x" : "menu");
    });
  }
  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.className = "site-footer";
    host.innerHTML =
      '<div class="container"><div class="foot-grid">' +
      '<div><a class="brand" href="index.html"><span class="brand-logo">' + logo() + "</span><span>Exposed<b>Yet?</b><sup class='tm'>™</sup></span></a>" +
      '<p style="margin-top:12px;max-width:420px">Free tools and plain English guides to help you stay safe online. Everything runs in your browser. No accounts, no cookies, no ads, and we never store anything you type.</p>' +
      '<div class="install-app" id="install-app" hidden><button class="btn btn-primary btn-sm" type="button" data-install><i data-icon="download"></i>Install the free app</button>' +
      '<p class="muted">Opens in one tap from your home screen and works offline.</p></div></div>' +
      "<details class='foot-acc'><summary class='foot-h'>Tools</summary><ul>" +
      '<li><a href="passwords.html">Password generator</a></li><li><a href="passwords.html#checker">How long to crack?</a></li>' +
      '<li><a href="link-checker.html">Is this link safe?</a></li><li><a href="link-checker.html#message">Check a message or screenshot</a></li><li><a href="link-checker.html#qr">Scan a QR code</a></li>' +
      '<li><a href="link-checker.html#clean">Clean a tracking link</a></li><li><a href="footprint.html#photo">What does a photo reveal?</a></li><li><a href="phone-check.html">Is this number a scam?</a></li><li><a href="scam-simulator.html">Scam chat simulator</a></li><li><a href="scan-me.html">Scan me</a></li><li><a href="remove-my-data.html">Remove me from Google</a></li><li><a href="find-my-accounts.html">Find my old accounts</a></li><li><a href="link-checker.html#email">Email header analyser</a></li><li><a href="scams.html#companies">Has a company been hacked?</a></li><li><a href="index.html#exposure">Privacy exposure score</a></li></ul></details>' +
      "<details class='foot-acc'><summary class='foot-h'>Learn</summary><ul>" +
      '<li><a href="help.html">I think I\'ve been scammed</a></li><li><a href="' + (LANG === "it" ? "guide-truffe.html" : "scam-guides.html") + '">Scam guides</a></li><li><a href="phishing.html">Spot phishing</a></li><li><a href="phishing.html#quiz">Phishing quiz</a></li>' +
      '<li><a href="footprint.html">Your digital footprint</a></li><li><a href="scams.html">New Attacks</a></li><li data-nl-link hidden><a href="scams.html#newsletter">Get New Attacks by email</a></li><li><a href="checklist.html">Security checklist</a></li><li><a href="glossary.html">Glossary</a></li><li><a href="#" data-feedback>Send feedback</a></li><li><a href="about.html">About</a></li><li><a href="privacy.html">Privacy &amp; disclaimer</a></li><li><a href="terms.html">Terms &amp; copyright</a></li></ul></details>' +
      "</div>" +
      '<div class="foot-bottom"><span>&copy; ' + new Date().getFullYear() + " " + SITE.name + "™. " + tr("All rights reserved.") + ' <a href="terms.html">' + tr("Terms") + "</a>. " + tr("Information only. No tool can guarantee a site or message is safe.") + "</span>" +
      '<span>Created by <a href="about.html">Diego Valente</a> · <a href="https://www.linkedin.com/in/diego-valente-cyber" target="_blank" rel="noopener">LinkedIn</a> · <a href="mailto:hello@exposedyet.com">hello@exposedyet.com</a> · No cookies. No ads.</span></div></div>';
  }

  function footAcc() {
    const wide = window.matchMedia("(min-width: 761px)");
    const set = () => document.querySelectorAll(".foot-acc").forEach((d) => { d.open = wide.matches; });
    set();
    if (wide.addEventListener) wide.addEventListener("change", set);
  }

  // ---------- Animated network background ----------
  function startBackground() {
    if (!document.querySelector(".bg-glow")) {
      const g = document.createElement("div"); g.className = "bg-glow"; document.body.prepend(g);
      const grid = document.createElement("div"); grid.className = "bg-grid"; document.body.prepend(grid);
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = document.createElement("canvas");
    c.id = "bg-canvas";
    document.body.prepend(c);
    const ctx = c.getContext("2d");
    let w, h, dpr, pts = [];
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
      c.style.width = innerWidth + "px"; c.style.height = innerHeight + "px";
      const n = Math.round(Math.min(70, (innerWidth * innerHeight) / 22000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25 * dpr, vy: (Math.random() - 0.5) * 0.25 * dpr }));
    }
    size();
    addEventListener("resize", size);
    const maxD = 150;
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y) / dpr;
          if (d < maxD) {
            ctx.strokeStyle = "rgba(56,189,248," + (0.16 * (1 - d / maxD)) + ")";
            ctx.lineWidth = dpr;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const p of pts) {
        ctx.fillStyle = "rgba(34,211,238,0.55)";
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    frame();
  }

  // ---------- Reveal on scroll ----------
  function startReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    els.forEach((e) => io.observe(e));
  }

  // ---------- Helpers ----------
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.innerHTML = icon("checkCircle") + "<span></span>";
    toastEl.querySelector("span").textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (_) {} ta.remove();
    }
    toast("Copied to clipboard");
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function fetchTimeout(url, opts, ms) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms || 6000);
    return fetch(url, Object.assign({}, opts, { signal: ctl.signal })).finally(() => clearTimeout(t));
  }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function countUp(el, to, ms, suffix) {
    const start = performance.now();
    const from = 0;
    function step(t) {
      const k = Math.min(1, (t - start) / (ms || 1200));
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e).toLocaleString() + (suffix || "");
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ---------- Shareable score image (drawn on the device, nothing uploaded) ----------
  function wrapText(ctx, text, maxW) {
    const words = String(text).split(" "); const lines = []; let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    return lines;
  }
  async function shareCard(o) {
    // o: { big, small, title, sub, color, kicker, text, url, file }
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) {}
    const S = 1080, c = document.createElement("canvas"); c.width = S; c.height = S;
    const x = c.getContext("2d");
    const bg = x.createLinearGradient(0, 0, S, S); bg.addColorStop(0, "#071226"); bg.addColorStop(1, "#050912");
    x.fillStyle = bg; x.fillRect(0, 0, S, S);
    x.strokeStyle = "rgba(120,170,255,0.07)"; x.lineWidth = 1;
    for (let i = 0; i <= S; i += 54) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, S); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(S, i); x.stroke(); }
    const glow = x.createRadialGradient(S / 2, 470, 40, S / 2, 470, 520); glow.addColorStop(0, "rgba(34,211,238,0.20)"); glow.addColorStop(1, "rgba(34,211,238,0)");
    x.fillStyle = glow; x.fillRect(0, 0, S, S);
    const F = "Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
    // logo + name
    try {
      const svg = logo().replace('class="logo-svg" aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg" width="128" height="128"');
      const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      await img.decode(); x.drawImage(img, 80, 72, 92, 92);
    } catch (e) {}
    x.textBaseline = "middle"; x.font = "800 52px " + F; x.fillStyle = "#e6eefc"; x.fillText("Exposed", 192, 120);
    const w1 = x.measureText("Exposed").width; x.fillStyle = "#22d3ee"; x.fillText("Yet?", 192 + w1, 120);
    // kicker
    x.textAlign = "center"; x.font = "700 34px " + F; x.fillStyle = "#8ea0c0"; x.fillText(String(o.kicker || "").toUpperCase(), S / 2, 270);
    // ring
    const cx = S / 2, cy = 500, r = 175;
    x.lineWidth = 26; x.lineCap = "round"; x.strokeStyle = "rgba(120,170,255,0.14)"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = o.color; x.shadowColor = o.color; x.shadowBlur = 30; x.beginPath(); x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, Math.min(1, o.frac || 0))); x.stroke(); x.shadowBlur = 0;
    x.fillStyle = o.color; x.font = "800 " + (String(o.big).length > 3 ? 120 : 140) + "px " + F; x.fillText(String(o.big), cx, cy - 18);
    x.fillStyle = "#8ea0c0"; x.font = "600 28px " + F; x.fillText(o.small || "", cx, cy + 72);
    // title + sub
    x.fillStyle = o.color; x.font = "800 64px " + F; x.fillText(o.title, cx, 790);
    x.fillStyle = "#c9d6ee"; x.font = "500 34px " + F;
    wrapText(x, o.sub || "", 860).slice(0, 2).forEach((l, i) => x.fillText(l, cx, 865 + i * 46));
    // footer
    x.fillStyle = "#22d3ee"; x.font = "700 36px " + F; x.fillText("exposedyet.com", cx, 1010);
    const blob = await new Promise((res) => c.toBlob(res, "image/png"));
    if (!blob) { copyText(o.text + " " + o.url); return; }
    const file = new File([blob], (o.file || "exposedyet-score") + ".png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "ExposedYet?", text: o.text + " " + o.url }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    try { await navigator.clipboard.writeText(o.text + " " + o.url); toast(tr("Image saved and message copied. Paste it with the image.")); } catch (e) { toast(tr("Image saved")); }
  }

  // a link to a folded section (like #faq) opens it
  function openHashDetails() { const id = decodeURIComponent(location.hash.slice(1)); if (!id) return; const el = document.getElementById(id); if (el && el.tagName === "DETAILS") el.open = true; }
  addEventListener("hashchange", openHashDetails);
  // ---------- Install as an app (no store needed) ----------
  let installEvt = null;
  function standalone() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function plat() {
    const ua = navigator.userAgent;
    return { ios: /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), android: /android/i.test(ua) };
  }
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; showInstall(); });
  addEventListener("appinstalled", () => { installEvt = null; document.querySelectorAll("#install-app, #app-cta").forEach((b) => { b.hidden = true; }); countEvent("app-installed"); });
  // the button shows on every phone (iPhone gets the steps, Android the real install), and on computers only when the browser can install
  function showInstall() {
    if (standalone()) return;
    const p = plat(), can = !!installEvt || p.ios || p.android;
    document.querySelectorAll("#install-app, #app-cta").forEach((b) => { b.hidden = !can; });
  }
  async function doInstall() {
    countEvent("install-click");
    if (installEvt) {
      const e = installEvt; installEvt = null;
      e.prompt();
      try { const r = await e.userChoice; countEvent(r && r.outcome === "accepted" ? "install-accepted" : "install-dismissed"); } catch (x) {}
      return;
    }
    installSheet();
  }
  function installSheet() {
    const old = document.getElementById("inst-sheet");
    if (old) old.remove();
    const p = plat();
    const steps = p.ios ? [
      ["share", tr("Tap the Share button"), tr("The square with an arrow, at the bottom of Safari. If you cannot see it, tap the three dots first.")],
      ["plus", tr("Tap Add to Home Screen"), tr("Scroll down the list if you do not see it straight away.")],
      ["check", tr("Tap Add"), tr("ExposedYet is now on your home screen and opens like any app.")]
    ] : [
      ["menu", tr("Open the browser menu"), tr("The three dots at the top right of Chrome, or the menu button in your browser.")],
      ["download", tr("Tap Install app or Add to Home screen"), tr("The name changes a little between browsers.")],
      ["check", tr("Tap Install"), tr("ExposedYet is now on your home screen and opens like any app.")]
    ];
    const ov = document.createElement("div");
    ov.className = "inst-ov"; ov.id = "inst-sheet";
    ov.innerHTML = '<div class="inst-sheet" role="dialog" aria-modal="true" aria-labelledby="inst-h">' +
      '<div class="inst-top"><span class="brand-logo">' + logo() + '</span><div><b id="inst-h">' + tr("Install ExposedYet") + "</b><small>" + tr("Free, no app store, no sign up. Takes 10 seconds.") + '</small></div><button type="button" class="icon-btn inst-x" aria-label="' + tr("Close") + '">' + icon("x") + "</button></div>" +
      '<ol class="inst-steps">' + steps.map((st, i) => '<li><span class="inst-n">' + (i + 1) + '</span><span class="inst-ic">' + icon(st[0]) + "</span><span><b>" + st[1] + "</b><small>" + st[2] + "</small></span></li>").join("") + "</ol>" +
      '<button type="button" class="btn btn-primary inst-ok">' + tr("Got it") + "</button></div>";
    document.body.appendChild(ov);
    const close = () => { ov.remove(); document.removeEventListener("keydown", esc1); };
    const esc1 = (e) => { if (e.key === "Escape") close(); };
    ov.addEventListener("click", (e) => { if (e.target === ov || e.target.closest(".inst-x, .inst-ok")) close(); });
    document.addEventListener("keydown", esc1);
    ov.querySelector(".inst-ok").focus();
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-install]"); if (b) { e.preventDefault(); doInstall(); } });

  // ---------- Weekly New Attacks email (Brevo) ----------
  // Paste each Brevo subscription form link here (Brevo: Contacts, Forms, Share, the form "action" link).
  // While a link is empty, every sign up box and link for that language stays hidden.
  const NEWSLETTER = {
    en: "https://9df2610b.sibforms.com/serve/MUIFAKsqwFb3q6ZaVq4Gdv48WL_UKfKsvHAaEBBBdKOx1x1m31xJKKt9OIG7bLF9046LCdJIc20bnPMggeCRKwBeQO9sij1_Ol-HIEBoasw4-sTZ3JLLBp0DDM8TAnrUThGyGFnEzAJ-MQri_22e7ZCD2Xa9iHchcr6nMxe2JlEaTif2o28nigXqzWxm0ouy8EVlFaXEfqbRfbwpZw==",
    it: "https://9df2610b.sibforms.com/serve/MUIFAFcHvauW_9_qrhvxm6_Y_N10r0iXaT2jeMZ5N87ULdfsS902IG7L5HN3xrwuaGtQ-6UMIawDIUtGKRcYK-ACK3-DUKXYEFoqgUXZq2p_QpRrcoRimHXgEraCvuFQu0CWMuc8ADl4Zh88xPLhrsoWKcsTy8UE_0JqFEjaST7Yr1o_NQJ7rshNwOFmsQ5Y9EpeSqeLzDHwzXUroQ=="
  };
  const NL_URL = NEWSLETTER[LANG] || "";
  function renderNewsletter() {
    document.querySelectorAll("[data-nl-link]").forEach((a) => { a.hidden = !NL_URL; });
    document.querySelectorAll("[data-newsletter]").forEach((box) => {
      if (!NL_URL) { box.hidden = true; return; }
      box.hidden = false;
      const compact = box.hasAttribute("data-compact");
      box.innerHTML =
        '<div class="nl-head"><span class="nl-ic">' + icon("mail") + "</span><div><h3>" + tr("Get New Attacks by email") + "</h3><p>" +
        tr("One short email every Friday with the week's serious cyber attacks and data breaches, Australia first, and what to do about each one. Free. Unsubscribe in one click.") + "</p></div></div>" +
        '<form class="nl-form" novalidate><label class="sr-only" for="nl-' + (compact ? "c" : "m") + '">' + tr("Your email") + "</label>" +
        '<input type="email" id="nl-' + (compact ? "c" : "m") + '" name="EMAIL" required autocomplete="email" inputmode="email" placeholder="' + tr("you@example.com") + '">' +
        '<input type="text" name="email_address_check" value="" tabindex="-1" autocomplete="off" class="nl-hp" aria-hidden="true">' +
        '<input type="hidden" name="locale" value="' + LANG + '">' +
        '<button class="btn btn-primary" type="submit">' + icon("mail") + tr("Sign me up") + "</button></form>" +
        '<p class="nl-msg" role="status" aria-live="polite"></p>' +
        '<p class="nl-small">' + tr("We will send a confirmation email first. Your address is kept by Brevo, our email service, only to send this email.") + ' <a href="' + ROOT + 'privacy.html#newsletter">' + tr("Privacy") + "</a>" +
        (compact ? "" : ' · <a href="' + ROOT + (LANG === "it" ? "it/" : "") + 'feed.xml">' + tr("Prefer RSS? Follow the feed") + "</a>") + "</p>";
      const form = box.querySelector("form"), msg = box.querySelector(".nl-msg"), btn = form.querySelector("button");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = form.EMAIL.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.className = "nl-msg bad"; msg.textContent = tr("Please enter a valid email address."); form.EMAIL.focus(); return; }
        if (form.email_address_check.value) return;
        btn.disabled = true; msg.className = "nl-msg"; msg.textContent = tr("Signing you up…");
        const fd = new FormData(form);
        let ok = false;
        try {
          const r = await fetch(NL_URL + (NL_URL.includes("?") ? "&" : "?") + "isAjax=1", { method: "POST", body: fd });
          const j = await r.json().catch(() => ({}));
          ok = r.ok && j.success !== false;
        } catch (err) {
          // a plain form post is still delivered when the browser may not read Brevo's answer, so only an offline browser counts as a failure.
          // The confirmation email is the real check.
          ok = navigator.onLine !== false;
        }
        btn.disabled = false;
        if (ok) {
          form.hidden = true; msg.className = "nl-msg good";
          msg.textContent = tr("Almost done. Check your inbox and click the link in our confirmation email. If you cannot see it, look in spam.");
          countEvent("newsletter-signup");
        } else {
          msg.className = "nl-msg bad"; msg.textContent = tr("That did not work. Please try again in a minute.");
        }
      });
    });
  }

  window.SS = { icon, hydrateIcons, toast, copyText, esc, fetchTimeout, store, countUp, SITE, tr, lang: LANG, locale: LOCALE, root: ROOT, shareCard, event: countEvent };

  // ---------- Feedback button ----------
  function renderFeedback() {
    const btn = document.createElement("button");
    btn.className = "fb-btn"; btn.type = "button"; btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-label", tr("Feedback"));
    btn.innerHTML = icon("message") + "<span>" + tr("Feedback") + "</span>";
    const panel = document.createElement("div");
    panel.className = "fb-panel"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", tr("Send feedback"));
    const url = SITE.feedbackUrl || SITE.linkedin;
    const via = SITE.feedbackUrl ? tr("Opens a short form. Takes 30 seconds.") : tr("Opens Diego's LinkedIn profile, where you can send a message.");
    panel.innerHTML = '<div class="fb-head"><b>' + tr("Help make ExposedYet better") + '</b><button type="button" class="icon-btn fb-x" aria-label="' + tr("Close") + '">' + icon("x") + "</button></div>" +
      '<a class="fb-opt" href="' + url + '" target="_blank" rel="noopener">' + icon("sparkles") + "<span><b>" + tr("Suggest a tool or topic") + "</b><small>" + tr("What should we build or explain next?") + "</small></span></a>" +
      '<a class="fb-opt" href="' + url + '" target="_blank" rel="noopener">' + icon("bug") + "<span><b>" + tr("Report a problem") + "</b><small>" + tr("Something broken, wrong or confusing?") + "</small></span></a>" +
      '<a class="fb-opt" href="' + url + '" target="_blank" rel="noopener">' + icon("alert") + "<span><b>" + tr("Share a scam you received") + "</b><small>" + tr("Remove personal details first.") + "</small></span></a>" +
      '<a class="fb-opt" href="mailto:' + SITE.email + '">' + icon("mail") + "<span><b>" + tr("Prefer email?") + "</b><small>" + SITE.email + "</small></span></a>" +
      '<p class="fb-note">' + via + "</p>";
    document.body.appendChild(btn); document.body.appendChild(panel);
    const toggle = (open) => { panel.hidden = !open; btn.setAttribute("aria-expanded", open ? "true" : "false"); if (open) panel.querySelector(".fb-opt").focus(); };
    btn.addEventListener("click", () => toggle(panel.hidden));
    panel.querySelector(".fb-x").addEventListener("click", () => { toggle(false); btn.focus(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { toggle(false); btn.focus(); } });
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-feedback]")) { e.preventDefault(); toggle(true); return; }
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) toggle(false);
    });
  }

  // ---------- Cookie-free visit counter (GoatCounter), no third party script ----------
  function countVisit() {
    try {
      if (!SITE.goatcounter || location.protocol !== "https:") return;
      if (navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1") return; // respect privacy signals
      if (navigator.webdriver) return;
      let ref = "";
      try { const r = new URL(document.referrer); if (r.host !== location.host) ref = r.origin + r.pathname; } catch (e) {}
      const q = new URLSearchParams({ p: location.pathname, t: document.title, r: ref, s: screen.width + "," + screen.height + "," + (window.devicePixelRatio || 1), rnd: Math.random().toString(36).slice(2) });
      const img = new Image();
      img.referrerPolicy = "no-referrer-when-downgrade";
      img.src = SITE.goatcounter + "?" + q.toString();
    } catch (e) {}
  }

  // ---------- Cookie-free event counter (which tools and buttons people use) ----------
  const EV_SENT = {};
  function countEvent(name, once) {
    try {
      if (!name || !SITE.goatcounter || location.protocol !== "https:") return;
      if (navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
      if (navigator.webdriver) return;
      if (once) { if (EV_SENT[name]) return; EV_SENT[name] = 1; }
      const q = new URLSearchParams({ p: name, t: "event: " + name, e: "true", rnd: Math.random().toString(36).slice(2) });
      const img = new Image();
      img.referrerPolicy = "no-referrer-when-downgrade";
      img.src = SITE.goatcounter + "?" + q.toString();
    } catch (e) {}
  }
  // Any element with data-ev="name" sends an event when clicked
  document.addEventListener("click", (e) => { const el = e.target.closest("[data-ev]"); if (el) countEvent(el.getAttribute("data-ev")); }, true);

  document.addEventListener("click", (e) => { const a = e.target.closest("[data-lang]"); if (a) store("ey-lang-dismissed", 1); });

  // hide images that fail to load (flags, breach logos) instead of showing a broken icon
  document.addEventListener("error", (e) => {
    const t = e.target;
    if (t && t.tagName === "IMG" && (t.classList.contains("flag-img") || t.classList.contains("br-logo"))) t.style.display = "none";
  }, true);

  // offline support and "install as app"
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => { navigator.serviceWorker.register(ROOT + "sw.js").catch(() => {}); });
  }

  document.addEventListener("DOMContentLoaded", () => {
    startDomTranslation();
    const main = document.querySelector("main");
    if (main && !main.id) main.id = "main";
    const skip = document.createElement("a");
    skip.className = "skip-link"; skip.href = "#main"; skip.textContent = "Skip to content";
    document.body.prepend(skip);
    renderHeader();
    suggestItalian();
    hydrateIcons();
    startReveal();
    // Below the fold and decorative parts wait for the next task, so the first screen is ready sooner
    setTimeout(() => {
      renderFooter();
      renderNewsletter();
      footAcc();
      openHashDetails();
      showInstall();
      renderFeedback();
      countVisit();
      hydrateIcons();
      startBackground();
    }, 0);
    document.querySelectorAll("[data-count]").forEach((el) => {
      const io = new IntersectionObserver((en) => {
        if (en[0].isIntersecting) { countUp(el, +el.dataset.count, 1400, el.dataset.suffix || ""); io.disconnect(); }
      });
      io.observe(el);
    });
  });
})();
