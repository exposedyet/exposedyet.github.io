/* Have I Been Pwned's public breach list (no key needed): company breach search on the New Attacks page,
   and window.Breaches, which the email check on the home page and the footprint page uses for breach details. */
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
    if (sec && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); latest(); } }, { rootMargin: "200px" });
      io.observe(sec);
    } else latest();
  });
})();
