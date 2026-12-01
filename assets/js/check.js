/* ExposedYet: "Check this". Paste a message, link or phone number, or add a screenshot.
   Screenshots are read on this device (tesseract.js, hosted on this site). Nothing is uploaded. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = (s, v) => SS.tr(s, v);
  const esc = SS.esc;
  const IT = SS.lang === "it";
  let imageFile = null, ocrWorker = null, busy = false;

  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  const STATUS = {
    "loading tesseract core": "Preparing the text reader (only the first time)…",
    "initializing tesseract": "Preparing the text reader (only the first time)…",
    "loading language traineddata": "Downloading the language pack (only the first time)…",
    "loading language traineddata (from cache)": "Preparing the text reader…",
    "initializing api": "Preparing the text reader…",
    "recognizing text": "Reading the text in your screenshot…",
  };
  function progress(label, pct) {
    const box = $("ck-progress");
    box.hidden = false;
    $("ck-progress-label").textContent = T(label);
    $("ck-progress-bar").style.width = Math.max(4, Math.min(100, Math.round(pct * 100))) + "%";
  }
  async function getWorker() {
    if (ocrWorker) return ocrWorker;
    await loadScript(SS.root + "assets/vendor/tesseract/tesseract.min.js");
    const base = new URL(SS.root + "assets/vendor/tesseract/", location.href).href;
    ocrWorker = await window.Tesseract.createWorker(IT ? ["ita", "eng"] : ["eng"], 1, {
      workerPath: base + "worker.min.js", corePath: base + "core", langPath: base + "lang", workerBlobURL: false, errorHandler: () => {},
      logger: (m) => { if (m && STATUS[m.status]) progress(STATUS[m.status], m.status === "recognizing text" ? 0.35 + (m.progress || 0) * 0.65 : 0.05 + (m.progress || 0) * 0.3); },
    }, { user_words_suffix: "" });
    return ocrWorker;
  }

  // Draw the screenshot on a canvas: grey, large enough, and inverted when it is in dark mode, which helps the reader
  async function prepare(file) {
    const bmp = await createImageBitmap(file);
    const long = Math.max(bmp.width, bmp.height);
    const scale = long < 1000 ? Math.min(2, 1400 / long) : Math.min(1, 2400 / long);
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(bmp.width * scale)); c.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    const colour = document.createElement("canvas");
    colour.width = c.width; colour.height = c.height;
    colour.getContext("2d").drawImage(c, 0, 0);
    const img = ctx.getImageData(0, 0, c.width, c.height), d = img.data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) { const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; d[i] = d[i + 1] = d[i + 2] = g; sum += g; }
    if (sum / (d.length / 4) < 110) for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = 255 - d[i]; }
    ctx.putImageData(img, 0, 0);
    return { canvas: c, colour: colour, bmp: bmp };
  }
  async function findQR(bmp) {
    try {
      await window.ScamMessage.loadJsQR();
      for (const max of [1400, 900, 600]) {
        const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
        const c = document.createElement("canvas");
        c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
        const ctx = c.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(bmp, 0, 0, c.width, c.height);
        const im = ctx.getImageData(0, 0, c.width, c.height);
        const code = window.jsQR(im.data, im.width, im.height, { inversionAttempts: "attemptBoth" });
        if (code && code.data) return code.data;
      }
    } catch (e) {}
    return null;
  }
  // Clean up typical screenshot noise (status bar time, battery), join wrapped lines, and glue links split across lines
  function tidy(text) {
    const noise = /^(\d{1,2}[:.]\d{2}\s*(am|pm)?(\s+(5g|4g|lte|3g|e|h\+?))?(\s+\d{1,3}\s?%)?|\d{1,3}\s?%|lte|5g|4g|3g|(5g|4g|lte)\s*\d{1,3}\s?%)$/i;
    return String(text || "").split(/\n\s*\n/).map((par) => {
      const lines = par.split(/\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter((l) => l && !noise.test(l));
      let out = "";
      for (const l of lines) {
        if (!out) { out = l; continue; }
        out += /(https?:\/\/|www\.)\S*[-\/.=?&_]$/i.test(out) ? l : " " + l;
      }
      return out;
    }).filter(Boolean).join("\n");
  }

  // ---------- phone numbers inside the text ----------
  function findPhones(text) {
    if (!window.PhoneCheck) return [];
    const home = window.PhoneCheck.homeCountry();
    const re = /(?:\+|\b00)?\d[\d \t().-]{6,}\d/g;
    const out = [];
    let m;
    while ((m = re.exec(text)) && out.length < 4) {
      const raw = m[0].trim();
      const digits = raw.replace(/\D/g, "");
      if (digits.length < 8 || digits.length > 15) continue;
      if (/^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}$/.test(raw)) continue;
      const prev = m.index > 0 ? text[m.index - 1] : " ";
      if (/[A-Za-z0-9\/=?&#._-]/.test(prev)) continue;
      const p = window.PhoneCheck.parse(raw, home);
      if (p.error) continue;
      const key = p.cc + p.nsn;
      if (out.some((x) => x.key === key)) continue;
      out.push({ raw: raw, key: key, p: p, c: window.PhoneCheck.classify(p, home) });
    }
    return out;
  }

  function verdictFor(v) {
    if (v >= 60) return ["Very likely a scam", "This has several strong scam signs. Do not tap links, call numbers or reply."];
    if (v >= 30) return ["Suspicious: be very careful", "Several warning signs. Contact the company or person directly using details you already trust."];
    if (v >= 10) return ["Some warning signs", "A few things to double check. Were you expecting this message?"];
    return ["No obvious scam signs", "That is not a guarantee. Think about who sent it and whether you expected it."];
  }

  function render(text, qr) {
    const M = window.ScamMessage;
    text = text.slice(0, 20000);
    const onlyPhone = /^[\s+()\d.-]{6,}$/.test(text) && text.replace(/\D/g, "").length >= 6;
    const res = M.analyseMessage(text);
    const phones = findPhones(text);
    let score = res.score;
    let findings = res.findings.slice();
    if (onlyPhone && phones.length) {
      const c = phones[0].c;
      score = c.level === "bad" ? 75 : c.level === "warn" ? 35 : 5;
      findings = c.warn.map((w) => ({ level: w.lvl === "info" ? "info" : w.lvl, pts: 0, title: T(w.title), text: T(w.text, w.vars) }));
      if (!findings.length) findings.push({ level: "good", pts: 0, title: T("No warning signs in the number itself"), text: T("That does not prove it is safe. Scammers often use normal numbers and can fake caller ID.") });
    } else if (phones.length) {
      const risky = phones.filter((x) => x.c.level === "bad");
      if (risky.length) { score = Math.min(100, score + 15); findings.push({ level: "bad", pts: 15, title: T("Contains a high risk phone number"), text: T("Calling it back could cost a lot or connect you to the scammer. See the numbers below.") }); }
      else findings.push({ level: "warn", pts: 0, title: T("Contains a phone number"), text: T("Never call a number from an unexpected message. Look up the official number yourself.") });
    }
    if (qr) { score = Math.max(score, 20); }
    findings = findings.filter((f) => !(f.level === "good" && findings.length > 1));
    const [vt, vs] = verdictFor(score);
    let html = '<div class="card"><div class="gauge-wrap"><div class="gauge"><svg viewBox="0 0 220 220"><circle class="track" cx="110" cy="110" r="94"/><circle class="val" id="ck-val" cx="110" cy="110" r="94" stroke-dasharray="590.6" stroke-dashoffset="590.6"/></svg><div class="center-txt"><div class="n" id="ck-num">0</div><div class="l">' + esc(T("Scam score")) + "</div></div></div>" +
      '<div><div class="verdict" id="ck-verdict" style="color:' + M.color(score) + '">' + esc(T(vt)) + '</div><p class="muted">' + esc(T(vs)) + "</p>" +
      (onlyPhone ? "" : '<div class="legend"><span><i class="hl hl-bad"></i>' + esc(T("Strong scam sign")) + '</span><span><i class="hl hl-warn"></i>' + esc(T("Warning sign")) + '</span><span><i class="hl hl-link"></i>' + esc(T("Link")) + "</span></div>") + "</div></div>" +
      (onlyPhone ? "" : '<div class="msg-preview" translate="no">' + M.highlight(text, res.marks) + "</div>") +
      '<div class="findings">' + M.findingsHTML(findings) + "</div>";
    if (res.linkResults.length) {
      html += '<h3 class="ck-h">' + SS.icon("link") + esc(T("Links inside")) + "</h3>" + res.linkResults.map((x) => {
        const sc = x.r ? x.r.score : null;
        return '<div class="msg-link"><span class="score-pill" style="--c:' + (sc == null ? "var(--dim)" : M.color(sc)) + '">' + (sc == null ? "?" : sc) + '</span><div class="ml-txt" translate="no"><div class="mono">' + esc(x.r ? x.r.a.host : x.link) + '</div><div class="muted" style="font-size:12px;word-break:break-all">' + esc(x.link.slice(0, 120)) + "</div></div>" +
          '<a class="btn btn-ghost btn-sm" data-ev="check-full-link" href="link-checker.html?url=' + encodeURIComponent(x.link) + '">' + SS.icon("radar") + esc(T("Full check")) + "</a></div>";
      }).join("");
    }
    if (phones.length) {
      html += '<h3 class="ck-h">' + SS.icon("phoneCall") + esc(T("Phone numbers inside")) + "</h3>" + phones.map((x) => {
        const lv = x.c.level, col = lv === "bad" ? "var(--red)" : lv === "warn" ? "var(--amber)" : "var(--dim)";
        const label = lv === "bad" ? "High risk" : lv === "warn" ? "Be careful" : "No warning signs";
        const region = x.c.region ? " · " + window.PhoneCheck.regionName(x.c.region) : "";
        return '<div class="msg-link"><span class="score-pill" style="--c:' + col + '">' + SS.icon(lv === "bad" ? "alert" : "phoneCall") + '</span><div class="ml-txt"><div class="mono" translate="no">+' + esc(x.p.cc + " " + x.p.nsn) + '</div><div class="muted" style="font-size:12px">' + esc(T(label)) + " · " + esc(T(x.c.type)) + esc(region) + "</div></div>" +
          '<a class="btn btn-ghost btn-sm" data-ev="check-full-phone" href="phone-check.html?n=' + encodeURIComponent("+" + x.p.cc + x.p.nsn) + '">' + SS.icon("radar") + esc(T("Full check")) + "</a></div>";
      }).join("");
    }
    if (qr) html += '<h3 class="ck-h">' + SS.icon("qr") + esc(T("QR code in the screenshot")) + "</h3>" + M.qrResultHTML(qr);
    html += "</div>";
    const box = $("ck-result");
    box.innerHTML = html;
    box.hidden = false;
    M.gaugeSet("ck-val", "ck-num", score);
    $("ck-next").hidden = false;
    $("ck-safe").hidden = true;
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function run() {
    if (busy) return;
    const typed = $("ck-text").value.trim();
    if (!typed && !imageFile) { $("ck-text").focus(); SS.toast(T("Paste a message, link or number, or add a screenshot")); return; }
    busy = true;
    $("ck-go").disabled = true;
    SS.event("tool-check-this", true);
    let qr = null;
    try {
      if (imageFile) {
        SS.event("check-screenshot", true);
        progress("Preparing your screenshot…", 0.03);
        const prep = await prepare(imageFile);
        qr = await findQR(prep.bmp);
        const w = await getWorker();
        progress("Reading the text in your screenshot…", 0.4);
        const out = await w.recognize(prep.canvas);
        const text = tidy(out && out.data ? out.data.text : "");
        $("ck-text").value = text || typed;
        $("ck-read-note").hidden = false;
        imageFile = null;
        showImage(null);
        if (!text && !qr) { $("ck-progress").hidden = true; SS.toast(T("We could not read any text in that image. Try a sharper screenshot, or paste the text instead.")); return; }
      }
      $("ck-progress").hidden = true;
      render($("ck-text").value.trim(), qr);
    } catch (e) {
      $("ck-progress").hidden = true;
      SS.toast(T("Something went wrong reading the screenshot. You can paste the text instead."));
    } finally {
      busy = false;
      $("ck-go").disabled = false;
    }
  }

  function showImage(file) {
    const prev = $("ck-thumb");
    if (prev.dataset.url) URL.revokeObjectURL(prev.dataset.url);
    if (!file) { prev.hidden = true; prev.innerHTML = ""; prev.dataset.url = ""; $("ck-drop").hidden = false; return; }
    const url = URL.createObjectURL(file);
    prev.dataset.url = url;
    prev.innerHTML = '<img src="' + url + '" alt=""><div><b>' + esc(T("Screenshot added")) + '</b><span class="muted">' + esc(T("Press Check this to read it. It stays on your device.")) + '</span></div><button type="button" class="icon-btn" id="ck-remove" aria-label="' + esc(T("Remove")) + '">' + SS.icon("x") + "</button>";
    prev.hidden = false;
    $("ck-drop").hidden = true;
    $("ck-remove").addEventListener("click", () => { imageFile = null; showImage(null); });
  }
  function setImage(file) {
    if (!file || !/^image\//.test(file.type || "")) { SS.toast(T("Please choose an image, like a screenshot.")); return; }
    imageFile = file;
    showImage(file);
  }

  // ---------- what happens next ----------
  function nextSteps() {
    const sel = new Set();
    const go = $("ck-plan");
    document.querySelectorAll("#ck-chips .chip-btn").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.k;
      if (sel.has(k)) sel.delete(k); else sel.add(k);
      b.setAttribute("aria-pressed", sel.has(k) ? "true" : "false");
      go.classList.toggle("disabled", !sel.size);
      go.setAttribute("aria-disabled", sel.size ? "false" : "true");
      go.href = "help.html#" + Array.from(sel).join(",");
      $("ck-safe").hidden = true;
    }));
    go.addEventListener("click", (e) => { if (!sel.size) { e.preventDefault(); SS.toast(T("Tick what happened first")); } });
    $("ck-nothing").addEventListener("click", () => {
      sel.clear();
      document.querySelectorAll("#ck-chips .chip-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
      go.classList.add("disabled");
      $("ck-safe").hidden = false;
      $("ck-safe").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  const EXAMPLE = IT
    ? "Autostrade: risulta un pedaggio non pagato di 3,95 € a tuo nome. Per evitare una penale di 150 €, paga entro 24 ore: https://autostrade-pedaggi-it.com/paga"
    : "Linkt: Our records show an unpaid toll of $3.95 on your account. To avoid a $150 late fee, please pay within 24 hours: https://linkt-au-tollpay.com/pay";

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("ck-form")) return;
    $("ck-form").addEventListener("submit", (e) => { e.preventDefault(); run(); });
    $("ck-file").addEventListener("change", (e) => { if (e.target.files[0]) setImage(e.target.files[0]); e.target.value = ""; });
    const drop = $("ck-drop");
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", (e) => { const f = e.dataTransfer.files[0]; if (f) setImage(f); });
    document.addEventListener("paste", (e) => {
      const items = (e.clipboardData && e.clipboardData.items) || [];
      for (const it of items) { if (it.kind === "file" && /^image\//.test(it.type)) { e.preventDefault(); setImage(it.getAsFile()); return; } }
    });
    $("ck-example").addEventListener("click", () => { imageFile = null; showImage(null); $("ck-text").value = EXAMPLE; run(); });
    $("ck-example-shot").addEventListener("click", async () => {
      try {
        const r = await fetch(SS.root + "assets/img/sample-scam-" + (IT ? "it" : "en") + ".png");
        const b = await r.blob();
        $("ck-text").value = "";
        setImage(new File([b], "example-screenshot.png", { type: "image/png" }));
        run();
      } catch (e) { SS.toast(T("Could not load the example")); }
    });
    document.addEventListener("click", (e) => {
      const c = e.target.closest("[data-check]");
      if (c) { location.href = "link-checker.html?url=" + encodeURIComponent(c.dataset.check); return; }
      const cp = e.target.closest("[data-copy]");
      if (cp) SS.copyText(cp.dataset.copy);
    });
    nextSteps();
    const pre = new URLSearchParams(location.search).get("text");
    if (pre) { $("ck-text").value = pre.slice(0, 5000); run(); }
  });
})();
