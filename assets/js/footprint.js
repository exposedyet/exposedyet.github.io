/* Footprint page: email breach handoff + "search yourself" query builder */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => SS.esc(s);
  const g = (q) => "https://www.google.com/search?q=" + encodeURIComponent(q);

  function emailGo() {
    const e = $("email").value.trim();
    if (e && /\S+@\S+\.\S+/.test(e)) SS.copyText(e);
    window.open("https://haveibeenpwned.com/", "_blank", "noopener");
  }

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

  document.addEventListener("DOMContentLoaded", () => {
    $("email-go").addEventListener("click", emailGo);
    $("email").addEventListener("keydown", (e) => { if (e.key === "Enter") emailGo(); });
    ["s-name", "s-email", "s-phone", "s-user", "s-city"].forEach((id) => $(id).addEventListener("input", build));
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
    $("br-status").textContent = "Loading the breach database…";
    loading = SS.fetchTimeout("https://haveibeenpwned.com/api/v3/breaches", {}, 15000)
      .then((r) => { if (!r.ok) throw new Error("status " + r.status); return r.json(); })
      .then((list) => {
        data = list.filter((b) => !b.IsSpamList && !b.IsFabricated);
        $("br-status").textContent = data.length.toLocaleString() + " breaches loaded. Data from Have I Been Pwned.";
        return data;
      })
      .catch(() => {
        loading = null;
        const msg = 'Could not load the breach list from your browser right now. Search it directly on <a href="https://haveibeenpwned.com/PwnedWebsites" target="_blank" rel="noopener">haveibeenpwned.com</a>.';
        $("br-status").innerHTML = msg;
        $("br-latest").innerHTML = '<p class="muted" style="font-size:14px">' + msg + "</p>";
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
    const sec = $("companies");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); latest(); } }, { rootMargin: "200px" });
      io.observe(sec);
    } else latest();
  });
})();
