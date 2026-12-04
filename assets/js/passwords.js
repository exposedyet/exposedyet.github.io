/* Password generator, crack time checker, breach check */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);

  // ---------- secure random ----------
  function randInt(n) {
    const max = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    let x;
    do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= max);
    return x % n;
  }

  // ---------- time formatting ----------
  function human(sec) {
    if (!isFinite(sec)) return "forever";
    if (sec < 1) return "Instantly";
    const M = 60, H = 3600, D = 86400, Y = 31557600;
    const units = [[Y * 1e9, "billion years"], [Y * 1e6, "million years"], [Y * 1e3, "thousand years"], [Y * 100, "centuries"], [Y, "years"], [D * 30.44, "months"], [D, "days"], [H, "hours"], [M, "minutes"], [1, "seconds"]];
    if (sec > Y * 13.8e9) return "Longer than the universe has existed";
    if (sec > Y * 1e12) return "Trillions of years";
    for (const [s, name] of units) {
      if (sec >= s) {
        const v = sec / s;
        if (name === "centuries") return Math.floor(v) + " centuries";
        const n = v >= 100 ? Math.round(v) : v >= 10 ? Math.round(v) : Math.round(v * 10) / 10;
        let label = name;
        if (n === 1) label = name.replace(/s$/, "").replace("centurie", "century");
        return n.toLocaleString() + " " + label;
      }
    }
    return "Instantly";
  }
  function timeColor(sec) {
    const D = 86400, Y = 31557600;
    if (sec < D) return "var(--red)";
    if (sec < Y) return "var(--orange)";
    if (sec < Y * 100) return "var(--amber)";
    if (sec < Y * 1e6) return "var(--lime)";
    return "var(--green)";
  }
  const METER_COLORS = ["var(--red)", "var(--orange)", "var(--amber)", "var(--lime)", "var(--green)"];
  function paintMeter(el, level) {
    el.querySelectorAll("i").forEach((seg, i) => {
      const on = i <= level;
      seg.style.background = on ? METER_COLORS[level] : "";
      seg.style.boxShadow = on ? "0 0 12px -2px " + METER_COLORS[level] : "";
    });
  }

  // ---------- GENERATOR ----------
  const SETS = {
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lower: "abcdefghijklmnopqrstuvwxyz",
    digits: "0123456789",
    symbols: "!@#$%^&*()-_=+[]{};:,.?/~",
  };
  const AMBIG = /[0O1lI|]/g;
  let mode = "random", sep = "-", current = "";
  const GPU_RATE = 1e11;

  function genRandom() {
    const len = +$("len").value;
    const chosen = ["upper", "lower", "digits", "symbols"].filter((k) => $("o-" + k).checked);
    if (!chosen.length) { $("o-lower").checked = true; chosen.push("lower"); }
    const sets = chosen.map((k) => $("o-ambig").checked ? SETS[k].replace(AMBIG, "") : SETS[k]);
    const pool = sets.join("");
    let pw;
    // regenerate until every chosen set is present
    for (let tries = 0; tries < 50; tries++) {
      pw = Array.from({ length: len }, () => pool[randInt(pool.length)]).join("");
      if (sets.every((s) => [...pw].some((c) => s.includes(c)))) break;
    }
    return { pw, bits: len * Math.log2(pool.length) };
  }
  function genPhrase() {
    const words = window.EFF_WORDS || [];
    const n = +$("words").value;
    const cap = $("p-cap").checked;
    let parts = Array.from({ length: n }, () => {
      const w = words[randInt(words.length)] || "word";
      return cap ? w[0].toUpperCase() + w.slice(1) : w;
    });
    let bits = n * Math.log2(words.length || 7776);
    if ($("p-num").checked) {
      const i = randInt(parts.length);
      parts[i] = parts[i] + randInt(10);
      bits += Math.log2(10) + Math.log2(n);
    }
    return { pw: parts.join(sep), bits };
  }
  function colorize(pw) {
    return [...pw].map((c) => {
      const e = SS.esc(c);
      if (mode === "phrase" && sep && c === sep) return '<span class="sep">' + (c === " " ? "&nbsp;" : e) + "</span>";
      if (/[0-9]/.test(c)) return '<span class="d">' + e + "</span>";
      if (/[A-Z]/.test(c)) return '<span class="u">' + e + "</span>";
      if (/[a-z]/.test(c)) return '<span class="l">' + e + "</span>";
      if (c === " ") return '<span class="sep">&nbsp;</span>';
      return '<span class="s">' + e + "</span>";
    }).join("");
  }
  const WEAK_PINS = new Set(["1234", "0000", "1111", "1212", "7777", "1004", "2000", "4444", "2222", "6969", "9999", "3333", "5555", "6666", "1122", "1313", "8888", "4321", "2001", "1010", "123456", "654321", "111111", "000000", "123123", "112233", "121212", "696969", "159753", "147258", "789456", "102030", "999999", "555555", "666666", "222222", "333333", "777777", "888888", "444444", "12345678", "11111111", "87654321", "00000000"]);
  function weakPin(p) {
    if (WEAK_PINS.has(p)) return true;
    if (/^(\d)\1+$/.test(p)) return true; // all same digit
    const asc = "01234567890123456789", desc = "98765432109876543210";
    if (asc.includes(p) || desc.includes(p)) return true; // straight runs
    if (p.length === 4 && /^(19[4-9]\d|20[0-3]\d)$/.test(p)) return true; // looks like a year
    if (/^(\d\d)\1+$/.test(p) || /^(\d\d\d)\1+$/.test(p)) return true; // repeating pairs or triples
    return false;
  }
  function genPin() {
    const n = +$("pinlen").value;
    let pin;
    for (let t = 0; t < 100; t++) { pin = Array.from({ length: n }, () => randInt(10)).join(""); if (!weakPin(pin)) break; }
    return { pw: pin, bits: n * Math.log2(10), pin: true };
  }
  function generate() {
    SS.event("tool-password-generate", true);
    const r = mode === "random" ? genRandom() : mode === "phrase" ? genPhrase() : genPin();
    current = r.pw;
    $("gen-pw").innerHTML = colorize(r.pw);
    const bits = r.bits;
    const lvl = bits < 36 ? 0 : bits < 50 ? 1 : bits < 64 ? 2 : bits < 80 ? 3 : 4;
    paintMeter($("gen-meter"), lvl);
    $("gen-strength").textContent = ["Very weak", "Weak", "Okay", "Strong", "Very strong"][lvl];
    $("gen-strength").style.color = METER_COLORS[lvl];
    $("gen-entropy").textContent = Math.round(bits) + " bits of entropy";
    const crack = $("gen-crack");
    if (r.pin) {
      // PINs are protected by attempt limits, so show the guessing odds instead of offline crack time
      const odds = Math.round(Math.pow(10, r.pw.length) / 10);
      $("gen-crack-label").textContent = "Chance a thief guesses it in 10 tries:";
      crack.textContent = "1 in " + odds.toLocaleString();
      crack.style.color = odds >= 100000 ? "var(--green)" : odds >= 1000 ? "var(--lime)" : "var(--amber)";
      $("gen-strength").textContent = r.pw.length >= 6 ? "Good PIN" : "Basic PIN";
      $("gen-strength").style.color = r.pw.length >= 6 ? "var(--green)" : "var(--amber)";
      paintMeter($("gen-meter"), r.pw.length >= 8 ? 4 : r.pw.length >= 6 ? 3 : 2);
      return;
    }
    $("gen-crack-label").textContent = "Time to crack with a GPU rig:";
    const sec = Math.pow(2, bits - 1) / GPU_RATE;
    crack.textContent = human(sec);
    crack.style.color = timeColor(sec);
  }

  // ---------- crack time table ----------
  const CT_COLS = [["Numbers only", 10], ["Lowercase letters", 26], ["Upper and lower case", 52], ["Letters and numbers", 62], ["Letters, numbers, symbols", 94]];
  const CT_MIN = 4, CT_MAX = 18;
  function shortTime(sec) {
    const Y = 31557600;
    if (sec < 1) return "Instantly";
    const u = (n, one, many) => n + " " + (n === 1 ? one : many);
    if (sec < 60) return u(Math.round(sec), "sec", "secs");
    if (sec < 3600) return u(Math.round(sec / 60), "min", "mins");
    if (sec < 86400) return u(Math.round(sec / 3600), "hour", "hours");
    if (sec < 86400 * 30.44) return u(Math.round(sec / 86400), "day", "days");
    if (sec < Y) return u(Math.round(sec / (86400 * 30.44)), "month", "months");
    const y = sec / Y;
    if (y < 1000) return u(Math.round(y), "year", "years");
    if (y < 1e6) return Math.round(y / 1e3) + "k years";
    if (y < 1e9) return Math.round(y / 1e6) + "m years";
    if (y < 1e12) return Math.round(y / 1e9) + "bn years";
    return "Trillions of yrs";
  }
  function renderTable() {
    const t = $("crack-table");
    if (!t) return;
    let html = "<thead><tr><th>Length</th>" + CT_COLS.map((c) => "<th>" + c[0] + "</th>").join("") + "</tr></thead><tbody>";
    for (let L = CT_MIN; L <= CT_MAX; L++) {
      html += '<tr><th scope="row">' + L + (L === CT_MAX ? "+" : "") + "</th>" + CT_COLS.map((c, i) => {
        const sec = Math.pow(c[1], L) / 2 / GPU_RATE;
        return '<td data-l="' + L + '" data-c="' + i + '" style="--c:' + timeColor(sec) + '">' + shortTime(sec) + "</td>";
      }).join("") + "</tr>";
    }
    t.innerHTML = html + "</tbody>";
  }
  function highlightTable(pw) {
    const t = $("crack-table");
    if (!t) return;
    t.querySelectorAll("td.you").forEach((x) => x.classList.remove("you"));
    if (!pw) return;
    const pool = (/[a-z]/.test(pw) ? 26 : 0) + (/[A-Z]/.test(pw) ? 26 : 0) + (/\d/.test(pw) ? 10 : 0) + (/[^A-Za-z0-9]/.test(pw) ? 32 : 0);
    let best = 0, diff = Infinity;
    CT_COLS.forEach((c, i) => { const d = Math.abs(Math.log(c[1]) - Math.log(pool || 10)); if (d < diff) { diff = d; best = i; } });
    const L = Math.max(CT_MIN, Math.min(CT_MAX, pw.length));
    if (pw.length < CT_MIN) return;
    const cell = t.querySelector('td[data-l="' + L + '"][data-c="' + best + '"]');
    if (cell) cell.classList.add("you");
  }
  function setRangeFill(el) {
    const p = ((el.value - el.min) / (el.max - el.min)) * 100;
    el.style.setProperty("--p", p + "%");
  }

  function initGenerator() {
    document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
      mode = b.dataset.mode;
      document.querySelectorAll("[data-mode]").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b ? "true" : "false"); });
      $("opts-random").hidden = mode !== "random";
      $("opts-phrase").hidden = mode !== "phrase";
      $("opts-pin").hidden = mode !== "pin";
      generate();
    }));
    $("p-sep").querySelectorAll("button").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault();
      sep = b.dataset.sep;
      $("p-sep").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      generate();
    }));
    ["len", "words", "pinlen"].forEach((id) => {
      const el = $(id);
      setRangeFill(el);
      el.addEventListener("input", () => { $(id + "-val").textContent = el.value; setRangeFill(el); generate(); });
    });
    ["o-upper", "o-lower", "o-digits", "o-symbols", "o-ambig", "p-cap", "p-num"].forEach((id) => $(id).addEventListener("change", generate));
    $("gen-refresh").addEventListener("click", generate);
    $("gen-copy").addEventListener("click", () => SS.copyText(current));
    generate();
  }

  // ---------- CHECKER ----------
  const ATTACKS = [
    { name: "Online attack, with lockouts", desc: "Guessing on a login page that limits attempts", rate: 100 / 3600, icon: "globe" },
    { name: "Online attack, no lockouts", desc: "Guessing on a site with no protection", rate: 10, icon: "zap" },
    { name: "Stolen database, slow hash", desc: "Leaked passwords stored properly (bcrypt)", rate: 1e4, icon: "database" },
    { name: "Stolen database, one gaming GPU", desc: "Leaked passwords stored with a fast hash", rate: 1e10, icon: "gpu" },
    { name: "Professional cracking rig", desc: "Many GPUs, about 100 billion guesses a second", rate: GPU_RATE, icon: "skull" },
  ];
  const PATTERN_LABEL = { dictionary: "Common word", spatial: "Keyboard pattern", repeat: "Repeated", sequence: "Sequence", regex: "Year", date: "Date", bruteforce: "Random" };
  let zxReady = null;
  function loadZxcvbn() {
    if (window.zxcvbn) return Promise.resolve();
    if (zxReady) return zxReady;
    zxReady = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = SS.root + "assets/vendor/zxcvbn.js";
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    return zxReady;
  }

  function renderAttackers(guesses) {
    const box = $("attackers");
    box.innerHTML = ATTACKS.map((a, i) => {
      return '<div class="atk"><div class="ic">' + SS.icon(a.icon) + '</div><div>' +
        '<div class="top"><span class="name">' + a.name + '</span><span class="t" id="atk-t' + i + '">…</span></div>' +
        '<div class="rate">' + a.desc + '</div><div class="bar"><i id="atk-b' + i + '"></i></div></div></div>';
    }).join("");
    if (guesses != null) updateAttackers(guesses);
  }
  function updateAttackers(guesses) {
    ATTACKS.forEach((a, i) => {
      const sec = guesses / a.rate;
      const t = $("atk-t" + i), b = $("atk-b" + i);
      if (guesses === 0) { t.textContent = "…"; t.style.color = ""; b.style.width = "0"; return; }
      t.textContent = human(sec);
      t.style.color = timeColor(sec);
      // log scale from 1 second to 10^18 seconds
      const pct = Math.max(3, Math.min(100, (Math.log10(Math.max(sec, 1)) / 18) * 100));
      b.style.width = pct + "%";
      b.style.background = timeColor(sec);
    });
  }

  function charChecks(pw) {
    const c = { len: pw.length >= 12, lower: /[a-z]/.test(pw), upper: /[A-Z]/.test(pw), digit: /\d/.test(pw), symbol: /[^A-Za-z0-9]/.test(pw) };
    document.querySelectorAll("#chips .chip").forEach((ch) => {
      const k = ch.dataset.c;
      ch.classList.toggle("on", c[k]);
      ch.querySelector("svg").outerHTML = SS.icon(c[k] ? "check" : "x");
    });
    const lenChip = document.querySelector('#chips [data-c="len"] span');
    if (lenChip) lenChip.textContent = pw.length + " characters" + (pw.length >= 12 ? "" : " (aim for 12+)");
  }

  let showing = false;
  function renderPatterns(result, pw) {
    const wrap = $("patterns-wrap"), box = $("patterns");
    if (!pw) { wrap.hidden = true; return; }
    wrap.hidden = false;
    box.innerHTML = result.sequence.map((m) => {
      let label = PATTERN_LABEL[m.pattern] || m.pattern;
      if (m.pattern === "dictionary") {
        if (m.dictionary_name === "passwords") label = "Common password";
        else if (/names/.test(m.dictionary_name)) label = "Name";
        else if (m.dictionary_name === "us_tv_and_film") label = "Pop culture word";
        if (m.l33t) label += " (l33t)";
        if (m.reversed) label += " (reversed)";
      }
      const token = showing ? SS.esc(m.token) : "•".repeat(m.token.length);
      return '<span class="pat ' + m.pattern + '"><small>' + label + '</small><span translate="no">' + token + "</span></span>";
    }).join("");
  }
  function renderFeedback(result, pw) {
    const fb = $("feedback");
    const w = result.feedback.warning, s = result.feedback.suggestions || [];
    if (!pw || (!w && !s.length)) { fb.hidden = true; return; }
    fb.hidden = false;
    fb.innerHTML = (w ? "<b>" + SS.esc(w) + "</b>" : "<b>Tips to make it stronger</b>") + (s.length ? "<ul>" + s.map((x) => "<li>" + SS.esc(x) + "</li>").join("") + "</ul>" : "");
  }

  let lastResult = null;
  function analyse() {
    const pw = $("pw-input").value;
    $("breach-btn").disabled = !pw;
    clearTimeout(breachTimer);
    $("breach-result").innerHTML = pw ? '<p class="muted" style="font-size:13px;margin:0">' + SS.esc(SS.tr("When you have finished typing, press Check if leaked.")) + "</p>" : "";
    charChecks(pw);
    highlightTable(pw);
    if (!pw) {
      $("crack-time").textContent = "Type to test";
      $("crack-time").style.color = "var(--dim)";
      $("chk-score").textContent = "…";
      $("chk-guesses").textContent = "";
      paintMeter($("chk-meter"), -1);
      updateAttackers(0);
      renderPatterns(null, "");
      $("feedback").hidden = true;
      return;
    }
    if (!window.zxcvbn) { $("crack-time").textContent = "Loading engine…"; loadZxcvbn().then(analyse); return; }
    const r = window.zxcvbn(pw.slice(0, 100));
    lastResult = r;
    const sec = r.guesses / GPU_RATE;
    const t = $("crack-time");
    t.textContent = human(sec);
    t.style.color = timeColor(sec);
    const lvl = r.score;
    paintMeter($("chk-meter"), lvl);
    $("chk-score").textContent = ["Very weak", "Weak", "Okay", "Strong", "Very strong"][lvl];
    $("chk-score").style.color = METER_COLORS[lvl];
    $("chk-guesses").textContent = "≈ 10^" + Math.round(r.guesses_log10) + " guesses needed";
    updateAttackers(r.guesses);
    renderPatterns(r, pw);
    renderFeedback(r, pw);
  }

  // ---------- breach check (k-anonymity) ----------
  async function sha1Hex(str) {
    const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(str));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  }
  const rangeCache = new Map();
  async function pwnedCount(pw) {
    const h = await sha1Hex(pw);
    const prefix = h.slice(0, 5), suffix = h.slice(5);
    let text = rangeCache.get(prefix);
    if (!text) {
      const r = await SS.fetchTimeout("https://api.pwnedpasswords.com/range/" + prefix, { headers: { "Add-Padding": "true" } }, 8000);
      if (!r.ok) throw new Error("bad status");
      text = await r.text();
      rangeCache.set(prefix, text);
    }
    for (const line of text.split("\n")) {
      const [suf, c] = line.trim().split(":");
      if (suf === suffix) return parseInt(c, 10) || 0; // padding rows have a count of 0
    }
    return 0;
  }
  let breachTimer = null;
  function scheduleBreachCheck() {
    clearTimeout(breachTimer);
    if (!$("pw-input").value) return;
    $("breach-result").innerHTML = '<p class="muted" style="font-size:13px;margin:0">' + SS.icon("refresh", "spin").replace("<svg", '<svg style="width:14px;height:14px;display:inline;vertical-align:-2px;margin-right:6px"') + "Checking known breaches…</p>";
    breachTimer = setTimeout(breachCheck, 650);
  }
  async function breachCheck() {
    const pw = $("pw-input").value;
    if (!pw) return;
    const out = $("breach-result"), btn = $("breach-btn");
    btn.disabled = true;
    SS.event("tool-password-leak-check", true);
    out.innerHTML = '<p class="muted" style="font-size:13px;margin:0">' + SS.icon("refresh", "spin").replace("<svg", '<svg style="width:14px;height:14px;display:inline;vertical-align:-2px;margin-right:6px"') + "Checking known breaches…</p>";
    try {
      const count = await pwnedCount(pw);
      if ($("pw-input").value !== pw) return; // the user kept typing; a newer check will run
      if (count > 0) {
        out.innerHTML = '<div class="alert bad">' + SS.icon("alert") + "<div><h4>Leaked! Seen " + count.toLocaleString() + (count === 1 ? " time" : " times") + " in data breaches</h4><p>Hackers already have this password in their lists, so it would be guessed almost instantly no matter how complex it looks. Stop using it everywhere and change it on any account that uses it.</p></div></div>";
        $("crack-time").textContent = "Instantly (already leaked)";
        $("crack-time").style.color = "var(--red)";
      } else {
        out.innerHTML = '<div class="alert good">' + SS.icon("checkCircle") + "<div><h4>Good news: not found in any known breach</h4><p>This password does not appear in Have I Been Pwned's database of leaked passwords. That does not make a weak password strong, so check the crack time above too.</p></div></div>";
      }
    } catch (e) {
      out.innerHTML = '<div class="alert warn">' + SS.icon("alert") + "<div><h4>Could not reach the breach database</h4><p>Your network or an extension may be blocking it. Try again later, or check directly at <a href=\"https://haveibeenpwned.com/Passwords\" target=\"_blank\" rel=\"noopener\">haveibeenpwned.com/Passwords</a>.</p></div></div>";
    }
    btn.disabled = !$("pw-input").value;
  }

  function initChecker() {
    renderAttackers(null);
    const input = $("pw-input");
    input.addEventListener("focus", () => loadZxcvbn().catch(() => {}), { once: true });
    input.addEventListener("input", analyse);
    $("pw-show").addEventListener("click", () => {
      showing = !showing;
      input.type = showing ? "text" : "password";
      $("pw-show").innerHTML = SS.icon(showing ? "eyeOff" : "eye");
      if (lastResult && input.value) renderPatterns(lastResult, input.value);
    });
    $("breach-btn").addEventListener("click", breachCheck);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") breachCheck(); });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderTable();
    initGenerator();
    initChecker();
  });
})();
