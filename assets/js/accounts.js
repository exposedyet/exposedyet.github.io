/* ExposedYet: find your forgotten accounts. Everything is saved on this device only. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = (s, v) => SS.tr(s, v);
  const esc = SS.esc;
  const IT = SS.lang === "it";

  const GMAIL_Q = IT
    ? 'subject:(benvenuto OR conferma OR verifica OR registrazione OR attiva OR welcome OR verify OR confirm OR "sign up" OR "your account")'
    : 'subject:(welcome OR verify OR confirm OR "sign up" OR "your account" OR registration OR activate)';
  const OUTLOOK_Q = IT
    ? "subject:benvenuto OR subject:conferma OR subject:verifica OR subject:registrazione OR subject:welcome OR subject:verify OR subject:confirm"
    : "subject:welcome OR subject:verify OR subject:confirm OR subject:registration OR subject:activate";

  // [id, title, why, how, url or null, link label]
  const STEPS = [
    ["inbox", "Search your email inbox", "Almost every account sends a welcome or verification email, so your inbox is a list of accounts you forgot.", "Search with the buttons below, note every service you find, then repeat for every email address you have ever used.", null, null],
    ["google", "Sign in with Google", "Every app and website where you signed in with your Google account.", "Open the page and review the list. Remove access for anything you no longer use.", "https://myaccount.google.com/connections", "Open"],
    ["gpw", "Passwords saved in Google", "Every saved login is an account. Google also flags passwords that leaked or that you reused.", "Scroll the list and run Password Checkup.", "https://passwords.google.com", "Open"],
    ["apple", "Sign in with Apple", "Apps and websites where you used your Apple account.", "On iPhone: Settings, tap your name, Sign-In & Security, Sign in with Apple. Or sign in on the website.", "https://account.apple.com", "Open"],
    ["applepw", "Passwords saved on iPhone or Mac", "Every saved login in your Apple devices.", "Open the Passwords app, or Settings, Passwords on older systems.", null, null],
    ["facebook", "Apps connected to Facebook", "Websites and games where you used Log in with Facebook.", "Review the active and expired apps and remove the ones you do not use.", "https://www.facebook.com/settings/?tab=applications", "Open"],
    ["microsoft", "Apps connected to Microsoft", "Apps that can use your Microsoft, Outlook or Hotmail account.", "Remove access for anything you do not recognise.", "https://account.live.com/consent/Manage", "Open"],
    ["browser", "Passwords saved in your browser", "Your browser remembers logins for sites you may have forgotten.", "Chrome: Settings, Passwords. Firefox: menu, Passwords. Edge: Settings, Passwords. Safari: Settings, Passwords.", null, null],
    ["breach", "Accounts that leaked in data breaches", "Each breach is a site where you had an account, even if you forgot it.", "Run our free email check and add each site to your list below.", "footprint.html#breach", "Check my email"],
    ["names", "Search your old usernames", "Old nicknames and usernames lead to forgotten profiles.", "Use our search builder with each username you remember.", "footprint.html#search", "Search"],
  ];

  const KEY = "ey-accounts";
  let st = { done: {}, list: [] };
  try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && v.done && Array.isArray(v.list)) st = v; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

  function renderSteps() {
    const n = STEPS.filter((x) => st.done[x[0]]).length;
    $("ac-prog").innerHTML = '<div class="rm-bar"><i style="width:' + Math.round((n / STEPS.length) * 100) + '%"></i></div><span>' + esc(T("{n} of {t} done", { n: n, t: STEPS.length })) + "</span>";
    $("ac-steps").innerHTML = STEPS.map(([id, title, why, how, url, label]) => {
      const ext = url && /^https:/.test(url);
      let extra = "";
      if (id === "inbox") extra = '<div class="ac-q">' +
        '<a class="btn btn-primary btn-sm" data-ev="accounts-gmail" href="https://mail.google.com/mail/u/0/#search/' + encodeURIComponent(GMAIL_Q) + '" target="_blank" rel="noopener">' + SS.icon("mail") + esc(T("Open the search in Gmail")) + "</a>" +
        '<button type="button" class="btn btn-ghost btn-sm" id="ac-copy-gmail">' + SS.icon("copy") + esc(T("Copy Gmail search")) + "</button>" +
        '<button type="button" class="btn btn-ghost btn-sm" id="ac-copy-outlook">' + SS.icon("copy") + esc(T("Copy Outlook search")) + "</button></div>";
      return '<div class="rm-item' + (st.done[id] ? " done" : "") + '"><label class="rm-check"><input type="checkbox" data-id="' + id + '"' + (st.done[id] ? " checked" : "") + '><span class="sr-only">' + esc(T("Done")) + "</span></label>" +
        '<div class="rm-body"><h4>' + esc(T(title)) + "</h4><p>" + esc(T(why)) + '</p><p class="rm-how">' + SS.icon("listCheck") + "<span>" + esc(T(how)) + "</span></p>" + extra + "</div>" +
        (url ? '<a class="btn btn-ghost btn-sm rm-go" href="' + esc(url) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(T(label)) + SS.icon(ext ? "external" : "arrow") + "</a>" : "<span></span>") + "</div>";
    }).join("");
    $("ac-steps").querySelectorAll("input[type=checkbox]").forEach((c) => c.addEventListener("change", () => {
      if (c.checked) st.done[c.dataset.id] = 1; else delete st.done[c.dataset.id];
      save(); renderSteps();
    }));
    const g = $("ac-copy-gmail"), o = $("ac-copy-outlook");
    if (g) g.addEventListener("click", () => SS.copyText(GMAIL_Q));
    if (o) o.addEventListener("click", () => SS.copyText(OUTLOOK_Q));
  }

  // ---------- your own list of accounts found ----------
  function renderList() {
    const list = st.list;
    const handled = list.filter((x) => x.s).length;
    $("ac-count").innerHTML = list.length
      ? "<b>" + esc(T(list.length === 1 ? "1 account found" : "{n} accounts found", { n: list.length })) + "</b> · " + esc(T("{n} dealt with", { n: handled }))
      : esc(T("Add each account you find. Your list stays on this device."));
    $("ac-list").innerHTML = list.map((x, i) =>
      '<div class="ac-row' + (x.s ? " ok" : "") + '"><span class="ac-name" translate="no">' + esc(x.n) + "</span>" +
      '<button type="button" class="ac-pill' + (x.s === "del" ? " on" : "") + '" data-i="' + i + '" data-s="del">' + esc(T("Deleted")) + "</button>" +
      '<button type="button" class="ac-pill' + (x.s === "sec" ? " on" : "") + '" data-i="' + i + '" data-s="sec">' + esc(T("Kept and secured")) + "</button>" +
      '<button type="button" class="icon-btn ac-x" data-i="' + i + '" aria-label="' + esc(T("Remove")) + '">' + SS.icon("x") + "</button></div>").join("");
    $("ac-list").querySelectorAll(".ac-pill").forEach((b) => b.addEventListener("click", () => {
      const it = st.list[+b.dataset.i];
      it.s = it.s === b.dataset.s ? "" : b.dataset.s;
      save(); renderList();
    }));
    $("ac-list").querySelectorAll(".ac-x").forEach((b) => b.addEventListener("click", () => { st.list.splice(+b.dataset.i, 1); save(); renderList(); }));
  }
  function add() {
    const inp = $("ac-input");
    const v = inp.value.trim().slice(0, 80);
    if (!v) { inp.focus(); return; }
    if (!st.list.some((x) => x.n.toLowerCase() === v.toLowerCase())) st.list.unshift({ n: v, s: "" });
    inp.value = "";
    save(); renderList(); inp.focus();
    SS.event("accounts-add", true);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("ac-steps")) return;
    renderSteps(); renderList();
    $("ac-form").addEventListener("submit", (e) => { e.preventDefault(); add(); });
    $("ac-clear").addEventListener("click", () => { st = { done: {}, list: [] }; save(); renderSteps(); renderList(); });
  });
})();
