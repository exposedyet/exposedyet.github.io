/* Scam Checker tabs: message analyser, QR code checker, email header analyser, domain spoofing check.
   Everything runs in the browser. Only DNS lookups (Cloudflare) and the sender IP lookup leave the device. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => SS.esc(s);
  const C = 2 * Math.PI * 94;
  const ICON_FOR = { bad: "xCircle", warn: "alert", good: "checkCircle", info: "info" };
  const ORDER = { bad: 0, warn: 1, info: 2, good: 3 };

  function color(v) { return v >= 60 ? "var(--red)" : v >= 30 ? "var(--orange)" : v >= 10 ? "var(--amber)" : "var(--green)"; }
  function gaugeSet(valId, numId, v) {
    v = Math.max(0, Math.min(100, Math.round(v)));
    const g = $(valId);
    g.style.strokeDashoffset = C * (1 - Math.max(v, 2) / 100);
    g.style.stroke = color(v); g.style.color = color(v);
    $(numId).textContent = v; $(numId).style.color = color(v);
    return v;
  }
  function gaugeHTML(id, label) {
    return '<div class="gauge"><svg viewBox="0 0 220 220"><circle class="track" cx="110" cy="110" r="94"/><circle class="val" id="' + id + '-val" cx="110" cy="110" r="94" stroke-dasharray="590.6" stroke-dashoffset="590.6"/></svg>' +
      '<div class="center-txt"><div class="n" id="' + id + '-num">0</div><div class="l">' + label + "</div></div></div>";
  }
  function findingHTML(f, i) {
    return '<div class="finding ' + f.level + '" style="animation-delay:' + (i || 0) * 50 + 'ms"><div class="fi">' + SS.icon(ICON_FOR[f.level]) + "</div><div><h4>" + esc(f.title) + "</h4><p>" + (f.html ? f.text : esc(f.text)) + "</p></div>" +
      '<div class="pts">' + (f.pts > 0 ? "+" + f.pts : f.pts < 0 ? f.pts : "") + "</div></div>";
  }
  function findingsHTML(list) {
    return list.slice().sort((a, b) => ORDER[a.level] - ORDER[b.level] || b.pts - a.pts).map(findingHTML).join("");
  }
  function regOf(domain) {
    try { return window.LinkCheck.splitHost(domain.toLowerCase()).reg; } catch (e) { return domain.toLowerCase(); }
  }
  function linkScore(link) {
    const a = window.LinkCheck.analyse(link);
    if (a.error) return null;
    const pts = a.findings.reduce((s, f) => s + f.pts, 0);
    return { a, score: Math.max(0, Math.min(100, pts)) };
  }

  // ================= TABS =================
  const TABS = ["link", "message", "qr", "email", "clean"];
  function show(name, push) {
    if (!TABS.includes(name)) name = "link";
    TABS.forEach((t) => {
      const on = t === name;
      $("t-" + t).classList.toggle("on", on);
      $("t-" + t).setAttribute("aria-selected", on ? "true" : "false");
      $("p-" + t).hidden = !on;
    });
    if (push !== false) { try { history.replaceState(null, "", name === "link" ? location.pathname + location.search : "#" + name); } catch (e) {} }
    if (name !== "qr") stopCamera();
  }
  window.ScamTabs = { show };
  function checkLinkInTab(url) {
    show("link");
    $("lc-input").value = url;
    window.LinkCheck.run(url);
  }

  // ================= MESSAGE ANALYSER =================
  const RULES = [
    { level: "bad", pts: 35, title: "\"Hi Mum / Hi Dad\" impersonation", text: "A message claiming to be a family member on a new number is one of the most common scams. Call them on their old number before doing anything.",
      re: [/\b(hi|hey|hello)\s+(mum|mom|mam|mummy|dad|daddy)\b/gi, /\bnew (phone )?number\b/gi, /\b(lost|broke|dropped|smashed|broken)\s+(my\s+)?phone\b/gi, /\b(ciao|ehi)\s+(mamma|mami|papà|papa|babbo)\b/gi, /\bnuovo\s+numero\b/gi, /\b(perso|rotto|caduto|rubato)\s+(il\s+)?(mio\s+)?(telefono|cellulare)\b/gi, /\bmi è caduto il telefono\b/gi] },
    { level: "bad", pts: 30, title: "Asks for gift cards, crypto or money transfers", text: "Real companies and government agencies never ask to be paid in gift cards, cryptocurrency or wire transfers. This is a scammer's favourite because it cannot be reversed.",
      re: [/\bgift\s?cards?\b/gi, /\b(itunes|google play|steam|apple)\s+(gift\s+)?cards?\b/gi, /\b(bitcoin|btc|crypto(currency)?|usdt|tether|ethereum)\b/gi, /\b(western union|moneygram)\b/gi, /\b(carte?|buoni?)\s+regalo\b/gi, /\bcriptovalut[ae]\b/gi, /\bricarica\s+(postepay|paysafecard)\b/gi, /\bpaysafecard\b/gi] },
    { level: "bad", pts: 35, title: "Asks you to share a code or PIN", text: "Verification codes are the keys to your accounts. Nobody legitimate will ever ask you to share, read out or forward one.",
      re: [/\b(share|send|read out|tell|give|forward|provide)\b[^.\n]{0,30}\b(code|pin|passcode|otp)\b/gi, /\b(comunica|comunicami|dimmi|leggimi|mi legga|inoltra|invia|inviami|condividi|fornisci)\b[^.\n]{0,30}\b(codice|pin|otp|password)\b/gi], skipIf: /\b(never|do not|don't|dont)\s+share\b|\bnon\s+(condividere|comunicare|dare)\b|\bnon condividerlo\b/i },
    { level: "bad", pts: 30, title: "Tech support or remote access request", text: "Scammers pose as Microsoft, Apple, your bank or your internet provider and ask you to install AnyDesk or TeamViewer so they can take over your device.",
      re: [/\b(anydesk|teamviewer|ultraviewer|rustdesk|quick\s?assist|remote (access|control|desktop))\b/gi, /\b(virus|malware|infected|hacked|compromised)\b[^.\n]{0,30}\b(computer|device|phone|pc|laptop|account)\b/gi, /\b(microsoft|apple|windows|amazon|telstra|nbn|bt|norton|mcafee)\s+(support|technician|security team|helpdesk)\b/gi, /\b(accesso remoto|assistenza remota|controllo remoto)\b/gi, /\b(virus|malware|infetto|hackerato|compromesso)\b[^.\n]{0,30}\b(computer|dispositivo|telefono|pc|account|conto)\b/gi, /\b(assistenza|supporto|tecnico)\s+(microsoft|apple|windows|tim|vodafone)\b/gi] },
    { level: "bad", pts: 25, title: "Prize, reward or too good to be true", text: "Unexpected winnings, rewards and refunds are bait. If you did not enter, you did not win.",
      re: [/\b(congratulations|congrats)\b/gi, /\byou('ve| have)?\s+(won|been selected|been chosen)\b/gi, /\b(winner|prize|lottery|jackpot|free gift|claim your (reward|prize|gift|refund)|inheritance)\b/gi, /\b(congratulazioni|complimenti)\b/gi, /\b(hai vinto|sei stato selezionato|sei stata selezionata|vincitore|vincitrice)\b/gi, /\b(premio|lotteria|omaggio|regalo gratuito|riscatta il tuo|eredità)\b/gi] },
    { level: "bad", pts: 25, title: "Investment pitch", text: "Investment scams cause the biggest losses of any scam type in Australia (about $838 million reported in 2025). Guaranteed returns do not exist.",
      re: [/\b(guaranteed|risk[- ]free)\s+(returns?|profits?|income)\b/gi, /\b(double|triple)\s+your\s+(money|investment|crypto)\b/gi, /\b(investment|trading|forex|crypto)\s+(opportunity|platform|signals?|group|mentor|coach)\b/gi, /\bpassive income\b/gi, /\b(rendimenti?|guadagni|profitti)\s+garantit[ie]\b/gi, /\b(raddoppia|triplica)\s+(i tuoi\s+)?(soldi|risparmi|investimenti?)\b/gi, /\b(opportunità|piattaforma)\s+di\s+(investimento|trading)\b/gi, /\breddito passivo\b/gi] },
    { level: "bad", pts: 20, title: "Asks you to keep it secret", text: "Scammers tell you not to talk to family or your bank because those people would spot the scam.",
      re: [/\b(don't|do not|dont)\s+tell\s+(anyone|anybody|your|my|mum|mom|dad|the bank|family)\b/gi, /\bkeep (this|it) (between us|secret|confidential|private)\b/gi, /\bnon\s+(dirlo|dire niente|dirglielo|parlarne)\b[^.\n]{0,20}/gi, /\b(resti|rimanga)\s+tra\s+(noi|di noi)\b/gi] },
    { level: "warn", pts: 20, title: "Asks you to verify or update your details", text: "\"Verify your account\" and \"update your payment details\" are the most common phishing lines. Open the official app instead.",
      re: [/\b(verify|confirm|update|validate|re-?activate|unlock|restore|secure)\s+(your\s+)?(account|identity|details|information|info|payment( details| method)?|billing|card|login)\b/gi, /\b(log\s?in|sign\s?in)\s+(details|credentials)\b/gi, /\bpassword\b/gi, /\b(verifica|conferma|aggiorna|convalida|riattiva|sblocca|ripristina)\s+(i tuoi\s+|il tuo\s+|la tua\s+)?(dati|account|conto|identità|carta|accesso|credenziali|informazioni)\b/gi, /\bcredenziali\b/gi] },
    { level: "warn", pts: 20, title: "Asks for a payment or fee", text: "Small \"unpaid\" fees for tolls, parcels or fines are a classic trick to steal your full card details.",
      re: [/\b(unpaid|outstanding|overdue|pending)\s+(toll|fee|fine|balance|payment|invoice|bill|charge|amount)s?\b/gi, /\b(small|delivery|shipping|redelivery|customs|admin|processing|release)\s+(fee|charge|payment)\b/gi, /\b(bank|card)\s+details\b/gi, /\bpay\b[^.\n]{0,25}\b(now|today|immediately|within)\b/gi, /\b(send|transfer|lend|pay)\b[^.\n]{0,20}[$£€]\s?\d+/gi, /\b(pedaggio|multa|fattura|bolletta|importo|spese|tassa)\s+(non pagat[aoe]|insolut[aoe]|scadut[aoe]|in sospeso)\b/gi, /\bspese\s+di\s+(spedizione|consegna|sdoganamento|giacenza)\b/gi, /\b(dati della carta|coordinate bancarie)\b/gi, /\b(paga|pagare|saldare)\b[^.\n]{0,25}\b(subito|oggi|entro|ora)\b/gi, /\b(invia|inviami|invii|mandami|mandi|manda|mandare|inviare|presta|prestami|fai un bonifico)\b[^.\n]{0,20}\d+\s?(€|euro)/gi] },
    { level: "warn", pts: 20, title: "Job offer out of the blue", text: "Unsolicited job offers paying a lot for simple online \"tasks\" usually end with you paying money to \"unlock\" earnings.",
      re: [/\b(work from home|part[- ]time (job|role|position|work)|earn\s+\$?\d+|daily (pay|income|salary)|task[- ]based|remote job offer|recruiter|hiring manager|flexible hours)\b/gi, /\b(lavoro da casa|lavoro part[- ]time|offerta di lavoro|guadagn[ai]\s+(da|fino a)?\s*\d+|al giorno da casa|selezionatore|selezionatrice|recruiter)\b/gi] },
    { level: "warn", pts: 15, title: "Urgency or threats", text: "Pressure to act within hours, or threats that your account will be closed, are designed to stop you thinking clearly.",
      re: [/\b(urgent(ly)?|immediately|right away|asap|act now|final (notice|warning|reminder)|last (chance|warning|notice)|today only|before midnight)\b/gi, /\bwithin\s+(24|48|12|2|1)\s*(hours|hrs|h)\b/gi, /\b(suspended|locked|deactivated|terminated|restricted|frozen|on hold)\b/gi, /\bwill be\s+(closed|suspended|cancelled|canceled|deleted|charged|blocked)\b/gi, /\b(urgente|urgentemente|immediatamente|subito|ultimo avviso|ultima possibilità|scade oggi|entro mezzanotte)\b/gi, /\bentro\s+(24|48|12|2|1)\s*(ore|h)\b/gi, /\b(sospes[oa]|bloccat[oa]|disattivat[oa]|limitat[oa]|congelat[oa])\b/gi, /\bsarà\s+(chius[oa]|sospes[oa]|bloccat[oa]|cancellat[oa]|addebitat[oa])\b/gi] },
    { level: "warn", pts: 15, title: "Delivery problem story", text: "Fake \"we could not deliver your parcel\" messages are among the most common scam texts. Track parcels only in the official courier app.",
      re: [/\b(parcel|package|delivery|shipment|courier)\b[^.\n]{0,60}\b(failed|unable|could not|couldn't|held|on hold|pending|missed|waiting|suspended|address)\b/gi, /\bredeliver(y)?\b/gi, /\b(update|confirm)\s+(your\s+)?(delivery\s+|shipping\s+)?address\b/gi, /\b(pacco|spedizione|consegna|corriere)\b[^.\n]{0,60}\b(non riuscit[ao]|impossibile|in giacenza|in attesa|sospes[ao]|bloccat[ao]|indirizzo)\b/gi, /\b(aggiorna|conferma)\s+(il tuo\s+)?indirizzo\b/gi] },
    { level: "warn", pts: 10, title: "Mentions a government agency, tax or toll", text: "Scammers love pretending to be the tax office, myGov, Medicare, toll roads or the police. These organisations do not send links asking you to pay or log in.",
      re: [/\b(tax refund|tax return|ato|hmrc|irs|mygov|my gov|medicare|centrelink|services australia|dvla|linkt|e-?toll|e-?zpass|toll road|road toll|speeding fine|penalty notice|infringement|police)\b/gi, /\b(agenzia delle entrate|rimborso fiscale|inps|inail|spid|autostrade|telepass|equitalia|agenzia riscossione|polizia|carabinieri|guardia di finanza|multa|pedaggio)\b/gi] },
    { level: "warn", pts: 10, title: "Generic greeting", text: "Companies you deal with usually know your name.",
      re: [/\bdear\s+(customer|user|client|member|valued customer|sir|madam|sir\/madam|account holder)\b/gi, /\b(gentile|caro|cara)\s+(cliente|utente|titolare|correntista|signore|signora)\b/gi] },
    { level: "warn", pts: 10, title: "Asks you to reply \"YES\"", text: "Replying confirms your number is active and, on iPhones, makes links from unknown senders clickable. Do not reply.",
      re: [/\breply\s+(with\s+)?["']?(yes|y|1|ok)\b/gi, /\brispondi\s+(con\s+)?["\']?(si|sì|ok|1)\b/gi] },
    { level: "warn", pts: 10, title: "Asks you to call a number", text: "Never call a number given in an unexpected message. Look up the official number yourself.",
      re: [/\b(call|ring|phone|contact)(\s+us)?(\s+now|\s+immediately|\s+on|\s+at)?\s*[:]?\s*\(?\+?\d[\d\s()-]{7,}\d/gi, /\b(chiama|chiamaci|contatta|contattaci|telefona)(\s+subito|\s+il|\s+al|\s+allo)?\s*(numero)?\s*[:]?\s*\(?\+?\d[\d\s()-]{7,}\d/gi] },
  ];
  const LINK_RE = /\b(https?:\/\/[^\s<>"')\]]+|(?:www\.)?(?:[a-z0-9-]+\.)+(?:com|net|org|info|xyz|top|online|site|io|co|me|app|link|click|live|shop|store|icu|cc|ly|gl|gd|to|au|uk|us|ca|nz|de|fr|ru|cn|in|biz|vip|cfd|sbs|bond|buzz|lol|rest|support|help|pay|zip|mov|it|eu|ch|es|nl|be)(?:\.[a-z]{2})?(?:\/[^\s<>"')\]]*)?)/gi;

  function analyseMessage(text) {
    const marks = [];
    const findings = [];
    let score = 0;
    for (const r of RULES) {
      if (r.skipIf && r.skipIf.test(text)) continue;
      const found = [];
      for (const re of r.re) {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(text))) {
          if (!m[0]) { re.lastIndex++; continue; }
          marks.push({ s: m.index, e: m.index + m[0].length, cls: r.level === "bad" ? "hl-bad" : "hl-warn" });
          if (found.length < 4 && !found.some((f) => f.toLowerCase() === m[0].toLowerCase())) found.push(m[0]);
        }
      }
      if (found.length) {
        score += r.pts;
        findings.push({ level: r.level, pts: r.pts, title: r.title, html: true, text: esc(r.text) + '<span class="found">Found: ' + found.map((f) => '<q translate="no">' + esc(f.trim()) + "</q>").join(" ") + "</span>" });
      }
    }
    // links
    const links = [];
    LINK_RE.lastIndex = 0;
    let m;
    while ((m = LINK_RE.exec(text))) {
      const before = text[m.index - 1];
      if (before === "@") continue; // part of an email address
      const link = m[0].replace(/[.,;:!?]+$/, "");
      marks.push({ s: m.index, e: m.index + link.length, cls: "hl-link" });
      if (!links.includes(link)) links.push(link);
    }
    const linkResults = links.slice(0, 6).map((l) => ({ link: l, r: linkScore(l) }));
    if (links.length) {
      const worst = Math.max(0, ...linkResults.map((x) => (x.r ? x.r.score : 0)));
      const pts = 10 + Math.round(worst * 0.5);
      score += pts;
      findings.push({ level: worst >= 30 ? "bad" : "warn", pts, title: links.length === 1 ? "Contains a link" : "Contains " + links.length + " links", text: worst >= 30 ? "At least one link shows scam warning signs. Do not tap it. See the link results below." : "Links in unexpected messages are the main way scammers steal details. Check each one below before tapping." });
    }
    if (!findings.length) findings.push({ level: "good", pts: 0, title: "No common scam phrases found", text: "We did not find typical scam wording. Scammers change their scripts constantly, so if the message was unexpected, contact the sender through an official channel." });
    return { score: Math.min(100, score), findings, marks, linkResults };
  }
  function highlight(text, marks) {
    marks.sort((a, b) => a.s - b.s || (b.e - b.s) - (a.e - a.s));
    let out = "", pos = 0;
    for (const mk of marks) {
      if (mk.s < pos) continue;
      out += esc(text.slice(pos, mk.s)) + '<mark class="' + mk.cls + '">' + esc(text.slice(mk.s, mk.e)) + "</mark>";
      pos = mk.e;
    }
    return out + esc(text.slice(pos));
  }
  function runMessage() {
    const text = $("msg-input").value.trim();
    if (!text) { $("msg-input").focus(); return; }
    SS.event("tool-message-check", true);
    const res = analyseMessage(text.slice(0, 20000));
    $("msg-result").hidden = false;
    const v = gaugeSet("m-val", "m-num", res.score);
    const verdict = $("m-verdict"), sub = $("m-sub");
    if (v >= 60) { verdict.textContent = "Very likely a scam"; sub.textContent = "This message has several strong scam signs. Do not tap links, call numbers or reply. Delete it, and report it if you can."; }
    else if (v >= 30) { verdict.textContent = "Suspicious: be very careful"; sub.textContent = "Several warning signs. Contact the company or person directly using details you already trust."; }
    else if (v >= 10) { verdict.textContent = "Some warning signs"; sub.textContent = "A few things to double check. Were you expecting this message?"; }
    else { verdict.textContent = "No obvious scam signs"; sub.textContent = "That is not a guarantee. Think about who sent it and whether you expected it."; }
    verdict.style.color = color(v);
    $("m-preview").innerHTML = highlight(text.slice(0, 20000), res.marks);
    $("m-findings").innerHTML = findingsHTML(res.findings);
    const lb = $("m-links");
    if (res.linkResults.length) {
      lb.innerHTML = '<h3 style="margin:22px 0 10px;font-size:17px;display:flex;align-items:center;gap:8px">' + SS.icon("link") + "Links in this message</h3>" +
        res.linkResults.map((x) => {
          const sc = x.r ? x.r.score : null;
          const host = x.r ? x.r.a.host : x.link;
          return '<div class="msg-link"><span class="score-pill" style="--c:' + (sc == null ? "var(--dim)" : color(sc)) + '">' + (sc == null ? "?" : sc) + '</span><div class="ml-txt" translate="no"><div class="mono">' + esc(host) + '</div><div class="muted" style="font-size:12px;word-break:break-all">' + esc(x.link.slice(0, 120)) + "</div></div>" +
            '<button type="button" class="btn btn-ghost btn-sm" data-check="' + esc(x.link) + '">' + SS.icon("radar") + "Full check</button></div>";
        }).join("") + '<p class="muted" style="font-size:12px;margin-top:8px">The number is a quick risk score from the link text alone. "Full check" also looks up domain age and threat databases.</p>';
    } else lb.innerHTML = "";
    $("msg-result").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const MSG_EXAMPLE = "Linkt: Our records show you have an unpaid toll of $3.95. To avoid a $150 penalty, please pay within 24 hours: https://linkt-au-tollpay.com/pay\nReply YES if the link is not clickable.";

  // ================= QR CODE =================
  let stream = null, scanning = false;
  function loadJsQR() {
    if (window.jsQR) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = SS.root + "assets/vendor/jsQR.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function stopCamera() {
    scanning = false;
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    const st = $("qr-stage"); if (st) st.hidden = true;
  }
  function qrStatus(html) { $("qr-status").innerHTML = html; }
  async function startCamera() {
    $("qr-result").innerHTML = "";
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { qrStatus("Your browser cannot use the camera here. Use <b>Upload a photo or screenshot</b> instead."); return; }
    try {
      await loadJsQR();
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    } catch (e) {
      qrStatus(e && e.name === "NotAllowedError" ? "Camera permission was blocked. Allow camera access in your browser settings, or upload a photo instead." : "Could not start the camera. Try uploading a photo or screenshot instead.");
      return;
    }
    const video = $("qr-video");
    video.srcObject = stream;
    $("qr-stage").hidden = false;
    await video.play().catch(() => {});
    qrStatus("Point your camera at the QR code…");
    scanning = true;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const tick = () => {
      if (!scanning) return;
      if (video.readyState >= 2 && video.videoWidth) {
        const scale = Math.min(1, 640 / video.videoWidth);
        canvas.width = Math.round(video.videoWidth * scale); canvas.height = Math.round(video.videoHeight * scale);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = window.jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
        if (code && code.data) { stopCamera(); handleQR(code.data); return; }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  async function scanFile(file) {
    stopCamera();
    $("qr-result").innerHTML = "";
    if (!file) return;
    qrStatus("Reading the image…");
    try {
      await loadJsQR();
      const bmp = await createImageBitmap(file);
      const tries = [1400, 900, 600];
      for (const max of tries) {
        const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
        const c = document.createElement("canvas");
        c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
        const ctx = c.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(bmp, 0, 0, c.width, c.height);
        const img = ctx.getImageData(0, 0, c.width, c.height);
        const code = window.jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" });
        if (code && code.data) { handleQR(code.data); return; }
      }
      qrStatus("No QR code found in that image. Try a sharper, closer photo with the whole code visible.");
    } catch (e) { qrStatus("Could not read that image. Try a different photo or screenshot."); }
  }
  function handleQR(data) {
    SS.event("tool-qr-scan", true);
    qrStatus(SS.icon("checkCircle").replace("<svg", '<svg style="width:15px;height:15px;display:inline;vertical-align:-2px;margin-right:6px;color:var(--green)"') + "QR code found. Nothing has been opened.");
    $("qr-result").innerHTML = qrResultHTML(data);
  }
  function qrResultHTML(data) {
    const d = data.trim();
    let html = "";
    if (/^WIFI:/i.test(d)) {
      const get = (k) => { const m = d.match(new RegExp("[;:]" + k + ":((?:\\\\.|[^;])*)", "i")); return m ? m[1].replace(/\\(.)/g, "$1") : ""; };
      html = '<div class="alert warn">' + SS.icon("wifi") + "<div><h4>This QR code joins a Wi Fi network</h4><p>Network: <b>" + esc(get("S") || "(hidden)") + "</b> · Security: <b>" + esc(get("T") || "none") + "</b></p><p style='margin-top:6px'>Only join networks you trust. Fake public Wi Fi can watch what you do online.</p></div></div>";
    } else if (/^(bitcoin|ethereum|litecoin|usdt|tron|solana):/i.test(d) || /^upi:\/\//i.test(d)) {
      html = '<div class="alert bad">' + SS.icon("alert") + "<div><h4>This QR code starts a payment</h4><p class='mono' style='word-break:break-all'>" + esc(d.slice(0, 300)) + "</p><p style='margin-top:6px'>Crypto payments cannot be reversed. Never pay a QR code from an unexpected message, sticker or poster.</p></div></div>";
    } else if (/^(tel|sms|smsto|mailto):/i.test(d)) {
      html = '<div class="alert info">' + SS.icon("info") + "<div><h4>This QR code starts a " + esc(d.split(":")[0].toLowerCase().replace("smsto", "text message").replace("sms", "text message").replace("tel", "phone call").replace("mailto", "email")) + "</h4><p class='mono' style='word-break:break-all'>" + esc(d.slice(0, 300)) + "</p><p style='margin-top:6px'>Check the number or address is genuine before contacting it. Premium rate numbers can cost money.</p></div></div>";
    } else {
      const r = linkScore(d);
      if (r && !/\s/.test(d)) {
        html = '<div class="qr-link"><div class="ip-label">This QR code opens</div><div class="url-break" style="margin-top:6px" translate="no">' + esc(d.slice(0, 400)) + "</div>" +
          '<div class="qr-link-row"><span class="score-pill big" style="--c:' + color(r.score) + '">' + r.score + '</span><div><b style="color:' + color(r.score) + '">' + (r.score >= 60 ? "High risk" : r.score >= 30 ? "Suspicious" : r.score >= 10 ? "Some caution" : "No obvious red flags") + "</b><div class='muted' style='font-size:13px'>Quick score from the link text. Run the full check for domain age and threat databases.</div></div></div>" +
          '<div class="tool-actions"><button type="button" class="btn btn-primary" data-check="' + esc(d) + '">' + SS.icon("radar") + 'Run full scam check</button><button type="button" class="btn btn-ghost" data-copy="' + esc(d) + '">' + SS.icon("copy") + "Copy link</button></div></div>";
      } else {
        html = '<div class="alert info">' + SS.icon("info") + "<div><h4>This QR code contains text</h4><p style='word-break:break-word'>" + esc(d.slice(0, 1000)) + "</p></div></div>";
      }
    }
    return html;
  }
  // shared with the Check this page
  window.ScamMessage = { analyseMessage: (t) => analyseMessage(t), highlight: (t, m) => highlight(t, m), findingsHTML: (l) => findingsHTML(l), color: (v) => color(v), gaugeSet: (a, b, v) => gaugeSet(a, b, v), qrResultHTML: (d) => qrResultHTML(d), loadJsQR: () => loadJsQR() };

  // ================= EMAIL HEADERS =================
  const FREE_MAIL = /^(gmail\.com|googlemail\.com|outlook\.[a-z.]+|hotmail\.[a-z.]+|live\.[a-z.]+|msn\.com|yahoo\.[a-z.]+|ymail\.com|icloud\.com|me\.com|mac\.com|aol\.com|proton\.me|protonmail\.com|pm\.me|gmx\.[a-z.]+|mail\.com|yandex\.[a-z.]+|zoho\.com|bigpond\.com|optusnet\.com\.au)$/i;
  const COMPANY_WORDS = /\b(support|security|billing|account|accounts|team|service|services|bank|helpdesk|help desk|admin|administrator|customer|payments?|verification|notification|alert|it department|office|official)\b/i;
  function parseHeaders(raw) {
    let text = raw.replace(/\r\n?/g, "\n").replace(/^\s+/, "");
    const blank = text.search(/\n\s*\n/);
    if (blank > 0) text = text.slice(0, blank);
    const out = [];
    for (const line of text.split("\n")) {
      if (/^[ \t]/.test(line) && out.length) out[out.length - 1].value += " " + line.trim();
      else {
        const i = line.indexOf(":");
        if (i > 0 && /^[A-Za-z0-9-]+$/.test(line.slice(0, i))) out.push({ name: line.slice(0, i).toLowerCase(), value: line.slice(i + 1).trim() });
      }
    }
    return out;
  }
  function parseAddr(v) {
    if (!v) return null;
    const m = v.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>/);
    const addr = (m ? m[2] : (v.match(/[^\s<>"]+@[^\s<>"]+/) || [""])[0]).trim().toLowerCase();
    const name = m ? m[1].trim() : "";
    return { name, addr, domain: addr.includes("@") ? addr.split("@").pop().replace(/[>\s]/g, "") : "" };
  }
  function isPrivateIP(ip) {
    return /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|0\.)/.test(ip) || /^(::1|fe80:|fc|fd)/i.test(ip);
  }
  function authResult(text, key) {
    const m = text.match(new RegExp("\\b" + key + "\\s*=\\s*([a-z]+)", "i"));
    return m ? m[1].toLowerCase() : null;
  }
  async function analyseHeaders(raw) {
    const h = parseHeaders(raw);
    const get = (n) => { const x = h.find((y) => y.name === n); return x ? x.value : ""; };
    const all = (n) => h.filter((y) => y.name === n).map((y) => y.value);
    if (!h.length || (!get("from") && !all("received").length)) return { error: "We could not find email headers in that text. Make sure you copied the full original message (it starts with lines like Received: and Authentication-Results:)." };
    const findings = [];
    const add = (level, title, text, pts) => findings.push({ level, title, text, pts: pts || 0 });
    const from = parseAddr(get("from")), reply = parseAddr(get("reply-to")), ret = parseAddr(get("return-path"));
    const fromReg = from && from.domain ? regOf(from.domain) : "";
    const auth = all("authentication-results").join(" ; ") + " ; " + all("arc-authentication-results").slice(0, 1).join(" ");
    const spf = authResult(auth, "spf") || (get("received-spf").match(/^\s*([a-z]+)/i) || [])[1];
    const dkim = authResult(auth, "dkim");
    const dmarc = authResult(auth, "dmarc");
    const dkimD = (get("dkim-signature").match(/\bd=([^;\s]+)/i) || [])[1] || (auth.match(/header\.d=([^;\s]+)/i) || [])[1] || "";

    // SPF
    const spfL = spf ? spf.toLowerCase() : null;
    if (spfL === "pass") add("good", "SPF passed", "The sending server is allowed to send email for the domain it used.", 0);
    else if (spfL === "fail" || spfL === "hardfail") add("bad", "SPF failed", "The server that sent this email is not allowed to send for that domain. This is a strong sign of spoofing.", 30);
    else if (spfL === "softfail") add("warn", "SPF soft fail", "The sending server is probably not authorised to send for that domain.", 15);
    else if (spfL) add("warn", "SPF result: " + spfL, "The sender's domain did not confirm this server as an allowed sender.", 8);
    else add("info", "No SPF result found", "Your email provider did not record an SPF check in these headers.", 0);
    // DKIM
    if (dkim === "pass") {
      const aligned = dkimD && fromReg && regOf(dkimD) === fromReg;
      add("good", "DKIM signature valid" + (dkimD ? " (" + dkimD + ")" : ""), aligned ? "The email was digitally signed by the same domain shown in From, and was not changed in transit." : "The email was signed by " + (dkimD || "another domain") + ". That is common for mailing services, but the signature does not prove it came from " + (from ? from.domain : "the sender") + ".", aligned ? -5 : 0);
    } else if (dkim === "fail") add("bad", "DKIM signature failed", "The digital signature did not match. The email may have been forged or altered.", 25);
    else if (dkim) add("warn", "No valid DKIM signature (" + dkim + ")", "The email was not digitally signed. Most legitimate companies sign their emails.", 10);
    // DMARC
    if (dmarc === "pass") add("good", "DMARC passed", "The email passed the domain owner's anti spoofing policy for " + (from ? from.domain : "the From domain") + ".", -10);
    else if (dmarc === "fail") add("bad", "DMARC failed", "This email failed the anti spoofing check for " + (from ? from.domain : "the From domain") + ". It is very likely NOT really from them.", 35);
    else if (dmarc) add("info", "DMARC result: " + dmarc, "No firm anti spoofing result for this domain.", 0);

    // From / display name tricks
    if (from && from.addr) {
      const nameAddr = (from.name.match(/[^\s<>"]+@[^\s<>"]+/) || [])[0];
      if (nameAddr && nameAddr.toLowerCase() !== from.addr) add("bad", "Fake address in the display name", "The name shows \"" + nameAddr + "\" but the email really came from " + from.addr + ".", 30);
      const B = window.LinkCheck.BRANDS;
      const nameLow = from.name.toLowerCase().replace(/[^a-z0-9]/g, "");
      const brandKey = Object.keys(B).find((k) => !B[k].short && k.length >= 5 && nameLow.includes(k));
      const officialFrom = brandKey && (B[brandKey].d.includes(fromReg) || (B[brandKey].any && fromReg.split(".")[0] === brandKey));
      if (brandKey && !officialFrom && !window.LinkCheck.GOV_RE.test(from.domain)) add("bad", "Claims to be " + B[brandKey].name + ", but is not", "The sender name says " + B[brandKey].name + " but the address is " + from.addr + ". " + B[brandKey].name + " emails come from " + B[brandKey].d[0] + ".", 35);
      else if (FREE_MAIL.test(from.domain) && COMPANY_WORDS.test(from.name)) add("warn", "Company name sent from a free email account", "\"" + from.name + "\" is using a free " + from.domain + " address. Real companies email from their own domain.", 20);
      // sender domain lookalikes
      const la = window.LinkCheck.analyse(from.domain);
      if (!la.error) la.findings.filter((f) => (f.level === "bad" || f.level === "warn") && f.pts >= 15).slice(0, 3).forEach((f) => add(f.level, "Sender domain: " + f.title, f.text, f.pts));
    }
    if (reply && reply.domain && from && from.domain && regOf(reply.domain) !== fromReg) add("warn", "Replies go to a different address", "If you reply, it goes to " + reply.addr + " instead of " + from.addr + ". Scammers use this to receive your answers.", 20);
    if (ret && ret.domain && from && from.domain && regOf(ret.domain) !== fromReg) add("info", "Different bounce address (Return-Path)", "Bounces go to " + ret.domain + ". This is normal for newsletters and mailing services, but unusual for personal emails.", 3);
    const mid = (get("message-id").match(/@([^>\s]+)/) || [])[1];
    if (mid && fromReg && regOf(mid) !== fromReg && !/google|outlook|microsoft|amazonses|sendgrid|mailchimp|mcsv|mailgun|sparkpost|mandrill|zendesk|salesforce|hubspot/i.test(mid)) add("info", "Message ID from another domain", "The message ID was created by " + mid + ".", 2);

    // Received hops (oldest first)
    const rec = all("received").reverse();
    const hops = rec.map((r) => {
      const ipm = r.match(/\[(?:IPv6:)?([0-9a-f:.]+)\]/i) || r.match(/\((?:[^()]*?\s)?((?:\d{1,3}\.){3}\d{1,3})\)/);
      const fromH = (r.match(/\bfrom\s+([^\s;()]+)/i) || [])[1] || "";
      const byH = (r.match(/\bby\s+([^\s;()]+)/i) || [])[1] || "";
      const dateS = r.includes(";") ? r.slice(r.lastIndexOf(";") + 1).trim() : "";
      const t = Date.parse(dateS);
      return { from: fromH, by: byH, ip: ipm ? ipm[1] : "", time: isNaN(t) ? null : t };
    });
    const origin = hops.find((x) => x.ip && !isPrivateIP(x.ip));
    let originInfo = null;
    if (origin) {
      try {
        const r = await SS.fetchTimeout("https://ipwho.is/" + encodeURIComponent(origin.ip), {}, 5000);
        const d = await r.json();
        if (d && d.success !== false) originInfo = { country: d.country, cc: d.country_code, org: d.connection && (d.connection.org || d.connection.isp) };
      } catch (e) {}
    }
    const score = Math.max(0, Math.min(100, findings.reduce((s, f) => s + f.pts, 0)));
    return { findings, score, from, reply, ret, subject: get("subject"), date: get("date"), spf: spfL, dkim, dmarc, hops, origin, originInfo };
  }
  function chip(label, val) {
    const v = (val || "none").toLowerCase();
    const cls = v === "pass" ? "good" : /fail/.test(v) ? "bad" : "warn";
    return '<span class="auth-chip ' + cls + '">' + label + ": " + esc(v.toUpperCase()) + "</span>";
  }
  function fmtTime(t) { return t ? new Date(t).toLocaleString(SS.locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" }) : ""; }
  async function runHeaders() {
    const raw = $("eh-input").value;
    if (!raw.trim()) { $("eh-input").focus(); return; }
    SS.event("tool-email-headers", true);
    const out = $("eh-result");
    out.hidden = false;
    out.innerHTML = '<div class="card"><p class="muted">' + SS.icon("refresh", "spin").replace("<svg", '<svg style="width:15px;height:15px;display:inline;vertical-align:-2px;margin-right:6px"') + "Analysing…</p></div>";
    const r = await analyseHeaders(raw.slice(0, 200000));
    if (r.error) { out.innerHTML = '<div class="alert warn">' + SS.icon("alert") + "<div><h4>No headers found</h4><p>" + esc(r.error) + "</p></div></div>"; return; }
    const v = r.score;
    const verdict = v >= 60 ? "Very likely fake" : v >= 30 ? "Suspicious" : v >= 10 ? "Some warning signs" : "Looks genuine";
    const sub = v >= 60 ? "This email shows strong signs of spoofing or phishing. Do not click, reply or open attachments." : v >= 30 ? "Several warning signs. Verify with the sender through an official channel." : v >= 10 ? "Mostly fine, with a few things to double check." : "The technical checks look normal. Scammers can still use genuine accounts, so judge the content too.";
    const kv = (k, val) => val ? '<div class="kv"><div class="k">' + k + '</div><div class="v wrap">' + esc(val) + "</div></div>" : "";
    let timeline = "";
    if (r.hops.length) {
      const first = r.hops.find((x) => x.time), last = [...r.hops].reverse().find((x) => x.time);
      timeline = '<h3 style="margin:24px 0 10px;font-size:17px;display:flex;align-items:center;gap:8px">' + SS.icon("server") + "The route this email took (" + r.hops.length + " step" + (r.hops.length === 1 ? "" : "s") + ")</h3><ol class=\"hops\">" +
        r.hops.map((x, i) => '<li class="' + (x === r.origin ? "origin" : "") + '"><div class="hop-n">' + (i + 1) + '</div><div><div class="mono" style="font-size:13px;word-break:break-all">' + esc(x.from || "(unknown)") + (x.ip ? ' <span class="muted">[' + esc(x.ip) + "]</span>" : "") + " → " + esc(x.by || "?") + "</div>" +
          '<div class="muted" style="font-size:12px">' + esc(fmtTime(x.time)) + (x === r.origin ? ' · <b style="color:var(--cyan)">first public server (likely sender)</b>' : "") + "</div></div></li>").join("") + "</ol>" +
        (first && last && last.time >= first.time ? '<p class="muted" style="font-size:13px">Total delivery time: ' + Math.round((last.time - first.time) / 1000) + " seconds.</p>" : "");
    }
    const originLine = r.origin ? '<div class="kv"><div class="k">Sent from IP</div><div class="v wrap">' + esc(r.origin.ip) + (r.originInfo ? " · " + esc([r.originInfo.country, r.originInfo.org].filter(Boolean).join(", ")) : "") + "</div></div>" : "";
    out.innerHTML = '<div class="card"><div class="gauge-wrap">' + gaugeHTML("e", "Risk score") + '<div><div class="verdict" id="e-verdict">' + verdict + '</div><p class="muted">' + sub + '</p><div class="auth-chips">' + chip("SPF", r.spf) + chip("DKIM", r.dkim) + chip("DMARC", r.dmarc) + "</div></div></div>" +
      '<div class="kv-grid" style="margin-top:18px">' + kv("From", get(r.from)) + kv("Reply-To", r.reply && r.reply.addr) + kv("Return-Path", r.ret && r.ret.addr) + kv("Subject", r.subject) + kv("Date", r.date) + originLine + "</div>" +
      '<div class="findings">' + findingsHTML(r.findings) + "</div>" + timeline + "</div>";
    function get(a) { return a ? (a.name ? a.name + " <" + a.addr + ">" : a.addr) : ""; }
    gaugeSet("e-val", "e-num", v);
    $("e-verdict").style.color = color(v);
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const EH_EXAMPLE = [
    "Delivered-To: you@example.com",
    "Received: by 2002:a05:6400:1234:b0:2a1:1b2c:3d4e with SMTP id x1csp123456;",
    "        Mon, 24 Nov 2025 09:14:07 -0800 (PST)",
    "Received: from mail.mailer-xyz.top (mail.mailer-xyz.top. [203.0.113.45])",
    "        by mx.google.com with ESMTP id a1si1234567;",
    "        Mon, 24 Nov 2025 09:14:05 -0800 (PST)",
    "Received: from localhost (unknown [192.168.10.5])",
    "        by mail.mailer-xyz.top (Postfix) with ESMTP id 4F2A1;",
    "        Mon, 24 Nov 2025 17:14:01 +0000 (UTC)",
    "Authentication-Results: mx.google.com;",
    "       spf=softfail (google.com: domain of transitioning bounce@mailer-xyz.top does not designate 203.0.113.45 as permitted sender) smtp.mailfrom=bounce@mailer-xyz.top;",
    "       dkim=none;",
    "       dmarc=fail (p=NONE sp=NONE dis=NONE) header.from=paypa1-support.com",
    "Return-Path: <bounce@mailer-xyz.top>",
    "From: \"PayPal Service\" <service@paypa1-support.com>",
    "Reply-To: paypal.resolution.team@gmail.com",
    "To: undisclosed-recipients:;",
    "Subject: Your account has been limited",
    "Date: Mon, 24 Nov 2025 17:14:01 +0000",
    "Message-ID: <a81f3c2e9b@mailer-xyz.top>",
  ].join("\n");

  // ================= DOMAIN SPOOFING CHECK =================
  async function doh(name, type) {
    const r = await SS.fetchTimeout("https://cloudflare-dns.com/dns-query?name=" + encodeURIComponent(name) + "&type=" + type, { headers: { accept: "application/dns-json" } }, 6000);
    if (!r.ok) throw new Error("dns");
    return r.json();
  }
  const txt = (d) => (d.Answer || []).filter((a) => a.type === 16).map((a) => a.data.replace(/"\s+"/g, "").replace(/^"|"$/g, "").replace(/\\"/g, '"'));
  async function runSpoof() {
    let dom = $("sp-input").value.trim().toLowerCase();
    dom = dom.replace(/^[a-z]+:\/\//, "").replace(/^.*@/, "").split(/[/?#:\s]/)[0].replace(/^www\./, "").replace(/\.$/, "");
    const out = $("sp-result");
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(dom)) { out.innerHTML = '<div class="alert warn">' + SS.icon("alert") + "<div><h4>Enter a domain</h4><p>For example: paypal.com or yourcompany.com.au</p></div></div>"; return; }
    out.innerHTML = '<p class="muted">' + SS.icon("refresh", "spin").replace("<svg", '<svg style="width:15px;height:15px;display:inline;vertical-align:-2px;margin-right:6px"') + "Checking " + esc(dom) + "…</p>";
    try {
      const [root, dm, mx] = await Promise.all([doh(dom, "TXT"), doh("_dmarc." + dom, "TXT"), doh(dom, "MX")]);
      if (root.Status === 3) { out.innerHTML = '<div class="alert bad">' + SS.icon("xCircle") + "<div><h4>This domain does not exist</h4><p>" + esc(dom) + " is not registered or has been taken down.</p></div></div>"; return; }
      const f = [];
      const add = (level, title, text, pts) => f.push({ level, title, text, pts });
      const spfs = txt(root).filter((t) => /^v=spf1/i.test(t));
      const dmarcs = txt(dm).filter((t) => /^v=dmarc1/i.test(t));
      const hasMX = (mx.Answer || []).some((a) => a.type === 15 && !/^0 \.$/.test(a.data));
      if (!spfs.length) add("bad", "No SPF record", "There is no list of servers allowed to send email for " + dom + ". Anyone can claim to send from it.", 30);
      else if (spfs.length > 1) add("bad", "Multiple SPF records (invalid)", "Having more than one SPF record breaks SPF checks completely.", 25);
      else {
        const sp = spfs[0];
        if (/[+]all\b/i.test(sp)) add("bad", "SPF allows every server (+all)", "The SPF record says any server in the world may send as " + dom + ".", 35);
        else if (/-all\b/i.test(sp)) add("good", "Strict SPF record (-all)", "Only listed servers may send email for this domain. Others should be rejected.", 0);
        else if (/~all\b/i.test(sp)) add("warn", "SPF soft fail (~all)", "Unlisted servers are marked as suspicious but not rejected. Fine when combined with a strict DMARC policy.", 5);
        else add("warn", "Weak SPF ending (?all or none)", "The SPF record does not tell receivers to reject unknown senders.", 15);
      }
      let policy = null;
      if (!dmarcs.length) add("bad", "No DMARC policy", "Email providers get no instructions to block fake emails using " + dom + ". This makes spoofing much easier.", 35);
      else {
        const d = dmarcs[0];
        policy = ((d.match(/\bp\s*=\s*(\w+)/i) || [])[1] || "none").toLowerCase();
        const pct = parseInt((d.match(/\bpct\s*=\s*(\d+)/i) || [])[1] || "100", 10);
        if (policy === "reject") add("good", "DMARC policy: reject", "Fake emails pretending to be " + dom + " should be blocked outright. Excellent.", 0);
        else if (policy === "quarantine") add("good", "DMARC policy: quarantine", "Fake emails should land in the spam folder. Good protection; \"reject\" is even stronger.", 5);
        else add("warn", "DMARC policy: none (monitoring only)", "The domain owner watches for spoofing but does not ask providers to block it. Fake emails can still reach inboxes.", 20);
        if (pct < 100 && policy !== "none") add("info", "Policy applies to " + pct + "% of email", "Only part of the failing email is affected by the policy.", 5);
        if (/\brua\s*=/i.test(d)) add("good", "Spoofing reports enabled", "The owner receives reports about who sends email using their domain.", 0);
      }
      if (!hasMX) add("info", "Domain does not receive email", "No mail servers (MX records) are set up. Domains that never send email should still publish \"v=spf1 -all\" and a DMARC reject policy.", 0);
      const score = Math.min(100, f.reduce((s, x) => s + x.pts, 0));
      const verdict = score >= 50 ? ["Easy to fake", "bad"] : score >= 20 ? ["Partly protected", "warn"] : ["Hard to fake", "good"];
      out.innerHTML = '<div class="alert ' + verdict[1] + '">' + SS.icon(verdict[1] === "good" ? "shieldCheck" : "shieldAlert") + "<div><h4>" + esc(dom) + ": " + verdict[0] + "</h4><p>" +
        (verdict[1] === "good" ? "Email providers have clear instructions to block fakes from this domain. Scammers usually switch to lookalike domains instead." : verdict[1] === "warn" ? "Some protection is in place, but fake emails using this domain may still get through." : "Scammers can send emails that appear to come from this exact domain. Be extra careful with emails claiming to be from it.") +
        '</p></div></div><div class="findings">' + findingsHTML(f) + "</div>" +
        (spfs[0] ? '<details class="howto" style="margin-top:12px"><summary>Show raw records</summary><p class="mono" style="font-size:12px;word-break:break-all">SPF: ' + esc(spfs[0]) + (dmarcs[0] ? "<br>DMARC: " + esc(dmarcs[0]) : "") + "</p></details>" : "");
    } catch (e) {
      out.innerHTML = '<div class="alert warn">' + SS.icon("alert") + "<div><h4>Could not check right now</h4><p>The DNS service could not be reached from your browser. Try again in a moment.</p></div></div>";
    }
  }

  // ================= INIT =================
  document.addEventListener("DOMContentLoaded", () => {
    if (!$("lc-form")) return;
    document.querySelectorAll(".tab[data-tab]").forEach((b) => b.addEventListener("click", () => show(b.dataset.tab)));
    const tabsEl = document.querySelector(".tabs");
    tabsEl.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const cur = TABS.findIndex((t) => $("t-" + t).classList.contains("on"));
      const next = TABS[(cur + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
      show(next); $("t-" + next).focus();
    });
    const h = location.hash.replace("#", "");
    if (TABS.includes(h)) show(h, false);
    const pre = new URLSearchParams(location.search).get("msg");
    if (pre) { show("message", false); $("msg-input").value = pre.slice(0, 5000); setTimeout(runMessage, 50); }
    const preUrl = new URLSearchParams(location.search).get("url");
    if (preUrl && !pre) { show("link", false); setTimeout(() => checkLinkInTab(preUrl.slice(0, 2000)), 50); }
    window.addEventListener("hashchange", () => { const x = location.hash.replace("#", ""); if (TABS.includes(x)) { show(x, false); document.querySelector(".tabs").scrollIntoView({ behavior: "smooth", block: "start" }); } });

    $("msg-form").addEventListener("submit", (e) => { e.preventDefault(); runMessage(); });
    $("msg-example").addEventListener("click", () => { $("msg-input").value = SS.tr(MSG_EXAMPLE); runMessage(); });
    $("eh-form").addEventListener("submit", (e) => { e.preventDefault(); runHeaders(); });
    $("eh-example").addEventListener("click", () => { $("eh-input").value = EH_EXAMPLE; runHeaders(); });
    $("sp-form").addEventListener("submit", (e) => { e.preventDefault(); runSpoof(); });
    $("qr-cam").addEventListener("click", startCamera);
    $("qr-stop").addEventListener("click", () => { stopCamera(); qrStatus(""); });
    $("qr-file").addEventListener("change", (e) => { scanFile(e.target.files[0]); e.target.value = ""; });

    // delegated buttons: run full link check / copy
    document.addEventListener("click", (e) => {
      const c = e.target.closest("[data-check]");
      if (c) { checkLinkInTab(c.dataset.check); return; }
      const cp = e.target.closest("[data-copy]");
      if (cp) SS.copyText(cp.dataset.copy);
    });
    window.addEventListener("pagehide", stopCamera);
  });
})();
