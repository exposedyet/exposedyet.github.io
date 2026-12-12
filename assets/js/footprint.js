/* Footprint page: email breach handoff + "search yourself" query builder */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => SS.esc(s);
  const g = (q) => "https://www.google.com/search?q=" + encodeURIComponent(q);

  // Email breach check: XposedOrNot free API (no key), details enriched from Have I Been Pwned's public breach list
  const T = (s) => SS.tr(s);
  function hibpButton(e) {
    return '<button type="button" class="btn btn-hibp" data-ev="email-hibp-doublecheck" id="em-hibp">' + SS.icon("shieldCheck") + "<span>" + esc(T("Double check on Have I Been Pwned")) + "<small>" + esc(T("The largest breach database. Your email is copied, just paste it.")) + "</small></span>" + SS.icon("external") + "</button>";
  }
  function bindHibp(e) {
    const b = $("em-hibp");
    if (b) b.addEventListener("click", () => { if (e) SS.copyText(e); window.open("https://haveibeenpwned.com/", "_blank", "noopener"); });
  }
  function names(d) {
    let b = d && d.breaches;
    if (!b) return [];
    if (Array.isArray(b) && Array.isArray(b[0])) b = b[0];
    if (typeof b === "string") b = b.split(/[;,]/);
    return (Array.isArray(b) ? b : []).map((x) => String(x).trim()).filter(Boolean);
  }
  function nextSteps() {
    const items = [["find-my-accounts.html", "search", "Find your forgotten accounts", "Old accounts you no longer use are easy targets."],
      ["footprint.html#search", "userSearch", "See what is public about your name", "Search yourself like a stalker would."],
      ["remove-my-data.html", "eyeOff", "Remove your data", "Opt out of people search sites and Google results."]];
    return '<div class="em-next"><h4>' + SS.icon("arrow") + esc(T("Next steps")) + '</h4><div class="em-next-grid">' + items.map(([h, ic, t, d]) =>
      '<a class="em-next-card" data-ev="email-next-' + h.split(/[.#]/)[0] + '" href="' + h + '"><span class="qi">' + SS.icon(ic) + "</span><span><b>" + esc(T(t)) + "</b><small>" + esc(T(d)) + "</small></span></a>").join("") + "</div></div>";
  }
  function tiles(list, matched) {
    const has = (b, c) => (b.DataClasses || []).indexOf(c) >= 0;
    const cnt = (c) => matched.filter((b) => has(b, c)).length;
    const years = matched.map((b) => parseInt(String(b.BreachDate || "").slice(0, 4), 10)).filter((y) => y > 1990);
    const t = [
      [list.length, "data breaches", "warn"],
      [cnt("Passwords"), "with your password", "bad"],
      [cnt("Phone numbers"), "with your phone number", "bad"],
    ];
    const addr = cnt("Physical addresses"), dob = cnt("Dates of birth");
    if (addr) t.push([addr, "with your home address", "bad"]);
    if (dob) t.push([dob, "with your date of birth", "bad"]);
    if (years.length) t.push([Math.min.apply(null, years), "oldest leak", "info"]);
    return '<div class="em-tiles">' + t.map(([v, l, c]) => '<div class="em-tile ' + (v ? c : "zero") + '"><b>' + esc(String(v)) + "</b><span>" + esc(T(l)) + "</span></div>").join("") + "</div>";
  }
  let busy = false;
  // opts: { input, box, btn, compact } so the home page can run the same check in a smaller format
  async function emailCheck(opts) {
    const input = opts.input, box = opts.box, btn = opts.btn, compact = !!opts.compact;
    const e = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { input.focus(); SS.toast(T("Enter a valid email address")); return; }
    if (busy) return;
    busy = true;
    if (btn) btn.disabled = true;
    SS.event(compact ? "home-leak-email" : "tool-email-check", true);
    box.hidden = false;
    box.innerHTML = '<div class="em-loading">' + SS.icon("radar") + "<span>" + esc(T("Searching known data breaches…")) + "</span></div>";
    let list = null, status = 0;
    try {
      const r = await SS.fetchTimeout("https://api.xposedornot.com/v1/check-email/" + encodeURIComponent(e), {}, 15000);
      status = r.status;
      if (r.status === 404) list = [];
      else if (r.ok) { const d = await r.json(); list = d && d.Error ? [] : names(d); }
    } catch (x) { status = -1; }
    if (btn) btn.disabled = false;
    busy = false;
    if (list === null) {
      const msg = status === 429 ? T("Too many checks from your connection right now. Wait a few minutes and try again, or use Have I Been Pwned.")
        : T("The breach database could not be reached from your browser. An ad blocker or network filter may be blocking it. You can still check on Have I Been Pwned.");
      box.innerHTML = '<div class="alert warn">' + SS.icon("alert") + "<div><h4>" + esc(T("Could not check right now")) + "</h4><p>" + esc(msg) + '</p><div class="tool-actions" style="margin-top:10px">' + hibpButton(e) + "</div></div></div>";
      bindHibp(e); return;
    }
    if (!list.length) {
      box.innerHTML = '<div class="alert good">' + SS.icon("checkCircle") + "<div><h4>" + esc(T("Good news: no known breaches found")) + "</h4><p>" + esc(T("This email is not in the breaches this database knows about. That is not a guarantee: Have I Been Pwned is larger and may know breaches this one does not, and some breaches are never made public. Press Double check to be sure.")) + '</p><div class="tool-actions" style="margin-top:10px">' + hibpButton(e) + "</div></div></div>" + (compact ? "" : nextSteps());
      bindHibp(e); return;
    }
    // enrich with Have I Been Pwned details where the names match
    let all = [];
    try { all = await window.Breaches.load(); } catch (x) { all = []; }
    const key = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const idx = {};
    all.forEach((b) => { idx[key(b.Name)] = b; idx[key(b.Title)] = idx[key(b.Title)] || b; });
    const matched = [], other = [];
    list.forEach((n) => { const b = idx[key(n)]; if (b && !matched.includes(b)) matched.push(b); else if (!b) other.push(n); });
    matched.sort((a, b) => Date.parse(b.BreachDate) - Date.parse(a.BreachDate));
    const leaked = {};
    matched.forEach((b) => (b.DataClasses || []).forEach((c) => { leaked[c] = 1; }));
    const hot = Object.keys(leaked).filter((c) => /password|phone|physical address|dates\? of birth|credit card|bank|security questions|government issued|passport/i.test(c));
    const n = list.length;
    let html = '<div class="alert bad">' + SS.icon("alert") + "<div><h4>" + esc(T(n === 1 ? "Found in at least 1 data breach" : "Found in at least {n} data breaches").replace("{n}", n)) + "</h4><p>" +
      esc(T("Your email appeared in these leaks. Change the password on these sites and anywhere you used the same one, and turn on two factor authentication.")) + "</p>" +
      '<p class="em-note">' + SS.icon("info") + "<span>" + esc(T("No database knows every breach. Have I Been Pwned is the largest and often finds more, so press Double check to see the full list.")) + "</span></p>" +
      (hot.length ? '<p class="em-hot"><b>' + esc(T("Leaked data includes:")) + '</b> <span translate="no">' + hot.map(esc).join(", ") + "</span></p>" : "") +
      '<div class="tool-actions" style="margin-top:12px">' + hibpButton(e) + '<a class="btn btn-ghost btn-sm" href="help.html#password">' + SS.icon("listCheck") + esc(T("What to do now")) + "</a></div></div></div>";
    html += '<h4 class="em-tiles-h">' + esc(T("What leaked about you")) + "</h4>" + tiles(list, matched);
    if (compact) {
      const shown = matched.map((b) => b.Title).concat(other);
      html += '<div class="em-chips" translate="no">' + shown.slice(0, 10).map((x) => '<span class="em-chip">' + esc(x) + "</span>").join("") + (shown.length > 10 ? '<span class="em-chip more">+' + (shown.length - 10) + "</span>" : "") + "</div>" +
        '<div class="tool-actions" style="margin-top:14px"><a class="btn btn-primary btn-sm" id="em-full" href="footprint.html#breach">' + SS.icon("database") + esc(T("See the full report")) + '</a><a class="btn btn-ghost btn-sm" href="find-my-accounts.html">' + SS.icon("search") + esc(T("Find your forgotten accounts")) + "</a></div>";
    } else {
      if (matched.length) html += '<div class="breach-grid">' + matched.map(window.Breaches.card).join("") + "</div>";
      if (other.length) html += '<p class="muted em-other">' + esc(T("Also found in:")) + ' <span translate="no">' + other.map(esc).join(", ") + "</span></p>";
      html += nextSteps();
    }
    box.innerHTML = html;
    bindHibp(e);
    const full = document.getElementById("em-full");
    if (full) full.addEventListener("click", () => { try { sessionStorage.setItem("ey-email-handoff", e); } catch (x) {} });
  }
  function emailGo() { emailCheck({ input: $("email"), box: $("email-result"), btn: $("email-go") }); }
  window.EmailCheck = { run: emailCheck };

  function build() {
    const name = $("s-name").value.trim();
    const email = $("s-email").value.trim();
    const phone = $("s-phone").value.trim();
    const user = $("s-user").value.trim();
    const city = $("s-city").value.trim();
    const items = [];
    if (name) {
      const n = '"' + name + '"';
      items.push(["Everything with your exact name", g(n + (city ? ' "' + city + '"' : "")), "search"]);
      items.push(["Your name on social media", g(n + " (site:facebook.com OR site:instagram.com OR site:linkedin.com OR site:x.com OR site:tiktok.com)"), "users"]);
      items.push(["Images of you", "https://www.google.com/search?tbm=isch&q=" + encodeURIComponent(n + (city ? " " + city : "")), "eye"]);
      items.push(["Documents mentioning you (PDF, Word)", g(n + " (filetype:pdf OR filetype:doc OR filetype:docx OR filetype:xls)"), "download"]);
      items.push(["People search and address sites", g(n + (city ? ' "' + city + '"' : "") + " (address OR phone OR \"age\" OR relatives)"), "pin"]);
      items.push(["News mentions", "https://news.google.com/search?q=" + encodeURIComponent(n), "message"]);
    }
    if (email) {
      items.push(["Where your email appears", g('"' + email + '"'), "mail"]);
      items.push(["Your email in leaked lists (paste sites)", g('"' + email + '" (site:pastebin.com OR site:ghostbin.com OR site:justpaste.it)'), "database"]);
    }
    if (phone) {
      const digits = phone.replace(/[^\d+]/g, "");
      items.push(["Where your phone number appears", g('"' + phone + '"' + (digits !== phone ? ' OR "' + digits + '"' : "")), "phone"]);
    }
    if (user) {
      items.push(["Your username everywhere", g('"' + user + '"'), "users"]);
      items.push(["Username on forums and gaming sites", g('"' + user + '" (site:reddit.com OR site:github.com OR site:steamcommunity.com OR site:twitch.tv OR site:discord.com)'), "monitor"]);
    }
    const box = $("search-buttons");
    if (!items.length) { box.innerHTML = '<p class="muted" style="grid-column:1/-1;margin:0">Start typing above and search buttons will appear here.</p>'; return; }
    box.innerHTML = items.map(([t, u, ic]) => '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + SS.icon(ic) + esc(t) + "</a>").join("");
  }

  // Pressing the Search key on a phone keyboard, or the Search me button, takes you to the searches that were built
  function goToSearches() {
    const box = $("search-buttons"), first = box && box.querySelector("a");
    if (!first) { $("s-name").focus(); SS.toast(T("Fill in at least one box above")); return; }
    SS.event("tool-search-yourself", true);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, box.getBoundingClientRect().top + window.scrollY - 90), behavior: calm ? "auto" : "smooth" });
    box.classList.remove("sb-flash"); void box.offsetWidth; box.classList.add("sb-flash");
    setTimeout(() => { try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); } }, calm ? 0 : 350);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("email-go")) return;
    $("email-go").addEventListener("click", emailGo);
    $("email").addEventListener("keydown", (e) => { if (e.key === "Enter") emailGo(); });
    ["s-name", "s-email", "s-phone", "s-user", "s-city"].forEach((id) => $(id).addEventListener("input", build));
    const sf = $("s-form");
    if (sf) sf.addEventListener("submit", (e) => { e.preventDefault(); build(); goToSearches(); });
    // hand offs from the home page (kept in this tab only, never in the address bar)
    let he = null, hn = null;
    try { he = sessionStorage.getItem("ey-email-handoff"); hn = sessionStorage.getItem("ey-name-handoff"); sessionStorage.removeItem("ey-email-handoff"); sessionStorage.removeItem("ey-name-handoff"); } catch (x) {}
    if (he) { $("email").value = he; setTimeout(emailGo, 300); }
    if (hn) {
      try { const o = JSON.parse(hn); $("s-name").value = o.n || ""; $("s-city").value = o.c || ""; } catch (x) {}
      build();
      setTimeout(() => { const sec = $("search"); if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" }); }, 400);
    }
  });
})();

/* Company breach search using the public Have I Been Pwned breach list (no key needed) */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => SS.esc(s);
  let data = null, loading = null;
  function load() {
    if (data) return Promise.resolve(data);
    if (loading) return loading;
    const st = $("br-status");
    if (st) st.textContent = SS.tr("Loading the breach database…");
    loading = SS.fetchTimeout("https://haveibeenpwned.com/api/v3/breaches", {}, 15000)
      .then((r) => { if (!r.ok) throw new Error("status " + r.status); return r.json(); })
      .then((list) => {
        data = list.filter((b) => !b.IsSpamList && !b.IsFabricated);
        if ($("br-status")) $("br-status").textContent = data.length.toLocaleString() + " breaches loaded. Data from Have I Been Pwned.";
        return data;
      })
      .catch(() => {
        loading = null;
        const msg = 'Could not load the breach list from your browser right now. Search it directly on <a href="https://haveibeenpwned.com/PwnedWebsites" target="_blank" rel="noopener">haveibeenpwned.com</a>.';
        if ($("br-status")) $("br-status").innerHTML = msg;
        if ($("br-latest")) $("br-latest").innerHTML = '<p class="muted" style="font-size:14px">' + msg + "</p>";
        throw new Error("load failed");
      });
    return loading;
  }
  function plain(html) {
    try { return new DOMParser().parseFromString(html || "", "text/html").body.textContent || ""; } catch (e) { return ""; }
  }
  function fmtCount(n) {
    if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, "") + " billion";
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + " million";
    return n.toLocaleString();
  }
  function fmtDate(d) {
    const t = Date.parse(d);
    return isNaN(t) ? d : new Date(t).toLocaleDateString(SS.locale, { year: "numeric", month: "short", day: "numeric" });
  }
  const SENSITIVE = /password|credit card|bank|financial|security questions|passport|government issued|social security|health|biometric|partial credit/i;
  function card(b) {
    const desc = plain(b.Description);
    const classes = (b.DataClasses || []).slice(0, 10).map((c) => '<span class="dc' + (SENSITIVE.test(c) ? " dc-hot" : "") + '">' + esc(c) + "</span>").join("");
    const logo = b.LogoPath && /^https:\/\//.test(b.LogoPath) ? '<img class="br-logo" src="' + esc(b.LogoPath) + '" alt="" loading="lazy">' : '<span class="br-logo br-logo-x">' + esc((b.Title || "?").slice(0, 1)) + "</span>";
    return '<article class="breach">' +
      '<div class="br-head">' + logo + '<div style="min-width:0"><h4>' + esc(b.Title) + (b.IsVerified ? "" : ' <span class="tag paid">Unverified</span>') + '</h4><div class="muted" style="font-size:13px">' + esc(b.Domain || "No website") + "</div></div></div>" +
      '<div class="br-stats"><div><b>' + esc(fmtCount(b.PwnCount || 0)) + '</b><span>accounts</span></div><div><b>' + esc(fmtDate(b.BreachDate)) + '</b><span>breach date</span></div></div>' +
      '<p class="br-desc" translate="no">' + esc(desc.length > 260 ? desc.slice(0, 260) + "…" : desc) + "</p>" +
      '<div class="dcs" translate="no">' + classes + "</div></article>";
  }
  function search(q) {
    q = q.trim().toLowerCase();
    const box = $("br-results");
    if (!q) { box.innerHTML = ""; return; }
    load().then((list) => {
      if ($("br-input").value.trim().toLowerCase() !== q) return;
      const hits = list.filter((b) => (b.Title || "").toLowerCase().includes(q) || (b.Name || "").toLowerCase().includes(q) || (b.Domain || "").toLowerCase().includes(q))
        .sort((a, b) => {
          const ea = (a.Title || "").toLowerCase() === q || (a.Domain || "").toLowerCase().startsWith(q) ? 1 : 0;
          const eb = (b.Title || "").toLowerCase() === q || (b.Domain || "").toLowerCase().startsWith(q) ? 1 : 0;
          return eb - ea || (b.PwnCount || 0) - (a.PwnCount || 0);
        }).slice(0, 8);
      box.innerHTML = hits.length ? hits.map(card).join("") :
        '<div class="alert good" style="grid-column:1/-1">' + SS.icon("checkCircle") + "<div><h4>No breach found for \"" + esc(q) + "\"</h4><p>It is not in Have I Been Pwned's list. That is good news, but not a guarantee: some breaches are never made public.</p></div></div>";
    }).catch(() => {});
  }
  window.Breaches = { load, card };
  function latest() {
    load().then((list) => {
      const top = list.slice().sort((a, b) => Date.parse(b.AddedDate) - Date.parse(a.AddedDate)).slice(0, 6);
      $("br-latest").innerHTML = top.map(card).join("");
    }).catch(() => {});
  }
  document.addEventListener("DOMContentLoaded", () => {
    const input = $("br-input");
    if (!input) return;
    let t;
    input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => search(input.value), 200); });
    input.addEventListener("focus", () => load().catch(() => {}), { once: true });
    // the Search key searches now and puts the phone keyboard away, instead of doing nothing
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); clearTimeout(t); search(input.value); input.blur(); } });
    const sec = $("companies");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); latest(); } }, { rootMargin: "200px" });
      io.observe(sec);
    } else latest();
  });
})();
