/* ExposedYet home page: "Am I exposed?" quick checks (email, password, name). Nothing typed here is stored. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = (s, v) => SS.tr(s, v);
  const esc = SS.esc;
  const g = (q) => "https://www.google.com/search?q=" + encodeURIComponent(q);

  function tabs() {
    const btns = document.querySelectorAll(".hx-tab");
    btns.forEach((b) => b.addEventListener("click", () => {
      btns.forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on ? "true" : "false"); });
      document.querySelectorAll(".hx-panel").forEach((p) => { p.hidden = p.dataset.p !== b.dataset.t; });
      const first = document.querySelector('.hx-panel[data-p="' + b.dataset.t + '"] input');
      if (first && window.innerWidth > 760) first.focus();
    }));
  }

  // ---------- password: Have I Been Pwned "range" check (k-anonymity) ----------
  async function sha1(text) {
    const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
  }
  let pwBusy = false;
  async function checkPassword() {
    const pw = $("hx-pw").value;
    const out = $("hx-pw-result");
    if (!pw) { $("hx-pw").focus(); return; }
    if (pwBusy) return;
    pwBusy = true;
    SS.event("home-leak-password", true);
    out.hidden = false;
    out.innerHTML = '<div class="em-loading">' + SS.icon("radar") + "<span>" + esc(T("Checking known breaches…")) + "</span></div>";
    try {
      const h = await sha1(pw);
      const r = await SS.fetchTimeout("https://api.pwnedpasswords.com/range/" + h.slice(0, 5), { headers: { "Add-Padding": "true" } }, 8000);
      if (!r.ok) throw new Error("status");
      const txt = await r.text();
      const line = txt.split("\n").find((l) => l.slice(0, 35) === h.slice(5));
      const count = line ? parseInt(line.split(":")[1], 10) || 0 : 0;
      if (count > 0) {
        out.innerHTML = '<div class="alert bad">' + SS.icon("alert") + "<div><h4>" + esc(T(count === 1 ? "Leaked! Seen 1 time in data breaches" : "Leaked! Seen " + count.toLocaleString() + " times in data breaches")) + "</h4><p>" +
          esc(T("Hackers already have this password in their lists, so it would be guessed almost instantly. Stop using it everywhere and change it on any account that uses it.")) + "</p>" +
          '<div class="tool-actions" style="margin-top:10px"><a class="btn btn-primary btn-sm" href="passwords.html">' + SS.icon("key") + esc(T("Make a strong new password")) + "</a></div></div></div>";
      } else {
        out.innerHTML = '<div class="alert good">' + SS.icon("checkCircle") + "<div><h4>" + esc(T("Good news: not found in any known breach")) + "</h4><p>" +
          esc(T("That does not make a weak password strong. See how long it would take a hacker to crack it.")) + "</p>" +
          '<div class="tool-actions" style="margin-top:10px"><a class="btn btn-ghost btn-sm" href="passwords.html#checker">' + SS.icon("clock") + esc(T("Test its crack time")) + "</a></div></div></div>";
      }
    } catch (e) {
      out.innerHTML = '<div class="alert warn">' + SS.icon("alert") + "<div><h4>" + esc(T("Could not check right now")) + "</h4><p>" + esc(T("Your network or an extension may be blocking the breach database. Try again later.")) + "</p></div></div>";
    }
    pwBusy = false;
  }

  // ---------- name: the searches a stalker would run ----------
  function searchName() {
    const name = $("hx-name").value.trim().replace(/"/g, "");
    const city = $("hx-city").value.trim().replace(/"/g, "");
    const out = $("hx-name-result");
    if (name.length < 3) { $("hx-name").focus(); SS.toast(T("Enter your full name")); return; }
    SS.event("home-footprint", true);
    const q = '"' + name + '"';
    const items = [
      ["Your name on Google", g(q + (city ? ' "' + city + '"' : "")), "search"],
      ["Photos of you", "https://www.google.com/search?tbm=isch&q=" + encodeURIComponent(q), "eye"],
      ["Social media profiles", g(q + " (site:facebook.com OR site:instagram.com OR site:linkedin.com OR site:tiktok.com OR site:x.com)"), "users"],
      ["People search sites", g(q + " (site:spokeo.com OR site:whitepages.com OR site:truepeoplesearch.com OR site:radaris.com OR site:192.com OR site:paginebianche.it)"), "userSearch"],
      ["Documents that mention you", g(q + " (filetype:pdf OR filetype:doc OR filetype:docx OR filetype:xls)"), "database"],
    ];
    out.hidden = false;
    out.innerHTML = '<div class="hx-links">' + items.map(([l, u, ic]) => '<a class="hx-link" href="' + esc(u) + '" target="_blank" rel="noopener">' + SS.icon(ic) + "<span>" + esc(T(l)) + "</span>" + SS.icon("external") + "</a>").join("") + "</div>" +
      '<div class="tool-actions" style="margin-top:12px"><a class="btn btn-primary btn-sm" id="hx-full-scan" href="footprint.html#search">' + SS.icon("radar") + esc(T("Full footprint scan")) + '</a><a class="btn btn-ghost btn-sm" href="remove-my-data.html">' + SS.icon("eyeOff") + esc(T("Remove my data")) + "</a></div>";
    $("hx-full-scan").addEventListener("click", () => { try { sessionStorage.setItem("ey-name-handoff", JSON.stringify({ n: name, c: city })); } catch (e) {} });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("exposed")) return;
    tabs();
    $("hx-email-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!window.EmailCheck) return;
      window.EmailCheck.run({ input: $("hx-email"), box: $("hx-email-result"), btn: $("hx-email-go"), compact: true });
    });
    $("hx-pw-form").addEventListener("submit", (e) => { e.preventDefault(); checkPassword(); });
    let showing = false;
    $("hx-pw-show").addEventListener("click", () => {
      showing = !showing;
      $("hx-pw").type = showing ? "text" : "password";
      $("hx-pw-show").innerHTML = SS.icon(showing ? "eyeOff" : "eye");
    });
    $("hx-pw").addEventListener("input", () => { $("hx-pw-result").hidden = true; });
    if ($("hx-name-form")) $("hx-name-form").addEventListener("submit", (e) => { e.preventDefault(); searchName(); });
  });
})();
