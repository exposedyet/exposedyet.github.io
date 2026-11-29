/* Link / website scam checker. Analyses the URL text and queries free public DNS and RDAP. Never visits the site. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => SS.esc(s);

  // ---------- reference data ----------
  const MULTI = new Set(("co.uk org.uk ac.uk gov.uk me.uk ltd.uk plc.uk net.uk sch.uk nhs.uk police.uk com.au net.au org.au gov.au edu.au co.nz org.nz govt.nz co.za org.za gov.za " +
    "com.br gov.br com.mx gob.mx co.jp ne.jp or.jp go.jp co.in net.in org.in gov.in ac.in com.sg gov.sg com.hk com.tr gov.tr com.cn gov.cn co.kr or.kr com.ar com.co co.id " +
    "com.my com.ph com.pk com.ng co.ke com.eg com.sa com.ua co.il org.il co.th com.vn com.pe com.ec com.bd com.np gv.at co.at").split(" "));
  const PLATFORMS = new Set(("github.io netlify.app vercel.app pages.dev workers.dev web.app firebaseapp.com herokuapp.com blogspot.com weebly.com wixsite.com 000webhostapp.com " +
    "glitch.me repl.co replit.app onrender.com ngrok.io ngrok-free.app azurewebsites.net appspot.com square.site godaddysites.com webflow.io framer.website framer.app carrd.co " +
    "wordpress.com mystrikingly.com jimdosite.com ipfs.io r2.dev s3.amazonaws.com translate.goog surge.sh fly.dev deno.dev myshopify.com").split(" "));
  const SHORTENERS = new Set("bit.ly tinyurl.com t.co goo.gl is.gd cutt.ly rebrand.ly ow.ly shorturl.at buff.ly rb.gy t.ly tiny.cc bl.ink s.id v.gd lnkd.in qrco.de shorturl.com short.io tiny.one".split(" "));
  const BAD_TLDS = new Set("zip mov xyz top tk ml ga cf gq click country work rest icu cam buzz monster cyou sbs bond quest lol cfd autos boats mom online site website space fun link fit loan win bid racing review stream download party date faith accountant cricket science men gdn kim support help".split(" "));
  const KEYWORDS = ["login", "log-in", "signin", "sign-in", "verify", "verification", "secure", "security", "account", "update", "confirm", "banking", "wallet", "password", "unlock", "suspend", "billing", "invoice", "refund", "helpdesk", "recover", "webscr", "validate", "authenticate", "reactivate", "claim", "prize", "gift", "bonus", "redeliver", "parcel", "customs"];
  // brand -> official registrable domains. any:true means brand.<any country tld> is official
  const BRANDS = {
    paypal: { name: "PayPal", d: ["paypal.com", "paypal.me", "paypalobjects.com"], any: true },
    apple: { name: "Apple", d: ["apple.com", "icloud.com", "apple.news"] },
    icloud: { name: "Apple iCloud", d: ["icloud.com", "apple.com"] },
    amazon: { name: "Amazon", d: ["amazon.com", "amazonaws.com", "amzn.to", "a2z.com", "primevideo.com"], any: true },
    google: { name: "Google", d: ["google.com", "youtube.com", "gmail.com", "googleapis.com", "goo.gl", "g.co", "withgoogle.com", "googleusercontent.com"], any: true },
    gmail: { name: "Gmail", d: ["gmail.com", "google.com"] },
    youtube: { name: "YouTube", d: ["youtube.com", "youtu.be"] },
    microsoft: { name: "Microsoft", d: ["microsoft.com", "live.com", "outlook.com", "office.com", "microsoftonline.com", "office365.com", "xbox.com", "bing.com", "windows.com", "azure.com", "sharepoint.com", "onedrive.com", "msn.com", "skype.com", "microsoft365.com"] },
    outlook: { name: "Microsoft Outlook", d: ["outlook.com", "live.com", "office.com", "microsoft.com"] },
    office365: { name: "Microsoft 365", d: ["office365.com", "office.com", "microsoft.com", "microsoftonline.com"] },
    onedrive: { name: "Microsoft OneDrive", d: ["onedrive.com", "live.com", "microsoft.com"] },
    sharepoint: { name: "Microsoft SharePoint", d: ["sharepoint.com", "microsoft.com"] },
    netflix: { name: "Netflix", d: ["netflix.com", "nflxext.com"] },
    facebook: { name: "Facebook", d: ["facebook.com", "fb.com", "facebook.net", "meta.com", "fb.me"] },
    instagram: { name: "Instagram", d: ["instagram.com"] },
    whatsapp: { name: "WhatsApp", d: ["whatsapp.com", "whatsapp.net", "wa.me"] },
    linkedin: { name: "LinkedIn", d: ["linkedin.com", "lnkd.in"] },
    twitter: { name: "X / Twitter", d: ["twitter.com", "x.com", "t.co"] },
    tiktok: { name: "TikTok", d: ["tiktok.com"] },
    snapchat: { name: "Snapchat", d: ["snapchat.com"] },
    telegram: { name: "Telegram", d: ["telegram.org", "t.me"] },
    discord: { name: "Discord", d: ["discord.com", "discord.gg", "discordapp.com"] },
    ebay: { name: "eBay", d: ["ebay.com"], any: true },
    chase: { name: "Chase", d: ["chase.com"] },
    wellsfargo: { name: "Wells Fargo", d: ["wellsfargo.com"] },
    bankofamerica: { name: "Bank of America", d: ["bankofamerica.com", "bofa.com"] },
    citibank: { name: "Citi", d: ["citi.com", "citibank.com"] },
    hsbc: { name: "HSBC", d: ["hsbc.com", "hsbc.co.uk"], any: true },
    barclays: { name: "Barclays", d: ["barclays.co.uk", "barclays.com"] },
    lloyds: { name: "Lloyds", d: ["lloydsbank.com", "lloyds.com", "lloydsbankinggroup.com"] },
    natwest: { name: "NatWest", d: ["natwest.com"] },
    santander: { name: "Santander", d: ["santander.co.uk", "santander.com"], any: true },
    halifax: { name: "Halifax", d: ["halifax.co.uk"] },
    monzo: { name: "Monzo", d: ["monzo.com"] },
    revolut: { name: "Revolut", d: ["revolut.com"] },
    coinbase: { name: "Coinbase", d: ["coinbase.com"] },
    binance: { name: "Binance", d: ["binance.com"] },
    metamask: { name: "MetaMask", d: ["metamask.io"] },
    dhl: { name: "DHL", d: ["dhl.com"], any: true, short: true },
    fedex: { name: "FedEx", d: ["fedex.com"] },
    ups: { name: "UPS", d: ["ups.com"], short: true },
    usps: { name: "USPS", d: ["usps.com"], short: true },
    royalmail: { name: "Royal Mail", d: ["royalmail.com", "royalmail.co.uk"] },
    evri: { name: "Evri", d: ["evri.com"], short: true },
    dpd: { name: "DPD", d: ["dpd.co.uk", "dpd.com"], any: true, short: true },
    hmrc: { name: "HMRC", d: ["gov.uk"], short: true },
    irs: { name: "IRS", d: ["irs.gov"], short: true },
    docusign: { name: "DocuSign", d: ["docusign.com", "docusign.net"] },
    dropbox: { name: "Dropbox", d: ["dropbox.com"] },
    adobe: { name: "Adobe", d: ["adobe.com"] },
    steam: { name: "Steam", d: ["steampowered.com", "steamcommunity.com"] },
    roblox: { name: "Roblox", d: ["roblox.com"] },
    spotify: { name: "Spotify", d: ["spotify.com"] },
    walmart: { name: "Walmart", d: ["walmart.com"] },
    aliexpress: { name: "AliExpress", d: ["aliexpress.com"] },
    yahoo: { name: "Yahoo", d: ["yahoo.com"], any: true },
    wikipedia: { name: "Wikipedia", d: ["wikipedia.org", "wikimedia.org"] },
    github: { name: "GitHub", d: ["github.com"] },
  };

  // ---------- helpers ----------
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 2) return 9;
    const d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function deHomoglyph(s) {
    return s.replace(/rn/g, "m").replace(/vv/g, "w").replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t").replace(/8/g, "b").replace(/\$/g, "s").replace(/-/g, "");
  }
  function splitHost(host) {
    const labels = host.split(".");
    let sufLen = 1, platform = null;
    for (let k = 3; k >= 1; k--) {
      if (labels.length <= k) continue;
      const suf = labels.slice(-k).join(".");
      if (PLATFORMS.has(suf)) { sufLen = k; platform = suf; break; }
      if (MULTI.has(suf)) { sufLen = k; break; }
    }
    const reg = labels.slice(-(sufLen + 1)).join(".");
    const regLabel = labels[labels.length - sufLen - 1] || "";
    const sub = labels.slice(0, Math.max(0, labels.length - sufLen - 1)).join(".");
    return { labels, reg, regLabel, sub, suffix: labels.slice(-sufLen).join("."), platform, tld: labels[labels.length - 1] };
  }
  function isOfficial(brandKey, parts) {
    const b = BRANDS[brandKey];
    if (b.d.includes(parts.reg)) return true;
    if (b.any && parts.regLabel === brandKey && !parts.platform) return true;
    return false;
  }

  // ---------- static analysis ----------
  function analyse(raw) {
    let input = raw.trim().replace(/^[<"'(]+|[>"')]+$/g, "");
    const findings = [];
    const add = (level, title, text, pts) => findings.push({ level, title, text, pts: pts || 0 });
    let emailMode = false;
    if (/^[^\s/@]+@[^\s/@]+\.[a-z]{2,}$/i.test(input)) { emailMode = true; input = input.split("@")[1]; }
    const schemeGiven = /^[a-z][a-z0-9+.-]*:\/\//i.test(input);
    let url;
    try { url = new URL(schemeGiven ? input : "http://" + input); } catch (e) { return { error: "That does not look like a valid link. Check for typos and try again." }; }
    if (!/^https?:$/.test(url.protocol)) return { error: "Only web links (http or https) can be checked." };
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    if (!host.includes(".") && !/^\[/.test(host)) return { error: "That does not look like a full web address. Include the ending, like .com." };

    if (emailMode) add("info", "Checking an email address", "We analysed the domain after the @ sign: " + host + ". Scam emails often come from lookalike domains.", 0);

    // IP address host
    const isIP = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[");
    if (isIP) add("bad", "Uses a raw IP address instead of a name", "Real companies use proper domain names. Links that are just numbers are a classic phishing sign.", 35);

    const parts = isIP ? { labels: [host], reg: host, regLabel: host, sub: "", suffix: "", platform: null, tld: "" } : splitHost(host);

    // scheme
    if (schemeGiven && url.protocol === "http:") add("warn", "Not encrypted (http, not https)", "Anything you type on this page could be read by others on the network. Never enter passwords or card details on an http page.", 15);
    else if (schemeGiven) add("good", "Uses HTTPS encryption", "The connection is encrypted. Note: scam sites get free padlocks too, so this alone does not mean the site is safe.", 0);

    // @ trick
    if (url.username || url.password) add("bad", "Hidden @ trick in the link", "Everything before an @ in a web address is ignored. Scammers use it to put a trusted name at the front. The real site is " + host + ".", 30);

    // punycode
    if (parts.labels.some((l) => l.startsWith("xn--"))) add("bad", "Uses look alike international characters", "This address contains special characters (shown as xn--) that can look identical to normal letters, for example a Cyrillic \"а\" instead of \"a\".", 35);

    // port
    if (url.port && !["80", "443"].includes(url.port)) add("warn", "Unusual port number (:" + url.port + ")", "Normal websites do not need a port number in the address. This is often seen on hacked or temporary servers.", 10);

    // shortener
    if (SHORTENERS.has(host)) add("warn", "Shortened link hides the real destination", host + " is a link shortener. The final website could be anything. Check where it leads with a scanner below before clicking.", 20);

    // free platform
    if (parts.platform) add("warn", "Hosted on a free website platform (" + parts.platform + ")", "Anyone can create a site here for free in minutes. Banks and big companies do not host their login pages on these platforms.", 20);

    // tld
    if (!isIP && BAD_TLDS.has(parts.tld)) add("warn", "Domain ending often abused by scammers (." + parts.tld + ")", "Cheap domain endings like ." + parts.tld + " are used heavily for scams. Plenty of honest sites use them too, but stay alert.", 15);

    // subdomain depth
    const subDepth = parts.sub ? parts.sub.split(".").filter((x) => x && x !== "www").length : 0;
    if (subDepth >= 3) add("warn", "Lots of subdomains", "Long chains like a.b.c.example.com are used to push the real domain out of view, especially on phones.", 10);

    const hay = (host + " " + url.pathname + " " + url.search).toLowerCase();
    const kws = KEYWORDS.filter((k) => hay.includes(k));
    const hasKw = kws.length > 0;

    // brand checks
    let official = null, impersonated = null, lookalike = null;
    if (!isIP) {
      const regTokens = parts.regLabel.split("-").filter(Boolean);
      const allTokens = host.split(/[.-]/).filter(Boolean);
      const pathTokens = (url.pathname + url.search).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
      for (const key of Object.keys(BRANDS)) {
        if (isOfficial(key, parts)) { official = official || key; continue; }
      }
      if (!official) {
        for (const key of Object.keys(BRANDS)) {
          const b = BRANDS[key];
          // lookalike in the registered name
          if (!b.short && key.length >= 5) {
            const cands = [parts.regLabel, parts.regLabel.replace(/-/g, "")].concat(regTokens);
            for (const c of cands) {
              if (c === key) continue;
              const norm = deHomoglyph(c);
              if (norm === key || (key.length >= 6 && c.length >= 6 && c[0] === key[0] && lev(c, key) === 1)) { lookalike = { key, token: c }; break; }
            }
          }
          if (lookalike) break;
          // brand name used somewhere it should not be
          const inHost = allTokens.some((t) => (b.short || key.length < 6) ? t === key : t.includes(key));
          const inPath = !b.short && hasKw && pathTokens.some((t) => t === key);
          if (inHost || inPath) { impersonated = impersonated || { key, where: inHost ? "address" : "path" }; }
        }
      }
      if (lookalike) add("bad", "Looks like " + BRANDS[lookalike.key].name + ", but it is not", "\"" + lookalike.token + "\" is a lookalike of \"" + lookalike.key + "\". This is a very common phishing trick. The official site is " + BRANDS[lookalike.key].d[0] + ".", 45);
      else if (impersonated) add(impersonated.where === "address" ? "bad" : "warn", "Uses the name " + BRANDS[impersonated.key].name + " but is not their website", "The " + (impersonated.where === "address" ? "web address" : "link") + " mentions " + BRANDS[impersonated.key].name + ", but the real owner of this site is " + parts.reg + ". " + BRANDS[impersonated.key].name + "'s official site is " + BRANDS[impersonated.key].d[0] + ".", impersonated.where === "address" ? 40 : 20);
      if (official) add("good", "Official " + BRANDS[official].name + " domain", parts.reg + " belongs to " + BRANDS[official].name + ". Still be careful of what the page asks you to do.", -25);
    }

    // keywords
    if (kws.length && !official) add("warn", "Pressure words: " + kws.slice(0, 4).join(", "), "Phishing links love words like login, verify, secure and account to make you act quickly.", Math.min(20, kws.length * 7));

    // hyphens / long names
    const hy = (parts.regLabel.match(/-/g) || []).length;
    if (hy >= 2) add("warn", "Many hyphens in the domain name", "Names like secure-account-login.com are typical of throwaway scam domains.", 8);
    if (host.length > 45) add("warn", "Unusually long web address", "Very long addresses are often designed to hide the real domain.", 6);
    if (/\d{3,}/.test(parts.regLabel) && !isIP) add("info", "Domain contains a long number", "Random numbers in a domain name are slightly more common on generated scam domains.", 4);

    return { url, host, parts, findings, schemeGiven, official, isIP, emailMode };
  }

  // ---------- live checks ----------
  async function doh(base, name, type) {
    const r = await SS.fetchTimeout(base + "?name=" + encodeURIComponent(name) + "&type=" + type, { headers: { accept: "application/dns-json" } }, 6000);
    if (!r.ok) throw new Error("doh");
    return r.json();
  }
  async function liveChecks(a, onFinding) {
    const tasks = [];
    if (a.isIP) return;
    // DNS existence + Cloudflare malware blocklist
    tasks.push((async () => {
      try {
        const [norm, sec] = await Promise.all([
          doh("https://cloudflare-dns.com/dns-query", a.host, "A"),
          doh("https://security.cloudflare-dns.com/dns-query", a.host, "A").catch(() => null),
        ]);
        if (norm.Status === 3) { onFinding("bad", "This domain does not exist", "Nobody owns this address right now, or it was taken down. Scam domains are often removed quickly after being reported.", 25); return; }
        const ips = (norm.Answer || []).filter((x) => x.type === 1).map((x) => x.data);
        if (sec) {
          const sips = (sec.Answer || []).filter((x) => x.type === 1).map((x) => x.data);
          if (sips.includes("0.0.0.0") && !ips.includes("0.0.0.0")) onFinding("bad", "Flagged as dangerous by Cloudflare threat intelligence", "Cloudflare's security DNS blocks this domain because it is known for malware or phishing. Do not visit it.", 60);
          else if (ips.length) onFinding("good", "Not on Cloudflare's malware blocklist", "Cloudflare's security DNS does not currently block this domain.", 0);
        }
        if (!ips.length && norm.Status === 0) onFinding("info", "Domain exists but has no website address", "It might be used for email only, or the site is offline.", 5);
      } catch (e) { onFinding("info", "Live DNS check unavailable", "We could not reach the DNS service from your browser. Use the second opinion scanners below.", 0); }
    })());
    // RDAP domain age
    if (!a.parts.platform && !SHORTENERS.has(a.host)) {
      tasks.push((async () => {
        try {
          const r = await SS.fetchTimeout("https://rdap.org/domain/" + encodeURIComponent(a.parts.reg), { headers: { accept: "application/rdap+json" } }, 8000);
          if (r.status === 404) return;
          if (!r.ok) throw new Error("rdap");
          const d = await r.json();
          const ev = (d.events || []).find((e) => e.eventAction === "registration");
          if (!ev) throw new Error("noreg");
          const created = new Date(ev.eventDate);
          const days = Math.floor((Date.now() - created.getTime()) / 86400000);
          const when = created.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
          if (days < 30) onFinding("bad", "Brand new domain: registered " + days + " day" + (days === 1 ? "" : "s") + " ago", "Created on " + when + ". Most scam sites are less than a month old. Real businesses rarely send you to a domain this new.", 35);
          else if (days < 180) onFinding("warn", "Young domain: about " + Math.round(days / 30) + " months old", "Created on " + when + ". Not proof of a scam, but treat it with caution.", 18);
          else if (days < 365) onFinding("info", "Domain is under a year old", "Created on " + when + ".", 8);
          else {
            const yrs = Math.floor(days / 365.25);
            onFinding("good", "Established domain: " + yrs + " year" + (yrs === 1 ? "" : "s") + " old", "Registered on " + when + ". Older domains are less likely to be throwaway scams, though hacked old sites do exist.", yrs >= 5 ? -12 : -5);
          }
        } catch (e) { onFinding("info", "Could not check the domain age automatically", "Some registries block this lookup. Use the WHOIS button below to see when it was created.", 0); }
      })());
    }
    await Promise.all(tasks);
  }

  // ---------- rendering ----------
  const C = 2 * Math.PI * 94;
  const ICON_FOR = { bad: "xCircle", warn: "alert", good: "checkCircle", info: "info" };
  let score = 0;
  function scoreColor(s) { return s >= 60 ? "var(--red)" : s >= 30 ? "var(--orange)" : s >= 10 ? "var(--amber)" : "var(--green)"; }
  function setGauge(s) {
    const v = Math.max(0, Math.min(100, Math.round(s)));
    const g = $("g-val");
    g.style.strokeDashoffset = C * (1 - Math.max(v, 2) / 100);
    g.style.stroke = scoreColor(v);
    g.style.color = scoreColor(v);
    $("g-num").textContent = v;
    $("g-num").style.color = scoreColor(v);
    const verdict = $("verdict"), sub = $("verdict-sub");
    if (v >= 60) { verdict.textContent = "High risk: very likely a scam"; sub.textContent = "Do not click this link or enter any information. If it came from a company you use, go to their official app or website directly."; }
    else if (v >= 30) { verdict.textContent = "Suspicious: be very careful"; sub.textContent = "Several warning signs. Do not log in or pay through this link. Get a second opinion below."; }
    else if (v >= 10) { verdict.textContent = "Some caution advised"; sub.textContent = "A few minor warning signs. Make sure you were expecting this link and know who sent it."; }
    else { verdict.textContent = "No obvious red flags"; sub.textContent = "We did not find common scam signs. That is not a guarantee, so still think about who sent it and why."; }
    verdict.style.color = scoreColor(v);
  }
  function renderFinding(f, i) {
    const el = document.createElement("div");
    el.className = "finding " + f.level;
    el.style.animationDelay = (i || 0) * 60 + "ms";
    el.innerHTML = '<div class="fi">' + SS.icon(ICON_FOR[f.level]) + "</div><div><h4>" + esc(f.title) + "</h4><p>" + esc(f.text) + "</p></div>" +
      '<div class="pts">' + (f.pts > 0 ? "+" + f.pts : f.pts < 0 ? f.pts : "") + "</div>";
    return el;
  }
  const ORDER = { bad: 0, warn: 1, info: 2, good: 3 };
  function urlBreak(a) {
    const p = a.parts;
    const scheme = a.schemeGiven ? a.url.protocol + "//" : "";
    const sub = p.sub ? p.sub + "." : "";
    let path = (a.url.port ? ":" + a.url.port : "") + (a.url.pathname === "/" ? "" : a.url.pathname) + a.url.search;
    if (path.length > 80) path = path.slice(0, 80) + "…";
    return '<span class="scheme">' + esc(scheme) + '</span><span class="sub">' + esc(sub) + '</span><span class="reg">' + esc(p.reg) + '</span><span class="path">' + esc(path) + "</span>" +
      '<div style="font-family:var(--font);font-size:13px;color:var(--muted);margin-top:8px">The real owner of this link is <b style="color:var(--cyan)">' + esc(p.platform ? p.reg + " (a user site on " + p.platform + ")" : p.reg) + "</b></div>";
  }
  function secondOpinion(a) {
    const full = a.schemeGiven ? a.url.href : "https://" + a.host + a.url.pathname + a.url.search;
    const links = [
      ["Google Safe Browsing status", "https://transparencyreport.google.com/safe-browsing/search?url=" + encodeURIComponent(a.host), "shieldCheck"],
      ["VirusTotal: 70+ antivirus engines", "https://www.virustotal.com/gui/search/" + encodeURIComponent(encodeURIComponent(full)), "bug"],
      ["urlscan.io: see screenshots safely", "https://urlscan.io/search/#" + encodeURIComponent(a.host), "eye"],
      ["ScamAdviser trust score", "https://www.scamadviser.com/check-website/" + encodeURIComponent(a.host), "users"],
      ["Sucuri SiteCheck malware scan", "https://sitecheck.sucuri.net/results/" + encodeURIComponent(a.host), "radar"],
      ["WHOIS: who owns it and since when", "https://who.is/whois/" + encodeURIComponent(a.parts.reg), "search"],
    ];
    $("second-opinion").innerHTML = links.map(([t, u, ic]) => '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + SS.icon(ic) + esc(t) + "</a>").join("");
  }

  async function run(raw) {
    const out = $("lc-result");
    const a = analyse(raw);
    out.hidden = false;
    const fbox = $("findings");
    fbox.innerHTML = "";
    if (a.error) {
      $("g-num").textContent = "?";
      $("verdict").textContent = "Cannot check that";
      $("verdict").style.color = "var(--amber)";
      $("verdict-sub").textContent = a.error;
      $("url-break").innerHTML = "";
      $("live-status").textContent = "";
      $("second-opinion").innerHTML = "";
      return;
    }
    const all = a.findings.slice();
    score = all.reduce((s, f) => s + f.pts, 0);
    $("url-break").innerHTML = urlBreak(a);
    secondOpinion(a);
    const draw = () => {
      fbox.innerHTML = "";
      all.slice().sort((x, y) => ORDER[x.level] - ORDER[y.level]).forEach((f, i) => fbox.appendChild(renderFinding(f, i)));
      setGauge(score);
    };
    draw();
    const btn = $("lc-btn");
    btn.disabled = true;
    $("live-status").innerHTML = SS.icon("refresh", "spin").replace("<svg", '<svg style="width:14px;height:14px;display:inline;vertical-align:-2px;margin-right:6px"') + "Checking live threat databases and domain age…";
    out.scrollIntoView({ behavior: "smooth", block: "start" });
    await liveChecks(a, (level, title, text, pts) => { all.push({ level, title, text, pts }); score += pts; draw(); });
    btn.disabled = false;
    $("live-status").innerHTML = SS.icon("checkCircle").replace("<svg", '<svg style="width:14px;height:14px;display:inline;vertical-align:-2px;margin-right:6px;color:var(--green)"') + "Scan complete. Checked " + all.length + " signals.";
    if (!all.some((f) => f.level !== "info")) draw();
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("lc-form").addEventListener("submit", (e) => { e.preventDefault(); const v = $("lc-input").value; if (v.trim()) run(v); });
    document.querySelectorAll("[data-ex]").forEach((b) => b.addEventListener("click", () => { $("lc-input").value = b.dataset.ex; run(b.dataset.ex); }));
    const q = new URLSearchParams(location.search).get("url");
    if (q) { $("lc-input").value = q; run(q); }
  });
})();
