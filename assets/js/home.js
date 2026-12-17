/* Home page: live "what websites see" scan */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => SS.esc(s);

  function setV(id, html, cls) {
    const el = $(id);
    if (!el) return;
    el.innerHTML = html;
    el.title = el.textContent;
    const kv = el.closest(".kv");
    if (!kv) return;
    kv.classList.toggle("kv-none", /^(Blocked|Unknown|Hidden|Lookup unavailable)$/.test(String(html)));
    if (cls) {
      kv.classList.remove("good", "warn", "bad");
      kv.classList.add(cls);
    }
    flash(kv);
  }
  // a tile lights up for a moment when its value is detected
  function flash(kv) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    kv.classList.remove("hit");
    void kv.offsetWidth;
    kv.classList.add("hit");
    kv.addEventListener("animationend", () => kv.classList.remove("hit"), { once: true });
  }

  // ---------- Detection bar: live count of what has been read, and how much of it is a risk ----------
  function detectionHud() {
    const scan = $("scan");
    if (!$("det-hud") || !scan) return;
    let queued = false;
    const put = (id, n) => {
      const e = $(id);
      if (!e || e.textContent === String(n)) return;
      e.textContent = n;
      const box = e.parentNode;
      box.classList.remove("bump"); void box.offsetWidth; box.classList.add("bump");
    };
    const count = () => {
      queued = false;
      let all = 0, bad = 0, warn = 0, good = 0;
      scan.querySelectorAll(".kv").forEach((k) => {
        const v = k.querySelector(".v");
        if (!v || k.classList.contains("kv-none") || v.querySelector(".skeleton")) return;
        const t = v.textContent.trim();
        if (!t || t === "…") return;
        all++;
        if (k.classList.contains("bad")) bad++;
        else if (k.classList.contains("warn")) warn++;
        else if (k.classList.contains("good")) good++;
      });
      put("dh-all", all); put("dh-bad", bad); put("dh-warn", warn); put("dh-good", good);
      const pct = (n) => (all ? (n / all) * 100 : 0) + "%";
      $("dhb-bad").style.width = pct(bad);
      $("dhb-warn").style.width = pct(warn);
      $("dhb-good").style.width = pct(good);
      $("dhb-n").style.width = pct(all - bad - warn - good);
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(count); } };
    const mo = new MutationObserver(queue);
    scan.querySelectorAll(".kv-grid, .device-grid").forEach((g) => mo.observe(g, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class"] }));
    count();
  }

  // ---------- Exposure radar: the findings grouped into five areas ----------
  const RADAR_AXES = [["ip", "IP and location", 40], ["leak", "Leaks", 20], ["fp", "Fingerprint", 28], ["track", "Tracking", 20], ["device", "Device", 22]];
  const RADAR_CAT = {
    "Your real IP address and provider are visible": "ip", "Your approximate location is visible": "ip", "Your connection has a public hostname": "ip", "You may be using a VPN, but clues remain": "ip",
    "WebRTC is leaking your real IP": "leak", "Your VPN is leaking your IPv6 address": "leak", "Your VPN is leaking your IPv4 address": "leak", "Your IPv6 address is visible too": "leak",
    "Your exact graphics card is visible": "fp", "Your browser can be fingerprinted": "fp", "Your installed fonts identify you": "fp",
    "No ad or tracker blocker detected": "track", "Global Privacy Control is off": "track",
    "Device details are always shared": "device", "Websites can read your battery level": "device", "Websites can count your cameras and microphones": "device",
    "Some of your extensions are visible": "device", "Websites can see you have a crypto wallet": "device",
  };
  function drawRadar(items) {
    const host = $("x-radar");
    if (!host) return;
    const sum = {};
    items.forEach((i) => { const c = RADAR_CAT[i.title]; if (c && i.pts && i.level !== "good") sum[c] = (sum[c] || 0) + i.pts; });
    const W = 300, H = 236, cx = 150, cy = 122, R = 74, n = RADAR_AXES.length;
    const pt = (k, r) => { const a = -Math.PI / 2 + (k * 2 * Math.PI) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const fmt = (p) => p[0].toFixed(1) + "," + p[1].toFixed(1);
    const ring = (r) => RADAR_AXES.map((_, k) => fmt(pt(k, r))).join(" ");
    const vals = RADAR_AXES.map(([c, , max]) => Math.min(1, (sum[c] || 0) / max));
    const lvl = (v) => (v >= 0.67 ? "bad" : v >= 0.34 ? "warn" : "good");
    const words = { good: SS.tr("low"), warn: SS.tr("medium"), bad: SS.tr("high") };
    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" aria-hidden="true">';
    [0.25, 0.5, 0.75, 1].forEach((f) => { svg += '<polygon class="rg" points="' + ring(R * f) + '"/>'; });
    RADAR_AXES.forEach((_, k) => { const p = pt(k, R); svg += '<line class="ra" x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>'; });
    const dp = vals.map((v, k) => pt(k, Math.max(0.07, v) * R));
    svg += '<g class="rd" style="transform-origin:' + cx + "px " + cy + 'px"><polygon class="rp" points="' + dp.map(fmt).join(" ") + '"/>';
    dp.forEach((p, k) => { svg += '<circle class="rv ' + lvl(vals[k]) + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4"/>'; });
    svg += "</g>";
    RADAR_AXES.forEach(([, label], k) => {
      const p = pt(k, R + 15);
      const anchor = Math.abs(p[0] - cx) < 4 ? "middle" : p[0] > cx ? "start" : "end";
      svg += '<text class="rl ' + lvl(vals[k]) + '" x="' + p[0].toFixed(1) + '" y="' + (p[1] + (k === 0 ? -2 : 4)).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(SS.tr(label)) + "</text>";
    });
    host.innerHTML = svg + "</svg>";
    host.setAttribute("role", "img");
    host.setAttribute("aria-label", SS.tr("Where you are exposed") + ": " + RADAR_AXES.map(([, label], k) => SS.tr(label) + " " + words[lvl(vals[k])]).join(", "));
    $("x-radar-wrap").hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => host.classList.add("in")));
  }

  // ---------- Fingerprint drawing: the ID turned into a unique pattern ----------
  function fpArt(id) {
    const host = $("fp-art");
    const hex = String(id || "").replace(/[^0-9a-f]/gi, "");
    if (!host || hex.length < 8) return;
    const nib = (i) => parseInt(hex[i % hex.length], 16);
    let svg = '<svg viewBox="0 0 80 80"><defs><linearGradient id="fpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs>';
    for (let r = 0; r < 8; r++) {
      const rad = 6 + r * 4.4;
      const start = (nib(r * 2) / 16) * 360;
      const len = 200 + (nib(r * 2 + 1) / 15) * 130;
      const a0 = ((start - 90) * Math.PI) / 180, a1 = ((start + len - 90) * Math.PI) / 180;
      const p0 = [40 + rad * Math.cos(a0), 40 + rad * Math.sin(a0)], p1 = [40 + rad * Math.cos(a1), 40 + rad * Math.sin(a1)];
      svg += '<path pathLength="1" style="animation-delay:' + r * 90 + 'ms" d="M' + p0[0].toFixed(2) + " " + p0[1].toFixed(2) + " A" + rad.toFixed(1) + " " + rad.toFixed(1) + " 0 " + (len > 180 ? 1 : 0) + " 1 " + p1[0].toFixed(2) + " " + p1[1].toFixed(2) + '"/>';
    }
    host.innerHTML = svg + '<circle cx="40" cy="40" r="2.6"/></svg>';
  }
  function flagImg(cc, w) {
    if (!cc || !/^[a-z]{2}$/i.test(cc)) return "";
    const c = cc.toLowerCase();
    w = w || 20;
    return '<img class="flag-img" src="https://flagcdn.com/w40/' + c + '.png" width="' + w + '" height="' + Math.round(w * 0.75) + '" alt="" loading="lazy">';
  }

  // ---------- Cyber touches: live scan log and "decoding" text ----------
  const CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function stamp() { const d = new Date(); return [d.getHours(), d.getMinutes(), d.getSeconds()].map((x) => String(x).padStart(2, "0")).join(":"); }
  function log(lvl, msg, vars) {
    const box = $("scan-log");
    if (!box) return;
    const tag = { ok: "OK", warn: "WARN", bad: "ALERT", info: "INFO" }[lvl] || "INFO";
    const row = document.createElement("div");
    row.className = "sl-row";
    row.innerHTML = '<span class="sl-t">' + stamp() + '</span><span class="sl-tag ' + lvl + '">[' + tag + ']</span><span class="sl-m">' + esc(SS.tr(msg, vars)) + "</span>";
    box.appendChild(row);
    while (box.children.length > 9) box.removeChild(box.firstChild);
  }
  function decode(el, text) {
    if (!el) return;
    if (CALM) { el.textContent = text; return; }
    const pool = "0123456789ABCDEF:.#$%&*";
    let frame = 0;
    const total = 18;
    const tick = () => {
      frame++;
      const done = Math.floor((frame / total) * text.length);
      el.textContent = text.split("").map((c, i) => (i < done || c === "." || c === ":" ? c : pool[Math.floor(Math.random() * pool.length)])).join("");
      if (frame < total) setTimeout(tick, 45); else el.textContent = text;
    };
    tick();
  }

  // ---------- Terminal text animation ----------
  const lines = ["resolving your public IP…", "geolocating network…", "fingerprinting browser…", "testing WebRTC for leaks…", "scan complete"];
  let li = 0;
  const scanText = $("scan-text");
  const lineTimer = setInterval(() => {
    if (li < lines.length - 1) scanText.textContent = "> " + lines[li++];
  }, 700);
  function scanDone(ok) {
    clearInterval(lineTimer);
    scanText.textContent = ok ? "> scan complete: this is what every site can see" : "> partial scan: some lookups were blocked (ad blocker or network)";
    const st = $("scan-status");
    st.innerHTML = '<span class="dot"></span><span>' + (ok ? "COMPLETE" : "PARTIAL") + "</span>";
    st.style.color = ok ? "var(--green)" : "var(--amber)";
    const beam = $("beam"); if (beam) beam.style.display = "none";
  }

  // ---------- Device info (runs instantly, no network) ----------
  function parseUA() {
    const ua = navigator.userAgent;
    let os = "Unknown", browser = "Unknown";
    if (/Windows NT 10/.test(ua)) os = "Windows 10/11";
    else if (/Windows NT/.test(ua)) os = "Windows (old version)";
    else if (/iPhone|iPad|iPod/.test(ua)) { const m = ua.match(/OS (\d+)[_.](\d+)/); os = (/iPad/.test(ua) ? "iPadOS " : "iOS ") + (m ? m[1] + "." + m[2] : ""); }
    else if (/Mac OS X/.test(ua)) os = navigator.maxTouchPoints > 1 ? "iPadOS" : "macOS";
    else if (/Android/.test(ua)) { const m = ua.match(/Android ([\d.]+)/); os = "Android " + (m ? m[1] : ""); }
    else if (/CrOS/.test(ua)) os = "ChromeOS";
    else if (/Linux/.test(ua)) os = "Linux";
    let m;
    if ((m = ua.match(/Edg\/([\d]+)/))) browser = "Edge " + m[1];
    else if ((m = ua.match(/OPR\/([\d]+)/))) browser = "Opera " + m[1];
    else if ((m = ua.match(/SamsungBrowser\/([\d]+)/))) browser = "Samsung Internet " + m[1];
    else if ((m = ua.match(/Firefox\/([\d]+)/))) browser = "Firefox " + m[1];
    else if ((m = ua.match(/FxiOS\/([\d]+)/))) browser = "Firefox " + m[1];
    else if ((m = ua.match(/CriOS\/([\d]+)/))) browser = "Chrome " + m[1];
    else if ((m = ua.match(/Chrome\/([\d]+)/))) browser = (navigator.brave ? "Brave " : "Chrome ") + m[1];
    else if ((m = ua.match(/Version\/([\d.]+).*Safari/))) browser = "Safari " + m[1];
    return { os, browser };
  }
  // The most precise operating system the browser gives away (Chrome, Edge and other Chromium browsers say much more)
  function exactOS(base, ua) {
    if (!ua) return null;
    const plat = (navigator.userAgentData && navigator.userAgentData.platform) || "";
    const v = String(ua.platformVersion || "").replace(/(\.0)+$/, "");
    const major = parseInt(ua.platformVersion, 10);
    let name = base;
    if (/Windows/i.test(plat)) name = major >= 13 ? "Windows 11" : major >= 1 ? "Windows 10" : "Windows";
    else if (/mac/i.test(plat)) name = "macOS" + (v ? " " + v : "");
    else if (/Android/i.test(plat)) name = "Android" + (v ? " " + v : "");
    else if (/Chrome ?OS/i.test(plat)) name = "ChromeOS" + (v ? " " + v : "");
    else if (/Linux/i.test(plat)) name = "Linux" + (v ? " · kernel " + v : "");
    const bits = [name];
    if (ua.model) bits.push(ua.model);
    const bit = ua.bitness ? ", " + ua.bitness + "-bit" : "";
    if (ua.architecture === "arm") bits.push(/mac/i.test(plat) ? SS.tr("Apple chip") : "ARM" + bit);
    else if (ua.architecture === "x86") bits.push(/mac/i.test(plat) ? "Intel" + bit : SS.tr("Intel or AMD") + bit);
    else if (ua.architecture) bits.push(ua.architecture + bit);
    const out = bits.join(" · ");
    return out === base ? null : out;
  }
  function gpuName() {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!gl) return "Hidden";
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const r = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      return String(r || "Hidden").replace(/ANGLE \((.*)\)/, "$1").replace(/, or similar/, "").replace(/Direct3D.*$/, "").replace(/\s+/g, " ").trim();
    } catch (e) { return "Hidden"; }
  }
  const browserTZ = (Intl.DateTimeFormat().resolvedOptions().timeZone) || "Unknown";
  function deviceInfo() {
    const u = parseUA();
    setV("d-os", esc(u.os));
    setV("d-browser", esc(u.browser));
    const dpr = window.devicePixelRatio || 1;
    setV("d-screen", screen.width + " × " + screen.height + (dpr !== 1 ? " @" + Math.round(dpr * 100) / 100 + "x" : ""));
    setV("d-cpu", (navigator.hardwareConcurrency || "?") + " cores" + (navigator.deviceMemory ? " / " + navigator.deviceMemory + "GB+" : ""));
    setV("d-gpu", esc(gpuName()));
    setV("d-lang", esc((navigator.languages || [navigator.language]).slice(0, 3).join(", ")));
    setV("d-tz", esc(browserTZ));
    const dnt = navigator.doNotTrack === "1" || window.doNotTrack === "1";
    const gpc = navigator.globalPrivacyControl === true;
    if (gpc || dnt) setV("d-dnt", (gpc ? "GPC on" : "") + (gpc && dnt ? ", " : "") + (dnt ? "DNT on" : ""), "good");
    else setV("d-dnt", "Off", "warn");
  }

  // ---------- Extra signals: everything else a website can read without asking ----------
  const SIG = [];
  let sigTried = 0;
  function sig(icon, label, value, cls, free) {
    if (!free) sigTried++;
    if (value === null || value === undefined || value === "") return;
    SIG.push({ icon: icon, label: label, value: String(value), cls: cls, free: !!free });
  }
  function mq(q) { try { return window.matchMedia(q).matches; } catch (e) { return false; } }

  function refreshRate() {
    return new Promise((res) => {
      if (!window.requestAnimationFrame) return res(null);
      const gaps = [];
      let last = 0, done = false;
      const finish = () => {
        if (done) return; done = true;
        if (gaps.length < 10) return res(null);
        gaps.sort((a, b) => a - b);
        const hz = 1000 / gaps[Math.floor(gaps.length / 2)];
        const common = [50, 60, 75, 90, 100, 120, 144, 165, 240];
        const near = common.find((c) => Math.abs(c - hz) <= c * 0.06);
        res(near || (hz >= 48 ? Math.round(hz) : null));
      };
      const step = (t) => {
        if (done) return;
        if (last) gaps.push(t - last);
        last = t;
        if (gaps.length < 45) requestAnimationFrame(step); else finish();
      };
      setTimeout(() => requestAnimationFrame(step), 1200);
      setTimeout(finish, 3500);
    });
  }
  async function uaHigh() {
    try {
      if (!navigator.userAgentData || !navigator.userAgentData.getHighEntropyValues) return null;
      return await navigator.userAgentData.getHighEntropyValues(["platformVersion", "architecture", "bitness", "model"]);
    } catch (e) { return null; }
  }
  async function mediaCount() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return null;
      const d = await navigator.mediaDevices.enumerateDevices();
      if (!d || !d.length) return null;
      return { cam: d.filter((x) => x.kind === "videoinput").length, mic: d.filter((x) => x.kind === "audioinput").length };
    } catch (e) { return null; }
  }
  async function batteryInfo() {
    try {
      if (!navigator.getBattery) return null;
      const b = await navigator.getBattery();
      if (!b || typeof b.level !== "number") return null;
      return { pct: Math.round(b.level * 100), charging: !!b.charging };
    } catch (e) { return null; }
  }
  async function keyboardLayout() {
    try {
      if (!navigator.keyboard || !navigator.keyboard.getLayoutMap) return null;
      const m = await navigator.keyboard.getLayoutMap();
      const row = ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY"].map((k) => String(m.get(k) || "")).join("").toUpperCase();
      return row.length === 6 ? row : null;
    } catch (e) { return null; }
  }
  function voiceList() {
    return new Promise((res) => {
      try {
        if (!window.speechSynthesis) return res(null);
        const read = () => {
          const v = speechSynthesis.getVoices();
          if (!v || !v.length) return null;
          const langs = [];
          v.forEach((x) => { const l = String(x.lang || "").split("-")[0]; if (l && langs.indexOf(l) < 0) langs.push(l); });
          return { n: v.length, langs: langs };
        };
        const now = read();
        if (now) return res(now);
        let done = false;
        const fin = () => { if (done) return; done = true; res(read()); };
        speechSynthesis.addEventListener("voiceschanged", fin, { once: true });
        setTimeout(fin, 700);
      } catch (e) { res(null); }
    });
  }
  // Installed fonts, measured by how the text is drawn. Inter and JetBrains Mono are left out: this page loads them.
  const FONT_LIST = [
    ["Calibri", "office"], ["Cambria", "office"], ["Candara", "office"], ["Corbel", "office"], ["Constantia", "office"], ["Consolas", "office"],
    ["Myriad Pro", "adobe"], ["Minion Pro", "adobe"], ["Adobe Garamond Pro", "adobe"], ["Source Sans Pro", "adobe"],
    ["Helvetica Neue", "mac"], ["Avenir", "mac"], ["Menlo", "mac"], ["Monaco", "mac"], ["Optima", "mac"], ["Didot", "mac"], ["Geneva", "mac"], ["Futura", "mac"],
    ["Segoe UI", "win"], ["Tahoma", "win"], ["Sylfaen", "win"], ["MS Gothic", "win"], ["Franklin Gothic Medium", "win"], ["Lucida Console", "win"],
    ["DejaVu Sans", "linux"], ["Liberation Sans", "linux"], ["Ubuntu", "linux"], ["Cantarell", "linux"],
    ["Fira Code", "dev"], ["Source Code Pro", "dev"], ["Inconsolata", "dev"], ["Roboto Mono", "dev"], ["Cascadia Code", "dev"],
    ["Arial", ""], ["Verdana", ""], ["Georgia", ""], ["Times New Roman", ""], ["Courier New", ""], ["Trebuchet MS", ""], ["Impact", ""],
    ["Comic Sans MS", ""], ["Palatino Linotype", ""], ["Garamond", ""], ["Bookman Old Style", ""], ["Century Gothic", ""], ["Arial Black", ""],
    ["Wingdings", ""], ["Webdings", ""], ["Noto Sans", ""], ["Roboto", ""], ["Open Sans", ""], ["Lato", ""], ["Montserrat", ""], ["Poppins", ""],
    ["Gill Sans", ""], ["Rockwell", ""], ["Copperplate", ""], ["Papyrus", ""], ["Brush Script MT", ""], ["MS Mincho", ""],
  ];
  function detectFonts() {
    // All test strings are added at once and measured in a single layout pass, so the check does not freeze slower phones
    try {
      const base = ["monospace", "sans-serif", "serif"];
      const box = document.createElement("div");
      box.setAttribute("aria-hidden", "true");
      box.style.cssText = "position:absolute;left:-9999px;top:-9999px;visibility:hidden;contain:layout style";
      const mk = (fam) => { const sp = document.createElement("span"); sp.textContent = "mmmmmmmmmmlli"; sp.style.cssText = "position:absolute;font-size:72px;line-height:normal;white-space:nowrap;font-family:" + fam; box.appendChild(sp); return sp; };
      const defSpans = base.map((b) => mk(b));
      const tests = FONT_LIST.map((f) => base.map((b) => mk('"' + f[0] + '",' + b)));
      document.body.appendChild(box);
      const def = defSpans.map((sp) => [sp.offsetWidth, sp.offsetHeight]);
      const found = [], groups = {};
      FONT_LIST.forEach((f, i) => {
        const hit = tests[i].some((sp, j) => sp.offsetWidth !== def[j][0] || sp.offsetHeight !== def[j][1]);
        if (hit) { found.push(f[0]); if (f[1]) groups[f[1]] = (groups[f[1]] || 0) + 1; }
      });
      box.remove();
      return { found: found, total: FONT_LIST.length, groups: groups };
    } catch (e) { return null; }
  }
  function softwareHints(fonts) {
    if (!fonts) return null;
    const g = fonts.groups, out = [];
    if ((g.office || 0) >= 3) out.push("Microsoft Office");
    if ((g.adobe || 0) >= 2) out.push("Adobe software");
    if ((g.dev || 0) >= 2) out.push("developer tools");
    return out.length ? out : null;
  }
  async function storageQuota() {
    try {
      if (!navigator.storage || !navigator.storage.estimate) return null;
      const e = await navigator.storage.estimate();
      if (!e || !e.quota) return null;
      const gb = e.quota / 1073741824;
      return gb >= 1 ? Math.round(gb * 10) / 10 + " GB" : Math.round(e.quota / 1048576) + " MB";
    } catch (e) { return null; }
  }
  function cameFrom() {
    try {
      if (!document.referrer) return null;
      const r = new URL(document.referrer);
      return r.host === location.host ? null : r.hostname.replace(/^www\./, "");
    } catch (e) { return null; }
  }

  // Private window: each browser leaves a different clue (storage limits in Chrome, missing features in Firefox and Safari)
  async function privateWindow() {
    try {
      const ua = navigator.userAgent;
      if (/Firefox\//.test(ua)) {
        if (navigator.serviceWorker === undefined) return true;
        if (navigator.storage && navigator.storage.getDirectory) { try { await navigator.storage.getDirectory(); return false; } catch (e) { return /security/i.test(String((e && e.name) || "") + String((e && e.message) || "")); } }
        return null;
      }
      if (/Safari\//.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR/.test(ua)) {
        if (!navigator.storage || !navigator.storage.getDirectory) return null;
        try { await navigator.storage.getDirectory(); return false; } catch (e) { return String((e && e.message) || e).indexOf("unknown transient reason") >= 0; }
      }
      if (navigator.storage && navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        const limit = (performance.memory && performance.memory.jsHeapSizeLimit) || 1073741824;
        if (est && est.quota) return est.quota < limit * 2;
      }
      return null;
    } catch (e) { return null; }
  }
  // Extensions that change the page or add something to it, so any website can notice them
  function detectExtensions() {
    const found = [];
    try {
      const d = document, b = d.body, h = d.documentElement;
      const has = (sel) => { try { return !!d.querySelector(sel); } catch (e) { return false; } };
      if (b.hasAttribute("data-gr-ext-installed") || b.hasAttribute("data-new-gr-c-s-check-loaded") || has("grammarly-desktop-integration")) found.push(["Grammarly", ""]);
      if (has('meta[name="darkreader"]') || h.hasAttribute("data-darkreader-mode") || h.hasAttribute("data-darkreader-scheme")) found.push(["Dark Reader", ""]);
      if (/\btranslated-(ltr|rtl)\b/.test(h.className)) found.push(["Google Translate", ""]);
      const eth = window.ethereum;
      if (eth && !eth.isBraveWallet) found.push([eth.isMetaMask ? "MetaMask" : eth.isCoinbaseWallet ? "Coinbase Wallet" : "a crypto wallet", "wallet"]);
      if (window.phantom || (window.solana && window.solana.isPhantom)) found.push(["Phantom", "wallet"]);
      if (has("com-1password-button, com-1password-menu, [data-com-onepassword-filled]")) found.push(["1Password", "pm"]);
      if (has("[data-lastpass-icon-root], [data-lastpass-root]")) found.push(["LastPass", "pm"]);
      if (has("[data-dashlane-rid], [data-dashlanecreated]")) found.push(["Dashlane", "pm"]);
      if (window.__REACT_DEVTOOLS_GLOBAL_HOOK__) found.push(["React Developer Tools", "dev"]);
      if (window.__REDUX_DEVTOOLS_EXTENSION__) found.push(["Redux DevTools", "dev"]);
      if (window.__VUE_DEVTOOLS_GLOBAL_HOOK__) found.push(["Vue.js devtools", "dev"]);
    } catch (e) {}
    return found;
  }

  // Sound fingerprint: a silent tone is processed and the tiny maths differences between devices are read back.
  // Done twice: browsers that protect you (Brave, Safari) add noise, so the two results differ.
  function audioOnce() {
    return new Promise((res) => {
      try {
        const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if (!AC) return res(null);
        const ctx = new AC(1, 5000, 44100);
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = 10000;
        const comp = ctx.createDynamicsCompressor();
        [["threshold", -50], ["knee", 40], ["ratio", 12], ["attack", 0], ["release", 0.25]].forEach(([k, v]) => { if (comp[k]) comp[k].value = v; });
        osc.connect(comp);
        comp.connect(ctx.destination);
        osc.start(0);
        let done = false;
        const fin = (buf) => {
          if (done) return; done = true;
          try {
            const d = buf.getChannelData(0);
            let sum = 0;
            for (let i = 4500; i < 5000; i++) sum += Math.abs(d[i]);
            res(sum ? sum : null);
          } catch (e) { res(null); }
        };
        ctx.oncomplete = (e) => fin(e.renderedBuffer);
        const p = ctx.startRendering();
        if (p && p.then) p.then(fin, () => { if (!done) { done = true; res(null); } });
        setTimeout(() => { if (!done) { done = true; res(null); } }, 1500);
      } catch (e) { res(null); }
    });
  }
  async function audioPrint() {
    const a = await audioOnce();
    if (a === null) return null;
    const b = await audioOnce();
    return { v: a.toFixed(5), random: b !== null && b !== a };
  }

  // The other kind of IP address (IPv6 when the main one is IPv4, and the other way round).
  // Returns the address, null when the connection has none, or undefined when it could not be checked.
  let otherIP = async function (mainIsV6) {
    const get = async (u) => { const r = await SS.fetchTimeout(u, {}, 5000); if (!r.ok) throw new Error("status"); const d = await r.json(); return d && d.ip; };
    try {
      const ip = await get(mainIsV6 ? "https://api4.ipify.org?format=json" : "https://api6.ipify.org?format=json");
      if (ip && ip.includes(":") === mainIsV6) return null; // same kind as the main address: nothing extra
      return ip || null;
    } catch (e) {
      // no answer: either the connection has no second address, or something blocks the check
      try { await get("https://api.ipify.org?format=json"); return null; } catch (x) { return undefined; }
    }
  }
  async function ipOwner(ip) {
    try {
      const r = await SS.fetchTimeout("https://ipwho.is/" + encodeURIComponent(ip), {}, 5000);
      if (!r.ok) return null;
      const d = await r.json();
      if (d.success === false) return null;
      return { isp: d.connection && (d.connection.isp || d.connection.org), org: d.connection && d.connection.org, country: d.country };
    } catch (e) { return null; }
  }

  // Live activity: what session recording scripts can capture while you read. Counted here only, never stored or sent.
  function liveTracker() {
    const box = $("live-track");
    if (!box) return;
    const touch = mq("(pointer: coarse)");
    if (touch) { $("lt-move-l").textContent = SS.tr("Screen touches"); $("lt-click-l").textContent = SS.tr("Taps"); }
    const t0 = Date.now();
    let moves = 0, clicks = 0, scrolled = 0, keys = 0, away = 0, lastY = window.scrollY;
    const opt = { passive: true };
    if (touch) window.addEventListener("touchstart", () => { moves++; }, opt);
    else window.addEventListener("mousemove", () => { moves++; }, opt);
    window.addEventListener("click", () => { clicks++; }, opt);
    window.addEventListener("keydown", () => { keys++; }, opt);
    window.addEventListener("scroll", () => { const y = window.scrollY; scrolled += Math.abs(y - lastY); lastY = y; }, opt);
    document.addEventListener("visibilitychange", () => { if (document.hidden) away++; });
    const fmt = (n) => {
      try { return new Intl.NumberFormat(SS.locale || undefined, n >= 10000 ? { notation: "compact", maximumFractionDigits: 1 } : {}).format(Math.round(n)); }
      catch (e) { return String(Math.round(n)); }
    };
    const paint = () => {
      if (document.hidden) return;
      const sec = Math.floor((Date.now() - t0) / 1000);
      $("lt-time").textContent = Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
      $("lt-move").textContent = fmt(moves);
      $("lt-click").textContent = fmt(clicks);
      $("lt-scroll").textContent = fmt(scrolled);
      $("lt-keys").textContent = fmt(keys);
      $("lt-away").textContent = fmt(away);
    };
    paint();
    setInterval(paint, 500);
  }

  // a leak means the "your real IP looks hidden" message is no longer true
  function dropHidden(items) {
    const i = items.findIndex((x) => x.title === "Your real IP address looks hidden");
    if (i >= 0) items.splice(i, 1);
  }

  let EXTRA = {};
  async function extraSignals() {
    const grid = $("more-grid");
    if (!grid) return;
    const [hz, ua, media, batt, kb, voices, quota, priv, audio] = await Promise.all([
      refreshRate(), uaHigh(), mediaCount(), batteryInfo(), keyboardLayout(), voiceList(), storageQuota(), privateWindow(), audioPrint(),
    ]);
    await pause();
    const fonts = detectFonts();
    await pause();
    const hints = softwareHints(fonts);
    const exts = detectExtensions();
    EXTRA = { hz: hz, ua: ua, media: media, batt: batt, fonts: fonts, hints: hints, priv: priv, exts: exts, audio: audio };

    // battery
    sig("zap", "Battery", batt ? SS.tr(batt.charging ? "{n}% · charging" : "{n}% · on battery", { n: batt.pct }) : null, batt && batt.pct <= 25 ? "warn" : null);
    // network
    const c = navigator.connection || navigator.mozConnection;
    let net = null;
    if (c) {
      const parts = [];
      if (c.effectiveType) parts.push(String(c.effectiveType).toUpperCase());
      if (c.downlink) parts.push("~" + c.downlink + " Mbps");
      if (c.rtt) parts.push(c.rtt + " ms");
      if (c.saveData) parts.push(SS.tr("data saver"));
      net = parts.join(" · ") || null;
    }
    sig("wifi", "Connection speed", net);
    sig("monitor", "Screen refresh rate", hz ? hz + " Hz" : null);
    sig("monitor", "Monitors", typeof screen.isExtended === "boolean" ? SS.tr(screen.isExtended ? "More than one screen" : "One screen") : null);
    sig("eye", "Cameras and microphones", media ? SS.tr("{c} camera(s), {m} microphone(s)", { c: media.cam, m: media.mic }) : null, media && (media.cam || media.mic) ? "warn" : null);
    sig("smartphone", "How you point and click", SS.tr(mq("(pointer: coarse)") ? "Touchscreen" : mq("(hover: hover)") ? "Mouse or trackpad" : "Unknown"));
    const colour = [];
    if (screen.colorDepth) colour.push(screen.colorDepth + "-bit");
    if (mq("(color-gamut: p3)")) colour.push(SS.tr("wide colour (P3)"));
    if (mq("(dynamic-range: high)")) colour.push("HDR");
    sig("monitor", "Display quality", colour.join(" · ") || null);
    const exact = exactOS(parseUA().os, ua);
    if (exact) setV("d-os", esc(exact), "warn");
    sig("monitor", "Window size", window.innerWidth + " × " + window.innerHeight);
    sig("volume", "Sound fingerprint", audio ? (audio.random ? SS.tr("Randomised by your browser") : audio.v) : null, audio ? (audio.random ? "good" : "warn") : null);
    sig("hash", "Keyboard layout", kb);
    sig("message", "Installed voices", voices ? SS.tr("{n} voices · {l}", { n: voices.n, l: voices.langs.slice(0, 4).join(", ") }) : null);
    sig("fingerprint", "Installed fonts", fonts ? SS.tr("{n} of {t} known fonts", { n: fonts.found.length, t: fonts.total }) : null, fonts && fonts.found.length >= 25 ? "warn" : null);
    if (hints) sig("search", "Software we can guess", hints.map((h) => SS.tr(h)).join(", "), "warn", true);
    sig("database", "Storage this site could use", quota);
    const from = cameFrom();
    sig("external", "You arrived from", from ? from : SS.tr("Typed or bookmarked"));
    const prefs = [];
    prefs.push(SS.tr(mq("(prefers-color-scheme: dark)") ? "Dark mode" : "Light mode"));
    if (mq("(prefers-reduced-motion: reduce)")) prefs.push(SS.tr("reduced motion"));
    if (mq("(prefers-contrast: more)")) prefs.push(SS.tr("high contrast"));
    if (navigator.pdfViewerEnabled === false) prefs.push(SS.tr("no built in PDF viewer"));
    sig("eyeOff", "Browser settings", prefs.join(" · "));
    sig("eyeOff", "Window type", priv === null ? null : SS.tr(priv ? "Likely a private window" : "Normal window"), priv ? "warn" : null);
    sig("package", "Extensions we can see", exts.length ? exts.map((x) => SS.tr(x[0])).join(", ") : SS.tr("None we can see"), exts.length ? "warn" : null, !exts.length);

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    grid.innerHTML = SIG.map((x, k) =>
      '<div class="kv' + (x.cls ? " " + x.cls : "") + (calm ? "" : ' hit" style="animation-delay:' + k * 45 + "ms") + '"><div class="k">' + SS.icon(x.icon) + SS.tr(x.label) + '</div><div class="v" translate="no">' + esc(x.value) + "</div></div>").join("");
    if (!calm) grid.querySelectorAll(".kv.hit").forEach((k) => k.addEventListener("animationend", () => { k.classList.remove("hit"); k.style.animationDelay = ""; }, { once: true }));
    const cnt = $("more-count");
    const answered = SIG.filter((x) => !x.free).length;
    if (cnt) cnt.textContent = SS.tr("{n} of {t} answered", { n: answered, t: sigTried });
    const bar = $("more-bar");
    if (bar) bar.style.width = Math.round((answered / sigTried) * 100) + "%";
  }

  // ---------- IP lookup with fallbacks ----------
  const providers = [
    { url: "https://ipwho.is/", map: (d) => d.success === false ? null : ({ ip: d.ip, city: d.city, region: d.region, country: d.country, cc: d.country_code, lat: d.latitude, lon: d.longitude, isp: d.connection && (d.connection.isp || d.connection.org), org: d.connection && d.connection.org, asn: d.connection && d.connection.asn, tz: d.timezone && d.timezone.id }) },
    { url: "https://ipapi.co/json/", map: (d) => d.error ? null : ({ ip: d.ip, city: d.city, region: d.region, country: d.country_name, cc: d.country_code, lat: d.latitude, lon: d.longitude, isp: d.org, org: d.org, asn: d.asn, tz: d.timezone }) },
    { url: "https://get.geojs.io/v1/ip/geo.json", map: (d) => ({ ip: d.ip, city: d.city, region: d.region, country: d.country, cc: d.country_code, lat: parseFloat(d.latitude), lon: parseFloat(d.longitude), isp: d.organization_name, org: d.organization, asn: d.asn, tz: d.timezone }) },
  ];
  let lookupIP = async function () {
    for (const p of providers) {
      try {
        const r = await SS.fetchTimeout(p.url, {}, 5000);
        if (!r.ok) continue;
        const d = p.map(await r.json());
        if (d && d.ip) return d;
      } catch (e) { /* try next */ }
    }
    return null;
  }

  const VPN_WORDS = ["vpn", "proxy", "hosting", "host", "cloud", "datacenter", "data center", "server", "digitalocean", "amazon", "aws", "google llc", "microsoft", "azure", "ovh", "hetzner", "linode", "akamai", "vultr", "choopa", "m247", "datacamp", "cdn77", "leaseweb", "contabo", "packethub", "clouvider", "g-core", "gcore", "zenlayer", "tefincom", "mullvad", "31173", "proton", "express", "private internet", "nord", "surfshark", "cloudflare", "oracle", "alibaba", "tencent", "performive", "quadranet", "colocrossing", "psychz", "hostinger", "ionos", "scaleway", "iliad"];
  function looksLikeDatacenter(info) {
    const s = ((info.isp || "") + " " + (info.org || "")).toLowerCase();
    return VPN_WORDS.some((w) => s.includes(w));
  }

  // Hand control back to the browser between heavy steps
  const pause = () => new Promise((r) => setTimeout(r, 0));

  // ---------- Map ----------
  let MAP = null, IPLL = null, PENDING = null;
  // On phones the map can sit in a hidden tab: draw it the first time it becomes visible
  window.addEventListener("ey-tab", (e) => {
    if (e.detail !== "exposed" && e.detail !== "all") return;
    setTimeout(() => {
      if (PENDING && $("map").offsetWidth > 0) { const p = PENDING; PENDING = null; showMap(p[0], p[1]); return; }
      if (MAP) { try { MAP.invalidateSize(); } catch (x) {} }
    }, 60);
  });
  // The map library (150 KB) is only fetched when the map is about to scroll into view
  let leafletP = null;
  function loadLeaflet() {
    if (typeof L !== "undefined") return Promise.resolve();
    if (leafletP) return leafletP;
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = SS.root + "assets/vendor/leaflet/leaflet.css";
    document.head.appendChild(css);
    leafletP = new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = SS.root + "assets/vendor/leaflet/leaflet.js";
      s.onload = () => (typeof L !== "undefined" ? ok() : fail());
      s.onerror = fail;
      document.head.appendChild(s);
    });
    return leafletP;
  }
  function mapUnavailable() { $("map").innerHTML = '<div style="display:grid;place-items:center;height:100%;color:var(--dim)">Map unavailable</div>'; }
  let mapWatch = null;
  function showMap(lat, lon) {
    if (!isFinite(lat) || !isFinite(lon)) { mapUnavailable(); return; }
    const box = $("map");
    if (box.offsetWidth === 0) { PENDING = [lat, lon]; return; }
    if (typeof L === "undefined") {
      if (mapWatch) mapWatch.disconnect();
      const go = () => loadLeaflet().then(() => showMap(lat, lon), mapUnavailable);
      if (!("IntersectionObserver" in window)) { go(); return; }
      mapWatch = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { mapWatch.disconnect(); mapWatch = null; go(); } }, { rootMargin: "600px 0px" });
      mapWatch.observe(box);
      return;
    }
    if (MAP) return;
    const map = L.map("map", { zoomControl: true, attributionControl: true, scrollWheelZoom: false }).setView([lat, lon], 4);
    MAP = map; IPLL = [lat, lon];
    const hud = $("map-hud");
    if (hud) hud.innerHTML = "<span>LAT " + lat.toFixed(2) + "</span><span>LON " + lon.toFixed(2) + "</span><span>± 20 KM</span>";
    // Free OpenStreetMap tiles (no API key), darkened with a CSS filter to match the theme
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, className: "dark-tiles",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    L.circle([lat, lon], { radius: 20000, color: "#22d3ee", weight: 1, fillColor: "#22d3ee", fillOpacity: 0.12 }).addTo(map);
    L.marker([lat, lon], { icon: L.divIcon({ className: "", html: '<div class="pulse-marker"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(map);
    setTimeout(() => map.flyTo([lat, lon], 10, { duration: 2.2 }), 400);
  }

  // ---------- WebRTC leak ----------
  let webrtcIPs = function () {
    return new Promise((resolve) => {
      const RTC = window.RTCPeerConnection || window.webkitRTCPeerConnection;
      if (!RTC) return resolve(null);
      const found = new Set();
      let pc;
      try {
        pc = new RTC({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun.cloudflare.com:3478" }] });
        pc.createDataChannel("x");
        pc.onicecandidate = (e) => {
          if (!e.candidate) return;
          const c = e.candidate.candidate;
          const m = c.match(/(\d{1,3}(?:\.\d{1,3}){3}|[a-f0-9]{1,4}(?::[a-f0-9]{0,4}){2,7})/i);
          if (m && / typ srflx/.test(c)) found.add(m[1]);
        };
        pc.createOffer().then((o) => pc.setLocalDescription(o)).catch(() => {});
      } catch (e) { return resolve(null); }
      setTimeout(() => { try { pc.close(); } catch (e) {} resolve([...found]); }, 3500);
    });
  }


  // ---------- Reverse DNS (PTR) via Cloudflare DNS over HTTPS ----------
  function expandV6(ip) {
    let [head, tail] = ip.split("::");
    const h = head ? head.split(":") : [];
    const t = tail !== undefined && tail ? tail.split(":") : [];
    const fill = tail !== undefined ? Array(8 - h.length - t.length).fill("0") : [];
    return h.concat(fill, t).map((x) => x.padStart(4, "0")).join("");
  }
  let reverseDNS = async function (ip) {
    try {
      let name;
      if (ip.includes(":")) name = expandV6(ip).split("").reverse().join(".") + ".ip6.arpa";
      else name = ip.split(".").reverse().join(".") + ".in-addr.arpa";
      const r = await SS.fetchTimeout("https://cloudflare-dns.com/dns-query?name=" + encodeURIComponent(name) + "&type=PTR", { headers: { accept: "application/dns-json" } }, 5000);
      if (!r.ok) return undefined;
      const d = await r.json();
      const a = (d.Answer || []).find((x) => x.type === 12);
      return a ? a.data.replace(/\.$/, "") : null;
    } catch (e) { return undefined; }
  }

  // ---------- Content blocker detection (no network request, uses a bait element) ----------
  let detectBlocker = function () {
    return new Promise((resolve) => {
      const bait = document.createElement("div");
      bait.className = "adsbox ad-banner ad-placement pub_300x250 textads banner-ads sponsored-ad";
      bait.setAttribute("aria-hidden", "true");
      bait.style.cssText = "position:absolute;left:-9999px;top:-9999px;width:2px;height:2px;";
      bait.innerHTML = "&nbsp;";
      document.body.appendChild(bait);
      setTimeout(() => {
        const cs = getComputedStyle(bait);
        const blocked = bait.offsetHeight === 0 || bait.offsetParent === null || cs.display === "none" || cs.visibility === "hidden" || !document.body.contains(bait);
        bait.remove();
        resolve(blocked);
      }, 300);
    });
  }

  // ---------- Browser fingerprint (canvas + device details) ----------
  function canvasData() {
    try {
      const c = document.createElement("canvas");
      c.width = 280; c.height = 60;
      const x = c.getContext("2d");
      x.textBaseline = "top";
      x.font = "16px 'Arial'";
      x.fillStyle = "#f60"; x.fillRect(100, 1, 62, 20);
      x.fillStyle = "#069"; x.fillText("ExposedYet? fingerprint 😀 Ωπ", 2, 15);
      x.fillStyle = "rgba(102,204,0,0.7)"; x.font = "18px 'Times New Roman'"; x.fillText("ExposedYet? fingerprint 😀 Ωπ", 4, 32);
      const g = x.createLinearGradient(0, 0, 280, 0); g.addColorStop(0, "red"); g.addColorStop(1, "blue");
      x.fillStyle = g; x.beginPath(); x.arc(240, 30, 20, 0, Math.PI * 2); x.fill();
      return c.toDataURL();
    } catch (e) { return ""; }
  }
  function canvasProtected(data) {
    if (!data) return true;
    // a blank or white canvas means the browser blocks canvas reading
    const blank = document.createElement("canvas"); blank.width = 280; blank.height = 60;
    return data === blank.toDataURL();
  }
  async function fingerprint(gpu, canvas) {
    const parts = [navigator.userAgent, navigator.language, (navigator.languages || []).join(","), screen.width + "x" + screen.height + "x" + screen.colorDepth,
      window.devicePixelRatio, navigator.hardwareConcurrency, navigator.deviceMemory, navigator.maxTouchPoints, browserTZ, new Date().getTimezoneOffset(), gpu, canvas, navigator.platform];
    try {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parts.join("|")));
      const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
      return hex.slice(0, 16).match(/.{4}/g).join(" ").toUpperCase();
    } catch (e) { return "unavailable"; }
  }

  // ---------- Exposure score ----------
  const XC = 2 * Math.PI * 94;
  function xColor(v) { return v >= 70 ? "var(--red)" : v >= 40 ? "var(--amber)" : "var(--green)"; }
  function renderExposure(items) {
    const total = Math.min(100, items.reduce((a, i) => a + i.pts, 0));
    const g = $("x-val");
    g.style.strokeDashoffset = XC * (1 - Math.max(total, 2) / 100);
    g.style.stroke = xColor(total); g.style.color = xColor(total);
    const n = $("x-num"); n.textContent = total; n.style.color = xColor(total);
    const v = $("x-verdict");
    v.textContent = total >= 70 ? "Highly exposed" : total >= 40 ? "Partly exposed" : "Well protected";
    v.style.color = xColor(total);
    $("x-sub").textContent = total >= 70 ? "Websites and trackers can see and recognise a lot about you. The fixes below are free and take minutes."
      : total >= 40 ? "You have some protection. A couple of quick fixes would lower your exposure further."
      : "Nice work. You are hiding more than most people. Remember: no setup makes you invisible.";
    const order = { bad: 0, warn: 1, good: 2 };
    const ticks = DEMO ? {} : fixesGet();
    let step = 0;
    $("x-list").innerHTML = items.slice().sort((a, b) => order[a.level] - order[b.level] || b.pts - a.pts).map((i, k) => {
      const can = !DEMO && fixable(i), done = can && !!ticks[i.title];
      if (can) step++;
      return '<div class="finding ' + i.level + (can ? " can-tick" : "") + (done ? " ticked" : "") + '" style="animation-delay:' + k * 60 + 'ms"><div class="fi">' + SS.icon(i.level === "good" ? "checkCircle" : i.level === "bad" ? "xCircle" : "alert") + "</div><div><h4>" + (can ? '<span class="xc-step" aria-hidden="true">' + step + "</span>" : "") + esc(i.title) + "</h4><p>" + i.text + "</p>" +
        (i.fix && i.level !== "good" ? '<div class="fix"><b>Fix:</b> ' + i.fix + "</div>" : "") + (can ? tickBtn(i.title, done) : "") + '</div><div class="pts">' + (i.pts ? "+" + i.pts : "") + "</div></div>";
    }).join("");
    drawRadar(items);
    $("exposure").classList.toggle("x-le3", items.length <= 3);
    $("exposure").classList.toggle("x-le5", items.length <= 5);
    const share = $("x-share");
    share.disabled = false;
    share.onclick = async () => {
      SS.event("exposure-share");
      const verdictEn = total >= 70 ? "highly exposed" : total >= 40 ? "partly exposed" : "well protected";
      const verdict = total >= 70 ? "Highly exposed" : total >= 40 ? "Partly exposed" : "Well protected";
      const col = total >= 70 ? "#f87171" : total >= 40 ? "#fbbf24" : "#34d399";
      await SS.shareCard({ kicker: SS.tr("My privacy exposure score"), big: total, small: SS.tr("out of 100"), frac: total / 100, color: col, title: SS.tr(verdict),
        sub: SS.tr("Lower is better. Check what every website can see about you, free."), file: "exposedyet-exposure-score",
        text: SS.tr("My privacy exposure score on ExposedYet is " + total + "/100 (" + verdictEn + "). What is yours?"), url: location.origin + location.pathname.replace(/index\.html$/, "") });
    };
  }

  // ---------- Progress: your last scores and the fix it checklist, saved only on this device ----------
  const SCAN_KEY = "ey-scan", FIX_KEY = "ey-fixes";
  const NO_TICK = { "Device details are always shared": 1 };
  const fixable = (i) => i.level !== "good" && i.pts > 0 && !!i.fix && !NO_TICK[i.title];
  let CHANGES = null;
  function fixesGet() { const f = SS.store(FIX_KEY); return f && typeof f === "object" && !Array.isArray(f) ? f : {}; }
  function tickBtn(title, done) {
    return '<button type="button" class="fix-tick" data-t="' + esc(title) + '" aria-pressed="' + (done ? "true" : "false") + '"><span class="ft-box" aria-hidden="true">' + SS.icon("check") + "</span><span class=\"ft-l\">" + esc(SS.tr(done ? "Done" : "Mark as done")) + '</span><span class="sr-only">: ' + esc(SS.tr(title)) + "</span></button>";
  }
  function ago(t) {
    const sec = Math.max(0, (Date.now() - t) / 1000);
    if (sec < 60) return SS.tr("just now");
    try {
      const rtf = new Intl.RelativeTimeFormat(SS.lang === "it" ? "it-IT" : "en", { numeric: "auto" });
      const m = sec / 60, h = m / 60, d = h / 24;
      if (m < 60) return rtf.format(-Math.round(m), "minute");
      if (h < 24) return rtf.format(-Math.round(h), "hour");
      if (d < 45) return rtf.format(-Math.round(d), "day");
      return rtf.format(-Math.round(d / 30), "month");
    } catch (e) { return new Date(t).toLocaleDateString(SS.locale); }
  }
  function spark(hist) {
    if (hist.length < 3) return "";
    const W = 168, H = 40, P = 5, n = hist.length;
    // zoom to the scores you actually had (at least a 20 point window) so a small drop still shows
    const vals = hist.map((h) => h.s), mid = (Math.max(...vals) + Math.min(...vals)) / 2;
    const span = Math.max(20, Math.max(...vals) - Math.min(...vals) + 8);
    const lo = Math.max(0, Math.min(100 - span, mid - span / 2));
    const x = (i) => P + (i * (W - 2 * P)) / (n - 1), y = (v) => P + ((lo + span - v) * (H - 2 * P)) / span;
    const pts = hist.map((h, i) => x(i).toFixed(1) + "," + y(h.s).toFixed(1)).join(" ");
    const dots = hist.map((h, i) => '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(h.s).toFixed(1) + '" r="' + (i === n - 1 ? 3.6 : 2.4) + '" fill="' + (i === n - 1 ? xColor(h.s) : "var(--muted)") + '"/>').join("");
    return '<div class="xp-spark"><span class="xp-k">' + esc(SS.tr("Your last {n} scans", { n: n })) + '</span><svg viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(hist.map((h) => h.s).join(", ")) + '"><polyline points="' + pts + '" fill="none" stroke="var(--cyan)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" opacity=".7"/>' + dots + "</svg></div>";
  }
  function renderProg(hist, total) {
    const box = $("x-prog");
    if (!box) return;
    box.hidden = false;
    const last = hist.length >= 2 ? hist[hist.length - 2] : null;
    if (!last) {
      box.innerHTML = '<p class="xp-first">' + SS.icon("save") + "<span>" + esc(SS.tr("Your score is saved on this device. Fix something below, then press Scan again to see it drop.")) + "</span></p>";
      return;
    }
    const d = total - last.s, cls = d < 0 ? "good" : d > 0 ? "bad" : "same";
    const note = d < 0 ? SS.tr("{n} points lower than last time. Nice work, you are less exposed.", { n: -d })
      : d > 0 ? SS.tr("{n} points higher than last time. See what is new in the list.", { n: d }) : SS.tr("Same score as last time.");
    box.innerHTML = '<div class="xp-row">' +
      '<div class="xp-cell"><span class="xp-k">' + esc(SS.tr("Last scan")) + "</span><b>" + last.s + "</b><small>" + esc(ago(last.t)) + "</small></div>" +
      '<span class="xp-arrow" aria-hidden="true">' + SS.icon("arrow") + "</span>" +
      '<div class="xp-cell"><span class="xp-k">' + esc(SS.tr("Now")) + '</span><b style="color:' + xColor(total) + '">' + total + "</b><small>" + esc(SS.tr("this scan")) + "</small></div>" +
      '<span class="xp-delta ' + cls + '">' + (d < 0 ? "↓ " + -d : d > 0 ? "↑ " + d : "=") + "</span></div>" +
      '<p class="xp-note ' + cls + '">' + esc(note) + "</p>" + spark(hist);
  }
  function renderCheck() {
    const box = $("x-check");
    if (!box) return;
    const all = [...document.querySelectorAll("#x-list .fix-tick")];
    if (!all.length) { box.hidden = true; return; }
    const done = all.filter((b) => b.getAttribute("aria-pressed") === "true").length, n = all.length;
    const chips = (list, cls, label) => list.length ? '<div class="xc-chg ' + cls + '"><span class="xc-lab">' + esc(SS.tr(label)) + "</span>" + list.map((t) => '<span class="xc-chip">' + esc(SS.tr(t)) + "</span>").join("") + "</div>" : "";
    box.hidden = false;
    box.innerHTML = '<div class="xc-head"><span class="xc-k">' + SS.icon("listCheck") + esc(SS.tr("Fix it checklist")) + '</span><span class="xc-n">' + esc(SS.tr("{d} of {n} done", { d: done, n: n })) + "</span></div>" +
      '<div class="xc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + done + '" aria-label="' + esc(SS.tr("Fix it checklist")) + '"><i style="width:' + Math.round((done / n) * 100) + '%"></i></div>' +
      '<p class="xc-note">' + esc(SS.tr(done === n ? "All done. Press Scan again to see your new score." : "Work through the numbered steps. Tick each one when done, then press Scan again.")) + " " + esc(SS.tr("Ticks are saved on this device only. The score only changes when the scan sees the fix.")) + "</p>" +
      (CHANGES ? chips(CHANGES.gone, "good", "No longer detected") + chips(CHANGES.added, "warn", "New this time") : "");
  }
  function progress(items, total) {
    const issues = items.filter((i) => i.level !== "good" && i.pts > 0).map((i) => i.title);
    const saved = SS.store(SCAN_KEY);
    const hist = saved && Array.isArray(saved.h) ? saved.h.filter((x) => x && isFinite(x.s) && isFinite(x.t)).map((x) => ({ t: +x.t, s: Math.max(0, Math.min(100, Math.round(+x.s))) })) : [];
    const prev = saved && Array.isArray(saved.f) ? saved.f.filter((t) => typeof t === "string") : null;
    const nh = hist.concat([{ t: Date.now(), s: total }]).slice(-10);
    SS.store(SCAN_KEY, { v: 1, h: nh, f: issues });
    if (prev && hist.length) CHANGES = { gone: prev.filter((t) => issues.indexOf(t) < 0), added: issues.filter((t) => prev.indexOf(t) < 0) };
    // a tick on something the scan no longer sees has done its job
    const ticks = fixesGet();
    let drop = false;
    Object.keys(ticks).forEach((t) => { if (issues.indexOf(t) < 0) { delete ticks[t]; drop = true; } });
    if (drop) SS.store(FIX_KEY, ticks);
    renderProg(nh, total);
    renderCheck();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#x-list .fix-tick");
    if (!b) return;
    const t = b.dataset.t, ticks = fixesGet(), on = !ticks[t];
    if (on) ticks[t] = Date.now(); else delete ticks[t];
    SS.store(FIX_KEY, ticks);
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.querySelector(".ft-l").textContent = SS.tr(on ? "Done" : "Mark as done");
    const f = b.closest(".finding"); if (f) f.classList.toggle("ticked", on);
    if (on) SS.event("fix-tick", true);
    renderCheck();
  });
  // read once and clear straight away, so a scan that fails can never leave the flag behind
  const RESCAN = (() => { try { const r = sessionStorage.getItem("ey-rescan") === "1"; sessionStorage.removeItem("ey-rescan"); return r; } catch (e) { return false; } })();
  function rescanButton() {
    const b = $("x-rescan");
    if (!b) return;
    if (DEMO) { b.hidden = true; return; }
    b.disabled = false;
    b.onclick = () => {
      SS.event("rescan");
      try { sessionStorage.setItem("ey-rescan", "1"); } catch (e) {}
      try { history.scrollRestoration = "manual"; } catch (e) {}
      b.disabled = true;
      setTimeout(() => location.reload(), 150);
    };
  }
  function goTo(el) {
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 84), behavior: calm ? "auto" : "smooth" });
  }
  function afterRescan() {
    try { history.scrollRestoration = "auto"; } catch (e) {}
    goTo($("exposure"));
    const p = $("x-prog");
    if (p) { p.classList.remove("xp-flash"); void p.offsetWidth; p.classList.add("xp-flash"); }
  }

  // ---------- Run ----------
  // ---------- Example data mode (?demo=1): no lookups, safe to show friends ----------
  const DEMO = new URLSearchParams(location.search).has("demo");
  if (DEMO) {
    const DEMO_INFO = { ip: "203.0.113.42", city: "Sydney", region: "New South Wales", country: "Australia", cc: "AU", lat: -33.87, lon: 151.21, isp: "Example Broadband Pty Ltd", org: "Example Broadband", asn: "AS64500", tz: browserTZ };
    lookupIP = async () => DEMO_INFO;
    webrtcIPs = async () => [];
    detectBlocker = async () => false;
    reverseDNS = async () => "203-0-113-42.example-broadband.net";
    otherIP = async () => "2001:db8:4f2a:12::7";
  }
  function demoUi() {
    const a = $("demo-link");
    if (!a) return;
    if (DEMO) {
      a.textContent = SS.tr("Show my real data");
      a.href = location.pathname + "#scan";
      const t = document.createElement("div");
      t.className = "demo-banner";
      t.innerHTML = SS.icon("info") + "<span>" + SS.tr("You are viewing example data. Nothing here is about you.") + '</span><a class="demo-exit" href="' + location.pathname + '#scan">' + SS.tr("Show my real data") + "</a>";
      $("scan").insertBefore(t, $("scan").children[1]);
    }
  }

  // ---------- Precise location demo (only when the visitor presses the button and clicks Allow) ----------
  function distKm(a, b) {
    const R = 6371, rad = (x) => (x * Math.PI) / 180;
    const dLat = rad(b[0] - a[0]), dLon = rad(b[1] - a[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function geoDemo() {
    const btn = $("geo-btn"), out = $("geo-result");
    if (!btn || !out) return;
    btn.addEventListener("click", () => {
      SS.event("tool-geo-demo", true);
      out.hidden = false;
      out.className = "geo-result";
      if (!navigator.geolocation) { out.textContent = SS.tr("Your browser does not support location."); return; }
      btn.disabled = true;
      out.textContent = SS.tr("Waiting for your answer in the browser prompt…");
      navigator.geolocation.getCurrentPosition((pos) => {
        btn.disabled = false;
        const lat = pos.coords.latitude, lon = pos.coords.longitude, acc = Math.max(1, Math.round(pos.coords.accuracy || 0));
        let html = "<b>" + esc(SS.tr("With one click on Allow, this page knows where you are to within {m} metres.", { m: acc.toLocaleString(SS.locale) })) + "</b>";
        if (IPLL && !DEMO) {
          const d = distKm(IPLL, [lat, lon]);
          html += " " + esc(SS.tr("Your IP address alone only placed you about {d} km away.", { d: d < 10 ? d.toFixed(1) : String(Math.round(d)) }));
        }
        html += " " + esc(SS.tr("It stays on this page and is never sent to us. Only allow location for apps that truly need it, like maps or deliveries."));
        out.className = "geo-result bad";
        out.innerHTML = html;
        if (MAP && typeof L !== "undefined") {
          try {
            L.circle([lat, lon], { radius: Math.max(acc, 15), color: "#f87171", weight: 1, fillColor: "#f87171", fillOpacity: 0.2 }).addTo(MAP);
            L.marker([lat, lon], { icon: L.divIcon({ className: "", html: '<div class="pulse-marker exact"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(MAP);
            if (IPLL) {
              L.polyline([IPLL, [lat, lon]], { color: "#fbbf24", weight: 2, dashArray: "6 6" }).addTo(MAP);
              MAP.fitBounds(L.latLngBounds([IPLL, [lat, lon]]).pad(0.3), { maxZoom: 13 });
            } else MAP.setView([lat, lon], 13);
          } catch (e) {}
        }
      }, (err) => {
        btn.disabled = false;
        out.className = "geo-result good";
        out.textContent = err && err.code === 1
          ? SS.tr("You clicked Block. Good choice: a website only gets your exact location if you allow it, so say no unless it really needs it.")
          : SS.tr("Your browser could not find your location right now.");
      }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
  }

  // ---------- Security health: is your browser and system still getting security fixes? ----------
  function engineInfo() {
    const ua = navigator.userAgent;
    let m;
    if ((m = ua.match(/Firefox\/(\d+)/)) || (m = ua.match(/FxiOS\/(\d+)/))) return { kind: "firefox", v: +m[1], name: "Firefox" };
    if (/SamsungBrowser/.test(ua)) return { kind: "samsung", name: "Samsung Internet" };
    if ((m = ua.match(/CriOS\/(\d+)/))) return { kind: "chrome", v: +m[1], name: "Chrome" };
    if ((m = ua.match(/Edg\/(\d+)/))) return { kind: "chrome", v: +m[1], name: "Edge" };
    if ((m = ua.match(/Chrome\/(\d+)/))) return { kind: "chrome", v: +m[1], name: /OPR\//.test(ua) ? "Opera" : navigator.brave ? "Brave" : "Chrome" };
    if (/Safari\//.test(ua)) return { kind: "safari", name: "Safari" };
    return null;
  }
  async function latestVersion(kind) {
    const key = "ey-latest-" + kind;
    try { const c = JSON.parse(sessionStorage.getItem(key) || "null"); if (c && c.v) return c; } catch (e) {}
    try {
      let out = null;
      if (kind === "chrome") {
        const r = await SS.fetchTimeout("https://versionhistory.googleapis.com/v1/chrome/platforms/win/channels/stable/versions?pageSize=5", {}, 4000);
        if (r.ok) {
          const d = await r.json();
          const majors = (d.versions || []).map((x) => parseInt(String(x.version), 10)).filter((n) => n > 0);
          if (majors.length) out = { v: Math.max.apply(null, majors) };
        }
      } else if (kind === "firefox") {
        const r = await SS.fetchTimeout("https://product-details.mozilla.org/1.0/firefox_versions.json", {}, 4000);
        if (r.ok) {
          const d = await r.json();
          const v = parseInt(d.LATEST_FIREFOX_VERSION, 10);
          if (v > 0) out = { v: v, esr: [parseInt(d.FIREFOX_ESR, 10), parseInt(d.FIREFOX_ESR_NEXT, 10)].filter((n) => n > 0) };
        }
      }
      if (out) { try { sessionStorage.setItem(key, JSON.stringify(out)); } catch (e) {} }
      return out;
    } catch (e) { return null; }
  }
  // Deliberately low estimate (both browsers ship about every 4 weeks), used only when the live check is blocked
  function estimatedLatest(kind) {
    const base = kind === "firefox" ? Date.UTC(2022, 4, 3) : Date.UTC(2022, 2, 29);
    return 100 + Math.floor((Date.now() - base) / (30 * 864e5));
  }
  const UPDATE_FIX = {
    Chrome: "Open the menu (three dots), then Help, About Google Chrome. It updates by itself; click Relaunch when it is done.",
    Edge: "Open the menu (three dots), then Help and feedback, About Microsoft Edge. Restart it when asked.",
    Firefox: "Open the menu (three lines), then Help, About Firefox. Restart it when asked.",
    Opera: "Open the menu, then Update & Recovery, and check for updates.",
    Brave: "Open the menu, then Help, About Brave. Restart it when asked.",
  };
  async function browserHealth() {
    const e = engineInfo();
    if (!e) return null;
    if (e.kind === "safari") return { s: "info", t: "Safari updates with your system", x: "Safari gets its security fixes through system updates, so keeping your system updated (see below) also keeps Safari safe." };
    if (e.kind === "samsung") return { s: "info", t: "Keep Samsung Internet updated", x: "Update it from the Galaxy Store or Google Play when updates are offered." };
    const mobile = /Android|iPhone|iPad|iPod/.test(navigator.userAgent);
    const fix = mobile ? "Update it from Google Play or the App Store." : UPDATE_FIX[e.name] || "Check for updates in your browser's menu, then restart it.";
    const vars = { b: e.name, v: e.v };
    const live = await latestVersion(e.kind);
    if (live) {
      vars.l = live.v;
      if (e.kind === "firefox" && live.esr && live.esr.indexOf(e.v) >= 0) return { s: "good", t: "Your browser is up to date", x: SS.tr("{b} {v} is an extended support version that still gets security fixes.", vars) };
      const behind = live.v - e.v;
      if (behind <= 0) return { s: "good", t: "Your browser is up to date", x: SS.tr("{b} {v} is the latest version.", vars) };
      if (behind <= 2) return { s: "good", t: "Your browser is nearly up to date", x: SS.tr("You have {b} {v} and the latest is {l}. Updates roll out over a few days: restart your browser to finish updating.", vars), f: fix };
      return { s: "bad", t: "Your browser is out of date", x: SS.tr("You have {b} {v} but the latest is {l}. Old versions have known security holes that scam websites use to attack you.", vars), f: fix };
    }
    if (estimatedLatest(e.kind) - e.v >= 8) return { s: "bad", t: "Your browser looks out of date", x: SS.tr("{b} {v} looks several months old. Old versions have known security holes that scam websites use to attack you.", vars), f: fix };
    return { s: "good", t: "No sign your browser is out of date", x: SS.tr("{b} {v}. Browsers update by themselves, but only finish after a restart, so close and reopen yours now and then.", vars) };
  }
  function systemHealth() {
    const ua = navigator.userAgent;
    const plat = (navigator.userAgentData && navigator.userAgentData.platform) || "";
    const hi = EXTRA.ua;
    const pv = hi && hi.platformVersion ? parseFloat(hi.platformVersion) : NaN;
    let m;
    if (/Windows NT (5|6)\./.test(ua)) return { s: "bad", t: "Your version of Windows is no longer supported", x: "Windows 7 and 8 stopped getting security updates years ago. Websites and files can use known security holes on your computer.", f: "Move to a supported system as soon as you can, or put ChromeOS Flex or Linux on older hardware." };
    if (/Windows/.test(ua)) {
      if (/Windows/i.test(plat) && isFinite(pv)) {
        if (pv >= 13) return { s: "good", t: "Windows 11 gets security updates", x: "Microsoft still fixes security holes in your version of Windows.", f: "Keep Windows Update turned on and restart when it asks." };
        return { s: "bad", t: "Windows 10 no longer gets security updates", x: "Microsoft ended support for Windows 10 in October 2025. Unless your workplace pays for extended updates, new security holes are not fixed, so your computer gets less safe every month.", f: "Upgrade to Windows 11 for free if your computer supports it: Settings, Windows Update. If it does not, consider a newer computer, or ChromeOS Flex or Linux on the old one." };
      }
      return { s: "info", t: "Are you on Windows 10 or 11?", x: "Your browser hides which version of Windows you use. If it is Windows 10, it stopped getting security updates in October 2025.", f: "To check: press the Windows key, type winver and press Enter." };
    }
    if ((m = ua.match(/(?:iPhone|iPad|iPod).*? OS (\d+)_/))) {
      const v = +m[1];
      if (v >= 18) return { s: "good", t: "Your iPhone or iPad system is recent", x: "Apple still sends security fixes for your version.", f: "Settings, General, Software Update. Turn on Automatic Updates." };
      if (v === 17) return { s: "warn", t: "Your iPhone or iPad system is getting old", x: "iOS 17 now gets fewer security fixes than newer versions.", f: "Settings, General, Software Update. If no update is offered, your device may be too old for newer versions." };
      return { s: "bad", t: "Your iPhone or iPad no longer gets security updates", x: SS.tr("iOS {v} is no longer updated by Apple, so known security holes stay open.", { v: v }), f: "Settings, General, Software Update. If nothing newer is offered, it may be time for a newer device." };
    }
    if (/Android/.test(ua)) {
      let v = /Android/i.test(plat) && isFinite(pv) ? Math.floor(pv) : NaN;
      if (!isFinite(v)) { const a = ua.match(/Android (\d+)/); if (a && !(+a[1] === 10 && /Chrome\//.test(ua))) v = +a[1]; }
      if (!isFinite(v)) return { s: "info", t: "Check your Android version", x: "Your browser hides your Android version. Phones that no longer get updates are an easy target.", f: "Settings, About phone, Android version. Then Settings, System, Software update." };
      if (v >= 14) return { s: "good", t: "Your Android version is recent", x: SS.tr("Android {v} still gets security fixes.", { v: v }), f: "Settings, System, Software update. Install updates when your phone offers them." };
      if (v >= 12) return { s: "warn", t: "Your Android version is getting old", x: SS.tr("Android {v} gets fewer security fixes, and many phone makers have stopped updating it.", { v: v }), f: "Settings, System, Software update. If nothing is offered, your phone may no longer be supported." };
      return { s: "bad", t: "Your Android version no longer gets security updates", x: SS.tr("Android {v} is no longer updated, so known security holes stay open.", { v: v }), f: "Check Settings, System, Software update. If nothing newer is offered, consider a newer phone." };
    }
    if (/Macintosh|Mac OS X/.test(ua)) {
      if (/macOS/i.test(plat) && isFinite(pv) && pv > 0) {
        const v = Math.floor(pv);
        if (v >= 15) return { s: "good", t: "Your macOS version is recent", x: "Apple still sends security fixes for your version.", f: "System Settings, General, Software Update." };
        if (v === 14) return { s: "warn", t: "Your macOS version is getting old", x: "Apple fully supports only the latest versions and gives older ones fewer security fixes.", f: "System Settings, General, Software Update. Install the newest version your Mac supports." };
        return { s: "bad", t: "Your macOS version no longer gets security updates", x: "Apple no longer fixes security holes in your version of macOS.", f: "System Settings, General, Software Update. Install the newest version your Mac supports." };
      }
      return { s: "info", t: "Check your macOS version", x: "Your browser hides your exact macOS version. Apple fully supports only the latest versions.", f: "Apple menu, About This Mac. Then System Settings, General, Software Update." };
    }
    if (/CrOS/.test(ua)) return { s: "good", t: "ChromeOS updates itself", x: "ChromeOS installs security updates automatically. Restart your device now and then to finish them." };
    if (/Linux/.test(ua)) return { s: "info", t: "Keep your Linux system updated", x: "Install your distribution's security updates regularly." };
    return null;
  }
  async function passkeyHealth() {
    try {
      if (!window.PublicKeyCredential || !PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) return { s: "info", t: "This browser cannot use passkeys", x: "Passkeys are the safest way to sign in, but this browser does not support them." };
      const ok = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (ok) return { s: "good", t: "Your device is ready for passkeys", x: "Passkeys let you sign in with your fingerprint, face or PIN instead of a password, and fake login pages cannot steal them.", f: "Turn them on for your Google, Apple and Microsoft accounts and your bank, where offered." };
      return { s: "info", t: "This device has no built in passkey unlock", x: "Passkeys are the safest way to sign in. This device has no fingerprint, face or PIN unlock for them, but you can store passkeys on your phone or in a password manager." };
    } catch (e) { return null; }
  }
  async function securityHealth() {
    const list = $("health-list"), chip = $("health-chip");
    if (!list) return;
    const out = [];
    const [br, pk] = await Promise.all([browserHealth().catch(() => null), passkeyHealth()]);
    if (br) out.push(br);
    const sys = systemHealth();
    if (sys) out.push(sys);
    const pm = (EXTRA.exts || []).filter((x) => x[1] === "pm").map((x) => x[0]);
    if (pm.length) out.push({ s: "good", t: "Password manager detected", x: SS.tr("{p} helps you use a different strong password for every site. That is one of the best things you can do.", { p: pm.join(", ") }) });
    if (pk) out.push(pk);
    const order = { bad: 0, warn: 1, info: 2, good: 3 };
    out.sort((a, b) => order[a.s] - order[b.s]);
    list.innerHTML = out.map((i, k) =>
      '<div class="finding ' + i.s + '" style="animation-delay:' + k * 60 + 'ms"><div class="fi">' + SS.icon(i.s === "good" ? "checkCircle" : i.s === "bad" ? "xCircle" : i.s === "warn" ? "alert" : "info") + "</div><div><h4>" + esc(SS.tr(i.t)) + "</h4><p>" + esc(SS.tr(i.x)) + "</p>" +
      (i.f ? '<div class="fix"><b>' + esc(SS.tr("How:")) + "</b> " + esc(SS.tr(i.f)) + "</div>" : "") + "</div><div></div></div>").join("");
    const issues = out.filter((i) => i.s === "bad" || i.s === "warn").length;
    if (chip) {
      chip.textContent = issues ? SS.tr(issues === 1 ? "1 thing to fix" : "{n} things to fix", { n: issues }) : SS.tr("Looks good");
      chip.className = "health-chip " + (out.some((i) => i.s === "bad") ? "bad" : issues ? "warn" : "good");
    }
  }

  async function run() {
    SS.event("tool-exposure-scan", true);
    log("info", "Scan started. Reading what this page can see…");
    geoDemo();
    demoUi();
    detectionHud();
    // after "Scan again" on a computer, show the scan as it runs (phones reopen the Scan tab by themselves)
    if (RESCAN && !document.body.classList.contains("m-app")) goTo(document.querySelector('.zone-head[data-mtab="scan"]') || $("scan"));
    // Network checks start first, then the local checks run in short steps so the page stays responsive
    const network = Promise.all([lookupIP(), webrtcIPs(), detectBlocker()]);
    await pause();
    deviceInfo();
    liveTracker();
    await pause();
    const gpu = gpuName();
    const canvas = canvasData();
    await pause();
    const fpPromise = fingerprint(gpu, canvas).then((id) => { $("fp-id").textContent = id; fpArt(id); });
    await pause();
    const extraPromise = extraSignals().catch(() => {});
    extraPromise.then(() => securityHealth()).catch(() => {});
    const [info, rtc, blocked] = await network;
    const items = [];
    let dc = false, leak = false;

    if (!info) {
      log("ok", "IP lookup blocked by a privacy tool");
      if ($("mt-ip")) { $("mt-ip").textContent = SS.tr("Hidden"); $("mt-loc").textContent = SS.tr("A privacy tool blocked the IP lookup. Good sign."); }
      $("ip").textContent = "Hidden";
      $("ip-sub").innerHTML = "We could not look up your IP. An ad blocker or privacy extension may be blocking it. That is a good sign for your privacy.";
      ["v-city", "v-country", "v-isp", "v-asn", "v-coords", "v-vpn", "v-tz", "v-host", "v-v6"].forEach((id) => setV(id, "Blocked"));
      showMap(NaN, NaN);
      items.push({ level: "good", pts: 0, title: "Your IP lookup was blocked", text: "A privacy tool stopped us looking up your IP location. Most websites will still see your IP address itself." });
    } else {
      decode($("ip"), info.ip);
      decode($("mt-ip"), info.ip);
      log("bad", "Public IP address found: {ip}", { ip: info.ip });
      try { if (info.cc) info.country = new Intl.DisplayNames([SS.locale || navigator.language || "en"], { type: "region" }).of(info.cc.toUpperCase()) || info.country; } catch (e) {}
      const isV6 = info.ip.includes(":");
      $("ip-sub").innerHTML = flagImg(info.cc, 24) + esc([info.city, info.country].filter(Boolean).join(", ")) +
        ' <span class="tag" style="margin-left:4px">' + (isV6 ? "IPv6" : "IPv4") + "</span>" +
        ' <button class="btn btn-ghost btn-sm" id="copy-ip">' + SS.icon("copy") + "Copy</button>";
      $("copy-ip").addEventListener("click", () => SS.copyText(info.ip));
      setV("v-city", esc([info.city, info.region].filter(Boolean).join(", ") || "Unknown"));
      setV("v-country", flagImg(info.cc, 18) + esc(info.country || "Unknown"));
      setV("v-isp", esc(info.isp || "Unknown"));
      setV("v-asn", esc(info.asn ? (String(info.asn).startsWith("AS") ? info.asn : "AS" + info.asn) : "Unknown"));
      setV("v-coords", isFinite(info.lat) ? (+info.lat).toFixed(2) + ", " + (+info.lon).toFixed(2) : "Unknown");
      dc = looksLikeDatacenter(info);
      if (info.city || info.country) log(dc ? "info" : "warn", "Location estimated: {p}", { p: [info.city, info.country].filter(Boolean).join(", ") });
      if (info.isp) log("info", "Internet provider: {i}", { i: info.isp });
      if ($("mt-loc")) $("mt-loc").innerHTML = flagImg(info.cc, 18) + esc([info.city, info.country].filter(Boolean).join(", ") + (info.isp ? " · " + info.isp : ""));
      const tzMismatch = info.tz && browserTZ !== "Unknown" && info.tz !== browserTZ;
      if (dc) { setV("v-vpn", "Likely VPN or proxy", "good"); log("ok", "VPN or proxy detected"); }
      else if (tzMismatch) { setV("v-vpn", "Possibly (time zones differ)", "warn"); log("warn", "Time zone does not match your IP location"); }
      else { setV("v-vpn", "Not detected: real IP visible", "bad"); log("bad", "No VPN: your real IP address is visible"); }
      if (info.tz) setV("v-tz", tzMismatch ? "Mismatch: IP says " + esc(info.tz) : "Matches your IP location", tzMismatch ? "warn" : "good");
      else setV("v-tz", "Unknown");
      const sh = $("shodan-link"); if (sh) sh.href = "https://www.shodan.io/host/" + encodeURIComponent(info.ip);
      showMap(+info.lat, +info.lon);

      // WebRTC result
      if (rtc === null) setV("v-webrtc", "WebRTC disabled (safe)", "good");
      else if (rtc.length === 0) setV("v-webrtc", "No leak detected", "good");
      else {
        const other = rtc.filter((x) => x !== info.ip);
        const sameFamily = other.filter((x) => x.includes(":") === isV6);
        if (other.length === 0) setV("v-webrtc", "No leak (matches your IP)", "good");
        else if (sameFamily.length && dc) { setV("v-webrtc", "LEAK: real IP " + esc(sameFamily[0]), "bad"); leak = true; }
        else setV("v-webrtc", "Also visible: " + esc(other[0]), dc ? "bad" : "warn");
      }

      log(leak ? "bad" : "ok", leak ? "WebRTC is leaking your real IP" : "WebRTC leak test passed");

      // exposure items from network data
      const place = esc([info.city, info.country].filter(Boolean).join(", "));
      if (dc && !tzMismatch) items.push({ level: "good", pts: 0, title: "Your real IP address looks hidden", text: "Your connection appears to come from a VPN, proxy or hosting network, so websites see that instead of your home connection." });
      else if (dc || tzMismatch) items.push({ level: "warn", pts: 10, title: "You may be using a VPN, but clues remain", text: "Your device time zone does not match where your IP address appears to be. Websites can use this mismatch to spot VPN users.", fix: "This is normal with a VPN. Choose a VPN server in your own country if you want it to look less obvious." });
      else items.push({ level: "bad", pts: 25, title: "Your real IP address and provider are visible", text: "Every site can see <b>" + esc(info.ip) + "</b> and that you use <b>" + esc(info.isp || "your provider") + "</b>.", fix: "Use a reputable VPN when you want to hide this. Proton VPN has a good free plan." });
      if (!dc && info.city) items.push({ level: "warn", pts: 10, title: "Your approximate location is visible", text: "Your IP address places you around <b>" + place + "</b>.", fix: "A VPN shows the VPN server's location instead of yours." });
      if (leak) dropHidden(items);
      if (leak) items.push({ level: "bad", pts: 20, title: "WebRTC is leaking your real IP", text: "Even with a VPN, your browser revealed another IP address through WebRTC.", fix: "Turn on WebRTC leak protection in your VPN app, or in uBlock Origin settings tick \"Prevent WebRTC from leaking local IP addresses\"." });

      // second address: IPv6 (or IPv4) can slip around a VPN that only covers one kind
      $("k-v6").textContent = SS.tr(isV6 ? "IPv4 address" : "IPv6 address");
      const other = await otherIP(isV6);
      if (other === undefined) setV("v-v6", SS.tr("Lookup unavailable"));
      else if (other === null) setV("v-v6", SS.tr(isV6 ? "None: IPv6 only" : "None: IPv4 only"), dc ? "good" : null);
      else if (dc) {
        const own = await ipOwner(other);
        if (own && !looksLikeDatacenter(own)) {
          setV("v-v6", esc(SS.tr("LEAK: {p} sees {ip}", { p: own.isp || SS.tr("your provider"), ip: other })), "bad");
          log("bad", "Second IP address is leaking around your VPN");
          dropHidden(items);
          items.push({ level: "bad", pts: 20, title: isV6 ? "Your VPN is leaking your IPv4 address" : "Your VPN is leaking your IPv6 address", text: SS.tr("Your VPN hides one address, but websites can still reach you on {ip}, which belongs to {p}. That gives away your real provider and area.", { ip: "<b>" + esc(other) + "</b>", p: "<b>" + esc(own.isp || SS.tr("your provider")) + "</b>" }), fix: SS.tr("Turn on IPv6 leak protection (sometimes called \"block IPv6\") in your VPN app, or turn off IPv6 on your device while the VPN is on.") });
        } else if (own) setV("v-v6", esc(SS.tr("Also through your VPN: {ip}", { ip: other })), "good");
        else setV("v-v6", esc(SS.tr("Visible: {ip}", { ip: other })), "warn");
      } else {
        setV("v-v6", esc(other), "warn");
        log("warn", "Second IP address found: {ip}", { ip: other });
        if (!isV6) items.push({ level: "warn", pts: 3, title: "Your IPv6 address is visible too", text: SS.tr("Websites can also see {ip}. Many providers give each home a fixed IPv6 range, so it can point to your household for months.", { ip: "<b>" + esc(other) + "</b>" }), fix: SS.tr("A VPN that also covers IPv6 hides it. Most good VPN apps do.") });
      }

      // reverse DNS (not blocking the main results)
      const host = await reverseDNS(info.ip);
      if (host === undefined) setV("v-host", "Lookup unavailable");
      else if (host === null) setV("v-host", "None (not revealing)", "good");
      else {
        setV("v-host", esc(host), dc ? null : "warn");
        log("warn", "Reverse DNS reveals: {h}", { h: host });
        if (!dc) items.push({ level: "warn", pts: 5, title: "Your connection has a public hostname", text: "Your IP address resolves to <b>" + esc(host) + "</b>, which can reveal your provider, region or connection type.", fix: "Nothing to fix yourself; a VPN hides it." });
      }
    }
    if (!info) {
      if (rtc && rtc.length) setV("v-webrtc", "Visible: " + esc(rtc[0]), "warn");
      else setV("v-webrtc", rtc === null ? "WebRTC disabled (safe)" : "No leak detected", "good");
    }

    // blocker
    log(blocked ? "ok" : "warn", blocked ? "Ad and tracker blocker detected" : "No ad or tracker blocker detected");
    if (blocked) { setV("v-block", "Detected: good", "good"); items.push({ level: "good", pts: 0, title: "You use an ad or tracker blocker", text: "Your browser hides advertising elements, which also blocks many trackers and malicious ads." }); }
    else { setV("v-block", "Not detected", "warn"); items.push({ level: "warn", pts: 15, title: "No ad or tracker blocker detected", text: "Trackers and ad networks can follow you from site to site. Malicious ads are also a common way to spread malware.", fix: "Install uBlock Origin (Firefox, Edge) or uBlock Origin Lite (Chrome), or use the Brave browser." }); }

    // privacy signals
    const gpc = navigator.globalPrivacyControl === true;
    const dnt = navigator.doNotTrack === "1" || window.doNotTrack === "1";
    if (gpc) items.push({ level: "good", pts: 0, title: "Global Privacy Control is on", text: "Your browser tells websites not to sell or share your data. In some places, including California, sites must respect it." });
    else items.push({ level: "warn", pts: 5, title: "Global Privacy Control is off", text: dnt ? "Do Not Track is on, but most sites ignore it. Its successor, Global Privacy Control, is off." : "Your browser does not ask websites to stop selling or sharing your data.", fix: "Brave and the DuckDuckGo browser turn it on automatically. In Firefox look for \"Tell websites not to sell or share my data\" in Settings, Privacy &amp; Security." });
    const genericGPU = !gpu || gpu === "Hidden" || /^(apple gpu|webkit webgl|mozilla)$/i.test(gpu);
    if (genericGPU) items.push({ level: "good", pts: 0, title: "Your graphics card model is hidden", text: "Your browser does not reveal the exact graphics hardware." });
    else items.push({ level: "warn", pts: 10, title: "Your exact graphics card is visible", text: "Websites can read <b>" + esc(gpu) + "</b>. Combined with your screen and settings, it helps identify your device.", fix: "Brave, Safari and Firefox (with fingerprinting protection) limit what the graphics card reveals." });
    if (canvasProtected(canvas)) items.push({ level: "good", pts: 0, title: "Canvas fingerprinting is blocked", text: "Your browser stops websites from reading a hidden drawing used to fingerprint devices." });
    else items.push({ level: "warn", pts: 10, title: "Your browser can be fingerprinted", text: "Websites can draw an invisible image and read back tiny differences unique to your device. See your fingerprint ID below.", fix: "Brave randomises fingerprints. Firefox and Safari include fingerprinting protection; Tor Browser blocks it fully." });
    items.push({ level: "warn", pts: 5, title: "Device details are always shared", text: "Your screen size, language, time zone and number of processor cores are visible to every site. Almost every browser shares these.", fix: "Not fully avoidable. Privacy browsers make these values more generic." });

    await extraPromise;
    log("warn", "{n} more details read silently, with no permission asked", { n: SIG.filter((x) => !x.free).length });
    if (EXTRA.fonts && EXTRA.fonts.found.length >= 25) {
      const hint = EXTRA.hints ? " " + SS.tr("From them we can guess you have {s}.", { s: EXTRA.hints.map((h) => SS.tr(h)).join(", ") }) : "";
      items.push({ level: "warn", pts: 8, title: "Your installed fonts identify you", text: SS.tr("Websites can tell which of {t} common fonts you have, and you have {n}.", { t: EXTRA.fonts.total, n: EXTRA.fonts.found.length }) + hint + " " + SS.tr("The exact set is close to unique, so it works like a name tag."), fix: SS.tr("Brave and Tor Browser limit font detection. Safari and Firefox only expose a standard set.") });
    } else if (EXTRA.fonts) {
      items.push({ level: "good", pts: 0, title: "Your browser limits font detection", text: SS.tr("We could only see {n} of {t} common fonts, so your font list does not single you out.", { n: EXTRA.fonts.found.length, t: EXTRA.fonts.total }) });
    }
    if (EXTRA.batt) items.push({ level: "warn", pts: 4, title: "Websites can read your battery level", text: SS.tr("Any site can see your battery is at {n}% and whether it is charging, with no permission. It has been used to follow people between private windows.", { n: EXTRA.batt.pct }), fix: SS.tr("Firefox and Safari do not share this. Chrome and Edge do.") });
    const wallets = (EXTRA.exts || []).filter((x) => x[1] === "wallet").map((x) => SS.tr(x[0]));
    if (wallets.length) items.push({ level: "bad", pts: 6, title: "Websites can see you have a crypto wallet", text: SS.tr("Any site can detect {w} in your browser. Scam sites look for wallets to target you with fake giveaways and \"wallet drainer\" pages that empty your account.", { w: wallets.join(", ") }), fix: SS.tr("Never approve a transaction or signature you did not expect, and keep crypto in a separate browser profile you only use for that.") });
    const others = (EXTRA.exts || []).filter((x) => x[1] !== "wallet").map((x) => SS.tr(x[0]));
    if (others.length) items.push({ level: "warn", pts: 3, title: "Some of your extensions are visible", text: SS.tr("Websites can tell you use {e}, because these extensions change the page. Each one makes your browser more recognisable.", { e: others.join(", ") }), fix: SS.tr("Keep only the extensions you really use, and remove ones you have forgotten about.") });
    if (EXTRA.priv) items.push({ level: "warn", pts: 0, title: "A private window does not hide you from websites", text: SS.tr("Private mode only stops your history and cookies being saved on this device. Websites still see your IP address, your location and everything on this page, and your fingerprint ID below usually stays the same."), fix: SS.tr("To hide your IP address use a VPN. To reduce fingerprinting use Brave, Firefox or Safari.") });
    if (EXTRA.media && (EXTRA.media.cam || EXTRA.media.mic)) items.push({ level: "warn", pts: 4, title: "Websites can count your cameras and microphones", text: SS.tr("Before asking any permission, a site can see you have {c} camera(s) and {m} microphone(s). It cannot see or hear anything, but the count helps identify your device.", { c: EXTRA.media.cam, m: EXTRA.media.mic }), fix: SS.tr("This is hard to avoid. Privacy browsers report fewer devices.") });

    await fpPromise;
    log("warn", "Browser fingerprint created: {id}", { id: $("fp-id").textContent });
    renderExposure(items);
    const total = Math.min(100, items.reduce((a, i) => a + i.pts, 0));
    if (!DEMO) progress(items, total);
    rescanButton();
    log(total >= 70 ? "bad" : total >= 40 ? "warn" : "ok", "Scan complete. Privacy exposure {n}/100", { n: total });
    const lvl = total >= 70 ? "bad" : total >= 40 ? "warn" : "ok";
    const mexp = $("mt-exp");
    if (mexp) { mexp.hidden = false; mexp.className = "scan-exp " + lvl; mexp.innerHTML = '<span class="se-k">' + esc(SS.tr("EXPOSURE")) + "</span><b>" + total + "</b><span>/100</span>"; }
    const top = items.filter((i) => i.level === "bad").concat(items.filter((i) => i.level === "warn")).sort((a, b) => b.pts - a.pts)[0];
    const mi = $("mt-issue");
    if (mi && top) { mi.hidden = false; mi.className = "mt-issue " + top.level; mi.innerHTML = SS.icon(top.level === "bad" ? "xCircle" : "alert") + "<span>" + esc(SS.tr(top.title)) + "</span>"; }
    else if (mi) { mi.className = "mt-issue good"; mi.innerHTML = SS.icon("check") + "<span>" + esc(SS.tr("No serious risks found")) + "</span>"; }
    const chip = $("scan-exp");
    if (chip) { chip.hidden = false; chip.className = "scan-exp " + (total >= 70 ? "bad" : total >= 40 ? "warn" : "ok"); chip.innerHTML = '<span class="se-k">' + esc(SS.tr("EXPOSURE")) + "</span><b>" + total + "</b><span>/100</span>"; }
    scanDone(!!info);
    if (RESCAN) afterRescan();
  }

  // Let the browser paint the first screen before the scan starts its work
  // On phones the scan lives in the Exposed? tab: it only starts when that tab is opened, so the Check tab opens fast
  document.addEventListener("DOMContentLoaded", () => {
    let started = false;
    const start = () => { if (started) return; started = true; requestAnimationFrame(() => setTimeout(run, 0)); };
    const phone = window.matchMedia("(max-width: 760px)").matches && document.body.classList.contains("m-app");
    if (!phone || DEMO || /^#(exposed|scan|exposure|health)$/.test(location.hash)) { start(); return; }
    window.addEventListener("ey-tab", (e) => { if (e.detail === "exposed" || e.detail === "all") start(); });
  });
})();
