/* ExposedYet "Scan me": one deep scan of what is out there about you.
   Only the email goes out (to XposedOrNot, through footprint.js). Name, city, phone and username stay on this page
   and only build Google searches that open when the person taps them. Nothing is stored. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = (s) => SS.tr(s);
  const esc = SS.esc;
  const g = (q) => "https://www.google.com/search?q=" + encodeURIComponent(q);
  const RAY = "https://myactivity.google.com/results-about-you";

  // people search sites to check, per country: [name, domain, opt out page]
  const BROKERS = {
    us: [["Spokeo", "spokeo.com", "https://www.spokeo.com/optout"], ["Whitepages", "whitepages.com", "https://www.whitepages.com/suppression-requests"],
      ["TruePeopleSearch", "truepeoplesearch.com", "https://www.truepeoplesearch.com/removal"], ["FastPeopleSearch", "fastpeoplesearch.com", "https://www.fastpeoplesearch.com/removal"],
      ["Radaris", "radaris.com", "https://radaris.com/control/privacy"], ["BeenVerified", "beenverified.com", "https://www.beenverified.com/app/optout/search"]],
    uk: [["192.com", "192.com", "https://www.192.com"], ["Radaris", "radaris.com", "https://radaris.com/control/privacy"]],
    au: [["White Pages Australia", "whitepages.com.au", "remove-my-data.html"], ["Radaris", "radaris.com", "https://radaris.com/control/privacy"]],
    it: [["Pagine Bianche", "paginebianche.it", "remove-my-data.html"], ["Radaris", "radaris.com", "https://radaris.com/control/privacy"]],
    other: [["Radaris", "radaris.com", "https://radaris.com/control/privacy"], ["Spokeo", "spokeo.com", "https://www.spokeo.com/optout"]],
  };

  let st = null; // scan state, in memory only
  function fresh() { return { breach: null, pw: null, marks: {}, checks: {}, fixes: [] }; }

  function country() {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (/^Australia\//.test(tz)) return "au";
    if (/^Europe\/(Rome|Vatican|San_Marino)$/.test(tz)) return "it";
    if (/^Europe\/(London|Belfast)$/.test(tz)) return "uk";
    if (/^America\/|^US\//.test(tz)) return "us";
    return SS.lang === "it" ? "it" : "other";
  }

  // ---------- the checks a stranger would run ----------
  function googleChecks(v) {
    const out = [];
    if (v.name) {
      const n = '"' + v.name + '"';
      out.push(["g-name", "search", "Your name on Google", "Everything with your exact name" + (v.city ? " and town" : "") + ".", g(n + (v.city ? ' "' + v.city + '"' : "")), "name"]);
      out.push(["g-img", "eye", "Photos of you", "Images linked to your name.", "https://www.google.com/search?tbm=isch&q=" + encodeURIComponent(n + (v.city ? " " + v.city : "")), "photo"]);
      out.push(["g-social", "users", "Your social media profiles", "Facebook, Instagram, LinkedIn, TikTok and X.", g(n + " (site:facebook.com OR site:instagram.com OR site:linkedin.com OR site:tiktok.com OR site:x.com)"), "social"]);
      out.push(["g-addr", "pin", "Your address or phone next to your name", "Pages that list where you live or how to call you.", g(n + (v.city ? ' "' + v.city + '"' : "") + " (address OR phone OR mobile OR relatives)"), "contact"]);
      out.push(["g-docs", "download", "Documents that mention you", "PDF, Word and Excel files, such as old CVs, minutes and lists.", g(n + " (filetype:pdf OR filetype:doc OR filetype:docx OR filetype:xls OR filetype:xlsx)"), "docs"]);
    }
    if (v.email) {
      out.push(["g-email", "mail", "Where your email appears", "Websites that show your email address in public.", g('"' + v.email + '"'), "contact"]);
      out.push(["g-paste", "database", "Your email in leaked lists", "Paste sites where hackers dump stolen lists.", g('"' + v.email + '" (site:pastebin.com OR site:justpaste.it OR site:ghostbin.com)'), "leak"]);
    }
    if (v.phone) {
      const d = v.phone.replace(/[^\d+]/g, "");
      out.push(["g-phone", "phone", "Where your phone number appears", "Websites that show your number in public.", g('"' + v.phone + '"' + (d && d !== v.phone ? ' OR "' + d + '"' : "")), "contact"]);
    }
    if (v.user) {
      out.push(["g-user", "users", "Your username everywhere", "Accounts and posts that use the same username.", g('"' + v.user + '"'), "user"]);
    }
    return out;
  }

  function row(id, ic, title, desc, url, extra) {
    const m = st.marks[id];
    return '<div class="sm-row' + (m ? " m-" + m : "") + '" data-id="' + id + '">' +
      '<span class="sm-ic">' + SS.icon(ic) + '</span><div class="sm-t"><b>' + esc(T(title)) + "</b><small>" + esc(T(desc)) + "</small></div>" +
      '<div class="sm-acts"><a class="btn btn-ghost btn-sm sm-open" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + SS.icon("external") + esc(T("Open")) + "</a>" +
      '<button type="button" class="sm-mark found" data-m="found" aria-pressed="' + (m === "found") + '">' + esc(T("Found me")) + "</button>" +
      '<button type="button" class="sm-mark clean" data-m="clean" aria-pressed="' + (m === "clean") + '">' + esc(T("Nothing")) + "</button>" +
      (extra || "") + "</div></div>";
  }

  function renderLists(v) {
    const gl = googleChecks(v);
    st.checks = {};
    gl.forEach((c) => { st.checks[c[0]] = { kind: c[5], title: c[2] }; });
    $("sm-google").innerHTML = gl.length ? gl.map((c) => row(c[0], c[1], c[2], c[3], c[4])).join("")
      : '<p class="muted">' + esc(T("Add your name, phone or username above to see these checks.")) + "</p>";
    const list = BROKERS[v.country] || BROKERS.other;
    if (!v.name) {
      $("sm-brokers").innerHTML = '<p class="muted">' + esc(T("Add your full name above to check people search sites.")) + "</p>";
    } else {
      $("sm-brokers").innerHTML = list.map((b) => {
        const id = "b-" + b[1].replace(/\W/g, "");
        st.checks[id] = { kind: "broker", title: b[0], fix: b[2] };
        const remove = '<a class="btn btn-primary btn-sm sm-rm" href="' + esc(b[2]) + '"' + (/^https:/.test(b[2]) ? ' target="_blank" rel="noopener"' : "") + ">" + SS.icon("eyeOff") + esc(T("Remove")) + "</a>";
        return row(id, "userSearch", b[0], T("Search {site} for your name.").replace("{site}", b[1]), g('"' + v.name + '" site:' + b[1]), remove);
      }).join("") + '<a class="tg-all" href="remove-my-data.html">' + esc(T("Every opt out link for your country")) + " " + SS.icon("arrow") + "</a>";
    }
  }

  // ---------- score and fix list ----------
  function score() {
    let s = 0;
    const b = st.breach;
    if (b) { s += Math.min(40, b.n * 6); if (b.pw) s += 10; if (b.hot && b.hot.length) s += 8; }
    if (st.pw && st.pw > 0) s += 15;
    Object.keys(st.marks).forEach((id) => {
      if (st.marks[id] !== "found") return;
      const k = (st.checks[id] || {}).kind;
      s += k === "broker" || k === "contact" || k === "leak" ? 10 : 5;
    });
    return Math.min(100, s);
  }

  function fixes() {
    const f = [];
    const b = st.breach;
    const found = (pred) => Object.keys(st.marks).filter((id) => st.marks[id] === "found" && pred(st.checks[id] || {}));
    if (st.pw > 0) f.push(["bad", "key", "Stop using the leaked password", "Change it on every account that uses it. A password manager makes this easy.", "passwords.html", "Make a strong password"]);
    if (b && b.n) {
      f.push(["bad", "key", b.pw ? "Change the passwords leaked in breaches" : "Change your password on the breached sites", "Start with your email account and anything with money. Never reuse a password.", "help.html#password", "What to do now"]);
      f.push(["warn", "smartphone", "Turn on two step login", "Add a code or passkey to email, banking and social media, so a stolen password alone is useless.", "passwords.html#twofa", "Show me how"]);
      if (b.hot && b.hot.length) f.push(["warn", "alert", "Expect scam messages that use your details", "Scammers use leaked phone numbers, addresses and birthdays to sound real. Never act on a message you did not expect.", "link-checker.html", "Check a message"]);
    }
    const contact = found((c) => c.kind === "contact" || c.kind === "name");
    if (contact.length) f.push(["bad", "eyeOff", "Ask Google to hide your phone, address or email", "Google's free Results about you tool removes results that show your contact details and alerts you when new ones appear.", RAY, "Open Results about you"]);
    found((c) => c.kind === "broker").forEach((id) => {
      const c = st.checks[id];
      f.push(["bad", "userSearch", T("Remove yourself from {site}").replace("{site}", c.title), "Find your listing and use the opt out page. It is free.", c.fix, "Remove"]);
    });
    if (found((c) => c.kind === "leak").length) f.push(["bad", "database", "Your email is in a leaked list", "Change your email password now and turn on two step login.", "help.html#password", "What to do now"]);
    if (found((c) => c.kind === "docs" || c.kind === "photo" || c.kind === "social").length)
      f.push(["warn", "mail", "Ask websites to delete what they show", "Use our free letter to ask any site or company to delete your data.", "remove-my-data.html#letter", "Write the letter"]);
    if (found((c) => c.kind === "user" || c.kind === "social").length)
      f.push(["warn", "search", "Close accounts you no longer use", "Old accounts leak data and can be taken over.", "find-my-accounts.html", "Find my accounts"]);
    if (found(() => true).length) f.push(["info", "refresh", "Clear old Google results after a site deletes them", "Google can show a page for a while after it changes. This tool removes the old copy.", "https://search.google.com/search-console/remove-outdated-content", "Remove outdated result"]);
    return f;
  }

  function render() {
    const s = score();
    const marked = Object.keys(st.marks).length, total = Object.keys(st.checks).length;
    const foundN = Object.keys(st.marks).filter((id) => st.marks[id] === "found").length;
    const fx = fixes();
    const lvl = s >= 50 ? ["bad", "High exposure"] : s >= 20 ? ["warn", "Medium exposure"] : ["good", "Low exposure"];
    const bTxt = st.breach === null ? (st.hasEmail ? "…" : "–") : st.breach === false ? "?" : String(st.breach.n);
    $("sm-dash").innerHTML =
      '<div class="sm-score ' + lvl[0] + '"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="trk"/><circle cx="60" cy="60" r="52" class="val" style="stroke-dasharray:' + (326.7 * s / 100).toFixed(1) + ' 400"/></svg><div><b>' + s + "</b><small>/100</small></div></div>" +
      '<div class="sm-dtxt"><span class="sm-lvl ' + lvl[0] + '">' + esc(T(lvl[1])) + "</span><p>" + esc(T("Your exposure score, from the breaches we found and what you mark below. Higher means more of you is out there.")) + "</p>" +
      '<div class="sm-stats"><div><b>' + esc(bTxt) + "</b><span>" + esc(T("data breaches")) + "</span></div><div><b>" + foundN + "</b><span>" + esc(T("public results")) + "</span></div><div><b>" + marked + "/" + total + "</b><span>" + esc(T("checks done")) + "</span></div><div><b>" + fx.length + "</b><span>" + esc(T("fixes to do")) + "</span></div></div></div>";
    $("sm-fix").innerHTML = fx.length ? fx.map(([c, ic, t, d, u, l]) => {
      const ext = /^https:/.test(u);
      return '<div class="sm-fx ' + c + '"><span class="sm-ic">' + SS.icon(ic) + '</span><div class="sm-t"><b>' + esc(T(t)) + "</b><small>" + esc(T(d)) + '</small></div><a class="btn btn-' + (c === "bad" ? "primary" : "ghost") + ' btn-sm" href="' + esc(u) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(T(l)) + " " + SS.icon(ext ? "external" : "arrow") + "</a></div>";
    }).join("") : '<p class="muted">' + esc(T("Nothing to fix yet. Mark your results above and the fixes appear here.")) + "</p>";
  }

  // ---------- password ----------
  async function sha1(text) {
    const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
  }
  async function checkPw() {
    const pw = $("sm-pw").value, out = $("sm-pw-result");
    if (!pw) { $("sm-pw").focus(); return; }
    SS.event("scanme-password", true);
    out.hidden = false;
    out.innerHTML = '<div class="em-loading">' + SS.icon("radar") + "<span>" + esc(T("Checking known breaches…")) + "</span></div>";
    try {
      const h = await sha1(pw);
      const r = await SS.fetchTimeout("https://api.pwnedpasswords.com/range/" + h.slice(0, 5), { headers: { "Add-Padding": "true" } }, 8000);
      if (!r.ok) throw new Error("status");
      const line = (await r.text()).split("\n").find((l) => l.slice(0, 35) === h.slice(5));
      const c = line ? parseInt(line.split(":")[1], 10) || 0 : 0;
      st.pw = c;
      out.innerHTML = c > 0
        ? '<div class="alert bad">' + SS.icon("alert") + "<div><h4>" + esc(T(c === 1 ? "Leaked! Seen 1 time in data breaches" : "Leaked! Seen " + c.toLocaleString() + " times in data breaches")) + "</h4><p>" + esc(T("Hackers already have this password in their lists, so it would be guessed almost instantly. Stop using it everywhere and change it on any account that uses it.")) + "</p></div></div>"
        : '<div class="alert good">' + SS.icon("checkCircle") + "<div><h4>" + esc(T("Good news: not found in any known breach")) + "</h4><p>" + esc(T("That does not make a weak password strong. See how long it would take a hacker to crack it.")) + "</p></div></div>";
    } catch (e) {
      out.innerHTML = '<div class="alert warn">' + SS.icon("alert") + "<div><h4>" + esc(T("Could not check right now")) + "</h4><p>" + esc(T("Your network or an extension may be blocking the breach database. Try again later.")) + "</p></div></div>";
    }
    render();
  }

  // ---------- start ----------
  function start(e) {
    if (e) e.preventDefault();
    const v = {
      email: $("sm-email").value.trim(), name: $("sm-name").value.trim().replace(/"/g, ""), city: $("sm-city").value.trim().replace(/"/g, ""),
      phone: $("sm-phone").value.trim(), user: $("sm-user").value.trim().replace(/"/g, ""), country: $("sm-country").value,
    };
    if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) { $("sm-email").focus(); SS.toast(T("Enter a valid email address")); return; }
    if (!v.email && !v.name && !v.phone && !v.user) { $("sm-email").focus(); SS.toast(T("Fill in at least your email or your name")); return; }
    SS.event("scanme-run", true);
    st = fresh();
    st.hasEmail = !!v.email;
    $("sm-out").hidden = false;
    renderLists(v);
    if (v.email && window.EmailCheck) {
      window.EmailCheck.run({ input: $("sm-email"), box: $("sm-breach"), btn: null, noNext: true, onDone: (r) => { st.breach = r || false; render(); } });
    } else {
      st.breach = v.email ? false : null;
      $("sm-breach").hidden = false;
      $("sm-breach").innerHTML = '<p class="muted">' + esc(T("Add your email above to check data breaches.")) + "</p>";
    }
    render();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => { const d = $("sm-dash"); window.scrollTo({ top: Math.max(0, d.getBoundingClientRect().top + window.scrollY - 80), behavior: calm ? "auto" : "smooth" }); }, 60);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("sm-form")) return;
    $("sm-country").value = country();
    $("sm-form").addEventListener("submit", start);
    $("sm-pw-form").addEventListener("submit", (e) => { e.preventDefault(); if (st) checkPw(); });
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".sm-mark");
      if (!b || !st) return;
      const r = b.closest(".sm-row"), id = r.dataset.id, m = b.dataset.m;
      st.marks[id] = st.marks[id] === m ? undefined : m;
      if (!st.marks[id]) delete st.marks[id];
      r.classList.remove("m-found", "m-clean");
      if (st.marks[id]) r.classList.add("m-" + st.marks[id]);
      r.querySelectorAll(".sm-mark").forEach((x) => x.setAttribute("aria-pressed", String(st.marks[id] === x.dataset.m)));
      if (m === "found" && st.marks[id]) SS.event("scanme-found-" + id.replace(/^[gb]-/, ""), true);
      render();
    });
    // hand off from the home page email box (kept in this tab only)
    let h = null;
    try { h = sessionStorage.getItem("ey-scan-handoff"); sessionStorage.removeItem("ey-scan-handoff"); } catch (x) {}
    if (h) { try { const o = JSON.parse(h); if (o.e) $("sm-email").value = o.e; } catch (x) {} $("sm-name").focus(); }
  });
})();
