/* Recent breaches view on the Scam Alerts page. Reads window.BREACHES, which the
   daily job writes. Everything here is plain reading: nothing is sent anywhere. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = (s, v) => SS.tr(s, v);
  const esc = SS.esc;

  const COUNTRIES = [
    ["AU", "Australia"], ["UK", "United Kingdom"], ["US", "United States"],
    ["IT", "Italy"], ["GLOBAL", "Worldwide"],
  ];

  // what leaked, in words
  const KIND = {
    email: "email addresses", password: "passwords", name: "full names",
    user: "usernames",
    phone: "phone numbers", address: "home addresses", dob: "dates of birth",
    card: "card or bank details", gov: "ID document numbers", security: "security questions",
    ip: "IP addresses", location: "locations", social: "social media profiles",
    job: "job details", gender: "gender", health: "health details",
  };

  // the one thing worth doing, and where it goes on this site
  const ACTION = {
    password: {
      head: "Change that password, and anywhere you reused it",
      body: "Passwords were taken. If you used the same one anywhere else, change it there too: that is how one breach turns into several.",
      link: "passwords.html", cta: "Check and build a password",
    },
    card: {
      head: "Watch your statements",
      body: "Card or bank details were taken. Check your statements for payments you do not recognise and tell your bank straight away if you see one.",
      link: "help.html", cta: "What to do about money",
    },
    gov: {
      head: "Treat your ID as exposed",
      body: "ID document numbers were taken. You cannot reset those, so expect convincing approaches that quote your real details, and be slow to trust anyone who already knows them.",
      link: "help.html", cta: "Identity recovery steps",
    },
    phone: {
      head: "Expect scam calls and texts",
      body: "Phone numbers were taken. There is nothing to change, but calls and texts that already know your name are more likely from here.",
      link: "phone-check.html", cta: "Check a number",
    },
    health: {
      head: "Nothing to change, but be careful who you trust",
      body: "Health details were taken. There is nothing you can reset. Be wary of anyone contacting you who seems to know about your care.",
      link: "link-checker.html#message", cta: "Check a message",
    },
    address: {
      head: "Nothing to change here",
      body: "Names, addresses or dates of birth were taken. You cannot reset those, so there is no password to change. What they are worth to a scammer is sounding convincing, so treat calls and letters that quote your details with more suspicion, not less.",
      link: "remove-my-data.html", cta: "Get your details taken down",
    },
    email: {
      head: "Expect more phishing",
      body: "Email addresses were taken. There is nothing to change, but more convincing scam email is likely, so check anything that asks you to log in or pay.",
      link: "link-checker.html", cta: "Check a message or link",
    },
    none: {
      head: "There is nothing you need to do",
      body: "Nothing was taken that you can change or reset. It is worth knowing about, and that is all.",
      link: "", cta: "",
    },
  };

  // worst first: whatever you can still act on beats whatever you cannot
  const ORDER = ["card", "gov", "password", "health", "phone", "address", "email"];
  function pick(kinds) {
    const k = kinds || [];
    return ORDER.find((a) => k.indexOf(a) > -1) || "none";
  }

  const data = () => (window.BREACHES && window.BREACHES.items) || [];
  const note = (title) => ((window.BREACH_NOTES && window.BREACH_NOTES.notes) || {})[title] || "";
  function num(n) {
    try { return n.toLocaleString(SS.locale); } catch (e) { return String(n); }
  }
  function when(iso) {
    if (!iso) return "";
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    try { return d.toLocaleDateString(SS.locale, { year: "numeric", month: "long", day: "numeric" }); }
    catch (e) { return iso; }
  }
  function kindList(codes) {
    const words = codes.map((c) => T(KIND[c] || c));
    if (!words.length) return T("account details");
    if (words.length === 1) return words[0];
    return words.slice(0, -1).join(", ") + " " + T("and") + " " + words[words.length - 1];
  }

  function card(b) {
    const act = ACTION[pick(b.k)] || ACTION.none;
    const accounts = b.n ? num(b.n) : "";
    const said = note(b.t);
    return '<article class="bn-item' + (said ? " bn-picked" : "") + '">' +
      '<div class="bn-head"><h3>' + esc(b.t) + "</h3>" +
      '<span class="bn-when">' + esc(T("Made public {date}", { date: when(b.d) })) + "</span></div>" +
      (b.w ? '<p class="bn-site mono">' + esc(b.w) + "</p>" : "") +
      (said ? '<p class="bn-said"><b>' + esc(T("Worth knowing")) + ".</b> " + esc(T(said)) + "</p>" : "") +
      '<dl class="bn-facts">' +
      "<dt>" + esc(T("What happened")) + "</dt><dd>" +
      esc(T("{site} was breached.", { site: b.t })) + " " +
      (b.b ? esc(T("When it happened: {date}.", { date: when(b.b) })) + " " : "") +
      esc(T("What was taken: {what}.", { what: kindList(b.k) })) +
      (accounts ? " " + esc(T("{n} accounts are in the list.", { n: accounts })) : "") +
      (b.m ? " " + esc(T("This one came from malware on people's own devices, not from the company.")) : "") +
      "</dd>" +
      "<dt>" + esc(T("Were you caught in it?")) + "</dt><dd>" +
      esc(T("Put your email address into the breach check. It searches a public leak database, which does not cover every breach, so it may not name this one.")) +
      ' <a href="footprint.html#breach" data-ev="breach-news-check">' + esc(T("Check my email")) + "</a></dd>" +
      "<dt>" + esc(T("What to do")) + "</dt><dd><b>" + esc(T(act.head)) + ".</b> " + esc(T(act.body)) +
      (act.link ? ' <a href="' + act.link + '" data-ev="breach-news-act">' + esc(T(act.cta)) + "</a>" : "") +
      "</dd></dl></article>";
  }

  function empty() {
    return '<div class="alert info"><i data-icon="info"></i><div><h3>' +
      esc(T("Nothing collected yet")) + "</h3><p>" +
      esc(T("This list is refreshed every morning. Until the first run finishes there is nothing to show here.")) +
      ' <a href="footprint.html#companies">' + esc(T("You can look up a company yourself")) + "</a>.</p></div></div>";
  }
  function none(country) {
    return '<div class="alert good"><i data-icon="checkCircle"></i><div><h3>' +
      esc(T("Nothing recent here")) + "</h3><p>" +
      esc(T("{place}: nothing new has been added to the list lately.", { place: T(country) })) +
      "</p></div></div>";
  }

  function render(code) {
    const host = $("bn-list");
    if (!host) return;
    const all = data();
    if (!all.length) { host.innerHTML = empty(); SS.hydrateIcons(host); return; }
    const list = all.filter((b) => b.c === code);
    const label = (COUNTRIES.find((c) => c[0] === code) || ["", ""])[1];
    host.innerHTML = list.length ? list.map(card).join("") : none(label);
    SS.hydrateIcons(host);
  }

  function counts() {
    const all = data(), out = {};
    COUNTRIES.forEach(([code]) => { out[code] = all.filter((b) => b.c === code).length; });
    return out;
  }

  function buildTabs() {
    const bar = $("bn-tabs");
    if (!bar) return;
    // with nothing collected yet, five tabs all reading zero are just noise
    if (!data().length) { bar.hidden = true; return; }
    bar.hidden = false;
    const n = counts();
    const first = Math.max(0, COUNTRIES.findIndex(([code]) => n[code] > 0));
    bar.innerHTML = COUNTRIES.map(([code, label], i) =>
      '<button class="tab' + (i === first ? " on" : "") + '" role="tab" aria-selected="' + (i === first) + '" data-c="' + code + '">' +
      esc(T(label)) + ' <span class="bn-n">' + (n[code] || 0) + "</span></button>").join("");
    bar.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      bar.querySelectorAll("button").forEach((o) => {
        const on = o === b;
        o.classList.toggle("on", on);
        o.setAttribute("aria-selected", on ? "true" : "false");
      });
      SS.event("breach-news-country", true);
      render(b.dataset.c);
    }));
  }

  function opening() {
    const n = counts();
    const hit = COUNTRIES.find(([code]) => n[code] > 0);
    return (hit || COUNTRIES[0])[0];
  }

  function stamp() {
    const el = $("bn-stamp");
    if (!el) return;
    const g = window.BREACHES && window.BREACHES.generated;
    if (!g || !data().length) { el.textContent = ""; el.hidden = true; return; }
    el.hidden = false;
    el.textContent = T("Updated {date}. Source: Have I Been Pwned.", { date: when(g.slice(0, 10)) });
  }

  function views() {
    const bar = $("sa-views");
    if (!bar) return;
    bar.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      const v = b.dataset.v;
      bar.querySelectorAll("button").forEach((o) => {
        const on = o === b;
        o.classList.toggle("on", on);
        o.setAttribute("aria-selected", on ? "true" : "false");
      });
      $("sa-week").hidden = v !== "week";
      $("sa-breaches").hidden = v !== "breaches";
      if (v === "breaches") SS.event("breach-news-open", true);
      try { history.replaceState(null, "", v === "week" ? location.pathname : "#breaches"); } catch (e) {}
    }));
    // show how much is in there, so the second view does not look empty or optional
    const bb = bar.querySelector('[data-v="breaches"]');
    if (bb && data().length && !bb.querySelector(".bn-n")) bb.insertAdjacentHTML("beforeend", ' <span class="bn-n">' + data().length + "</span>");
    const follow = () => {
      if (location.hash !== "#breaches") return;
      if (bb && bb.getAttribute("aria-selected") !== "true") bb.click();
      const host = $("sa-views");
      if (host && host.scrollIntoView && document.readyState === "complete") host.scrollIntoView({ block: "start" });
    };
    follow();
    // the footer link points here too, and on this page it only changes the hash
    window.addEventListener("hashchange", follow);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("bn-list")) return;
    const note = document.querySelector("#sa-breaches .bn-note");
    if (note) note.hidden = !data().length;
    buildTabs();
    render(opening());
    stamp();
    views();
  });
})();
