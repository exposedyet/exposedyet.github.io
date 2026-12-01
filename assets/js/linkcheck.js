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
  const KEYWORDS = ["login", "log-in", "signin", "sign-in", "verify", "verification", "secure", "security", "account", "update", "confirm", "banking", "wallet", "password", "unlock", "suspend", "billing", "invoice", "refund", "helpdesk", "recover", "webscr", "validate", "authenticate", "reactivate", "claim", "prize", "gift", "bonus", "redeliver", "parcel", "customs", "toll", "unpaid", "overdue", "penalty", "accedi", "accesso", "verifica", "conferma", "aggiorna", "sblocca", "rimborso", "pagamento", "pacco", "consegna", "sicurezza", "conto", "multa", "pedaggio", "giacenza"];
  const GOV_RE = /(^|\.)(gov|mil)$|\.(gov|gob|gouv|govt|go|gv)\.[a-z]{2}$|(^|\.)gc\.ca$|(^|\.)(nhs\.uk|nhs\.net|police\.uk)$/;
  const OWN_HOSTS = ["exposedyet.com", "www.exposedyet.com", "exposedyet.github.io"];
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
    commbank: { name: "Commonwealth Bank", d: ["commbank.com.au", "commonwealthbank.com.au"] },
    netbank: { name: "CommBank NetBank", d: ["commbank.com.au"] },
    westpac: { name: "Westpac", d: ["westpac.com.au", "westpac.co.nz"] },
    nab: { name: "NAB", d: ["nab.com.au"], short: true },
    anz: { name: "ANZ", d: ["anz.com", "anz.com.au", "anz.co.nz"], short: true },
    stgeorge: { name: "St.George Bank", d: ["stgeorge.com.au"] },
    auspost: { name: "Australia Post", d: ["auspost.com.au"] },
    australiapost: { name: "Australia Post", d: ["auspost.com.au"] },
    mygov: { name: "myGov", d: ["my.gov.au"] },
    medicare: { name: "Medicare", d: ["servicesaustralia.gov.au", "my.gov.au"] },
    centrelink: { name: "Centrelink", d: ["servicesaustralia.gov.au", "my.gov.au"] },
    ato: { name: "Australian Taxation Office", d: ["ato.gov.au"], short: true },
    linkt: { name: "Linkt", d: ["linkt.com.au"], short: true },
    telstra: { name: "Telstra", d: ["telstra.com.au", "telstra.com"] },
    optus: { name: "Optus", d: ["optus.com.au"] },
    dvla: { name: "DVLA", d: ["gov.uk"], short: true },
    tvlicensing: { name: "TV Licensing", d: ["tvlicensing.co.uk"] },
    poste: { name: "Poste Italiane", d: ["poste.it", "posteitaliane.it"], short: true },
    posteitaliane: { name: "Poste Italiane", d: ["poste.it", "posteitaliane.it"] },
    postepay: { name: "Postepay", d: ["poste.it", "postepay.it"] },
    intesasanpaolo: { name: "Intesa Sanpaolo", d: ["intesasanpaolo.com", "intesasanpaolo.it"] },
    intesa: { name: "Intesa Sanpaolo", d: ["intesasanpaolo.com", "intesasanpaolo.it"] },
    unicredit: { name: "UniCredit", d: ["unicredit.it", "unicredit.eu", "unicreditgroup.eu"] },
    bancobpm: { name: "Banco BPM", d: ["bancobpm.it"] },
    bnl: { name: "BNL", d: ["bnl.it"], short: true },
    fineco: { name: "Fineco", d: ["finecobank.com", "fineco.it"] },
    mediolanum: { name: "Banca Mediolanum", d: ["bancamediolanum.it", "mediolanum.it"] },
    inps: { name: "INPS", d: ["inps.it"], short: true },
    agenziaentrate: { name: "Agenzia delle Entrate", d: ["agenziaentrate.gov.it", "agenziaentrateriscossione.gov.it"] },
    telepass: { name: "Telepass", d: ["telepass.com", "telepass.it"] },
    autostrade: { name: "Autostrade per l'Italia", d: ["autostrade.it"] },
    enel: { name: "Enel", d: ["enel.it", "enel.com"], short: true },
    satispay: { name: "Satispay", d: ["satispay.com"] },
    vodafone: { name: "Vodafone", d: ["vodafone.it", "vodafone.com", "vodafone.co.uk"], any: true },
    brt: { name: "BRT", d: ["brt.it"], short: true },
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
  // RFC 3492 punycode decoder, to show what an xn-- domain really looks like
  function punyDecode(input) {
    const base = 36, tMin = 1, tMax = 26, skew = 38, damp = 700;
    const out = []; let i = 0, n = 128, bias = 72;
    let basic = input.lastIndexOf("-"); if (basic < 0) basic = 0;
    for (let j = 0; j < basic; j++) out.push(input.charCodeAt(j));
    for (let idx = basic > 0 ? basic + 1 : 0; idx < input.length;) {
      const oldi = i; let w = 1;
      for (let k = base; ; k += base) {
        if (idx >= input.length) throw new Error("bad");
        const c = input.charCodeAt(idx++);
        const digit = c - 48 < 10 ? c - 22 : c - 65 < 26 ? c - 65 : c - 97 < 26 ? c - 97 : base;
        if (digit >= base) throw new Error("bad");
        i += digit * w;
        const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
        if (digit < t) break;
        w *= base - t;
      }
      const len = out.length + 1;
      let delta = oldi === 0 ? Math.floor((i - oldi) / damp) : (i - oldi) >> 1;
      delta += Math.floor(delta / len);
      let k = 0;
      while (delta > ((base - tMin) * tMax) >> 1) { delta = Math.floor(delta / (base - tMin)); k += base; }
      bias = k + Math.floor(((base - tMin + 1) * delta) / (delta + skew));
      n += Math.floor(i / len); i %= len;
      out.splice(i++, 0, n);
    }
    return String.fromCodePoint(...out);
  }
  function unicodeHost(host) {
    return host.split(".").map((l) => { if (!l.startsWith("xn--")) return l; try { return punyDecode(l.slice(4)); } catch (e) { return l; } }).join(".");
  }
  const CONFUSABLE = { "а": "a", "е": "e", "о": "o", "р": "p", "с": "c", "у": "y", "х": "x", "і": "i", "ј": "j", "ԁ": "d", "ӏ": "l", "ѕ": "s", "һ": "h", "ԛ": "q", "ԝ": "w", "ο": "o", "α": "a", "ν": "v", "ρ": "p", "τ": "t", "ι": "i", "κ": "k", "ε": "e", "ɑ": "a", "ı": "i", "ɡ": "g" };
  function skeleton(s) { return [...s].map((c) => CONFUSABLE[c] || c).join(""); }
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
  function analyse(raw, depth) {
    let input = raw.trim();
    const findings = [];
    const add = (level, title, text, pts) => findings.push({ level, title, text, pts: pts || 0 });
    if (/\s/.test(input)) {
      const m = input.match(/(https?:\/\/[^\s<>"']+|(?:www\.)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s<>"']*)?)/i);
      if (!m) return { error: "That looks like a message, not a link. Use the Message tab to check a whole text or email.", suggestMessage: true };
      add("info", "We found a link in your text", "We checked " + m[1] + ". To check the whole message for scam signs, use the Message tab.", 0);
      input = m[1];
    }
    input = input.replace(/^[<"'(\[]+|[>"')\].,;!?]+$/g, "");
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
    if (parts.labels.some((l) => l.startsWith("xn--"))) {
      const uni = unicodeHost(host);
      const latin = /[a-z]/.test(uni), cyr = /[\u0400-\u04FF]/.test(uni), greek = /[\u0370-\u03FF]/.test(uni);
      const skel = skeleton(uni);
      const fakeBrand = Object.keys(BRANDS).find((k) => BRANDS[k].d.some((d) => skel === d || skel.endsWith("." + d)) || (k.length >= 5 && skel.split(/[.-]/).includes(k)));
      if (fakeBrand) add("bad", "Fake letters imitating " + BRANDS[fakeBrand].name, "This address displays as \"" + uni + "\", but some letters are from another alphabet. It only looks like " + BRANDS[fakeBrand].d[0] + ". This is a homograph attack.", 60);
      else if (latin && (cyr || greek)) add("bad", "Mixes letters from different alphabets", "This address displays as \"" + uni + "\" and mixes Latin letters with Cyrillic or Greek ones that look identical. Real websites almost never do this.", 40);
      else add("warn", "International domain name", "This address displays as \"" + uni + "\". International names are legitimate in many languages, but check every letter carefully.", 10);
    }

    // port
    if (url.port && !["80", "443"].includes(url.port)) add("warn", "Unusual port number (:" + url.port + ")", "Normal websites do not need a port number in the address. This is often seen on hacked or temporary servers.", 10);

    // shortener
    if (SHORTENERS.has(host)) add("warn", "Shortened link hides the real destination", host + " is a link shortener. The final website could be anything. Check where it leads with a scanner below before clicking.", 20);

    // free platform
    if (parts.platform && !OWN_HOSTS.includes(host)) add("warn", "Hosted on a free website platform (" + parts.platform + ")", "Anyone can create a site here for free in minutes. Banks and big companies do not host their login pages on these platforms.", 20);

    // tld
    if (!isIP && BAD_TLDS.has(parts.tld)) add("warn", "Domain ending often abused by scammers (." + parts.tld + ")", "Cheap domain endings like ." + parts.tld + " are used heavily for scams. Plenty of honest sites use them too, but stay alert.", 15);

    // subdomain depth
    const subDepth = parts.sub ? parts.sub.split(".").filter((x) => x && x !== "www").length : 0;
    if (subDepth >= 3) add("warn", "Lots of subdomains", "Long chains like a.b.c.example.com are used to push the real domain out of view, especially on phones.", 10);

    const hay = (host + " " + url.pathname + " " + url.search).toLowerCase();
    const kws = KEYWORDS.filter((k) => hay.includes(k));
    const hasKw = kws.length > 0;

    const isGov = !isIP && GOV_RE.test(host);
    const isOwn = OWN_HOSTS.includes(host);
    if (isGov) add("good", "Official government or public sector domain", host + " uses a protected government ending that the public cannot register. Still type government addresses yourself rather than clicking links in messages.", -25);
    if (isOwn) add("good", "This is ExposedYet", "You are checking our own website. Hello!", -25);

    // brand checks
    let official = isGov || isOwn ? "_trusted" : null, impersonated = null, lookalike = null;
    if (!isIP && !isGov && !isOwn) {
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
      if (official && BRANDS[official]) add("good", "Official " + BRANDS[official].name + " domain", parts.reg + " belongs to " + BRANDS[official].name + ". Still be careful of what the page asks you to do.", -25);
    }

    // redirect parameters (link passes through one site to another)
    let inner = null;
    try {
      for (const [, v] of url.searchParams) {
        const val = v.trim();
        if (/^(https?:)?\/\/[^\s]+\.[^\s]+/i.test(val) || /^www\.[^\s]+\.[a-z]{2,}/i.test(val)) { inner = val.startsWith("//") ? "https:" + val : val; break; }
      }
      if (!inner) { const m = decodeURIComponent(url.pathname).match(/\/(https?:\/\/[^\s]+)/i); if (m) inner = m[1]; }
    } catch (e) {}
    if (inner) {
      let innerHost = "";
      try { innerHost = new URL(/^https?:/i.test(inner) ? inner : "https://" + inner).hostname; } catch (e) {}
      if (innerHost && innerHost !== host) {
        let innerScore = 0;
        if (!depth) { const ia = analyse(inner, 1); if (!ia.error) innerScore = Math.max(0, Math.min(100, ia.findings.reduce((t, f) => t + f.pts, 0))); }
        // a trusted first hop does not make the destination trusted
        findings.forEach((f) => { if (f.level === "good" && f.pts < 0) { f.pts = 0; f.text += " But this link only passes through it on the way to another site."; } });
        findings.push({ level: innerScore >= 30 ? "bad" : "warn", title: "Redirects you to another website: " + innerHost, text: "This link passes through " + host + " and then sends you to " + innerHost + " (quick risk score of the destination: " + innerScore + "). Scammers use redirects on trusted sites to disguise where a link really goes.", pts: 15 + Math.round(innerScore * 0.6), action: { label: "Check the destination", url: inner } });
      }
    }

    // keywords
    if (kws.length && !official) add("warn", "Pressure words: " + kws.slice(0, 4).join(", "), "Phishing links love words like login, verify, secure and account to make you act quickly.", Math.min(20, kws.length * 7));

    // hyphens / long names
    const hy = parts.regLabel.startsWith("xn--") ? 0 : (parts.regLabel.match(/-/g) || []).length;
    if (hy >= 2) add("warn", "Many hyphens in the domain name", "Names like secure-account-login.com are typical of throwaway scam domains.", 8);
    if (host.length > 45) add("warn", "Unusually long web address", "Very long addresses are often designed to hide the real domain.", 6);
    if (/\d{3,}/.test(parts.regLabel) && !isIP) add("info", "Domain contains a long number", "Random numbers in a domain name are slightly more common on generated scam domains.", 4);

    return { url, host, parts, findings, schemeGiven, official, isIP, emailMode, isGov, isOwn, redirect: findings.some((f) => f.action) };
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
          const when = created.toLocaleDateString(SS.locale, { year: "numeric", month: "short", day: "numeric" });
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
    el.innerHTML = '<div class="fi">' + SS.icon(ICON_FOR[f.level]) + "</div><div><h4>" + esc(f.title) + "</h4><p>" + esc(f.text) + "</p>" +
      (f.action ? '<button type="button" class="btn btn-ghost btn-sm finding-act" style="margin-top:10px" data-url="' + esc(f.action.url) + '">' + SS.icon("radar") + esc(f.action.label) + "</button>" : "") + "</div>" +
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
    return '<span translate="no"><span class="scheme">' + esc(scheme) + '</span><span class="sub">' + esc(sub) + '</span><span class="reg">' + esc(p.reg) + '</span><span class="path">' + esc(path) + "</span></span>" +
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

  let runId = 0;
  async function run(raw) {
    SS.event("tool-link-check", true);
    const myRun = ++runId;
    const out = $("lc-result");
    const a = analyse(raw);
    out.hidden = false;
    const fbox = $("findings");
    fbox.innerHTML = "";
    if (a.error) {
      $("g-num").textContent = "?";
      $("verdict").textContent = "Cannot check that";
      $("verdict").style.color = "var(--amber)";
      $("verdict-sub").innerHTML = esc(a.error) + (a.suggestMessage ? ' <button type="button" class="btn btn-ghost btn-sm" id="to-msg" style="margin-left:6px">' + SS.icon("message") + "Open the Message tab</button>" : "");
      const tm = $("to-msg");
      if (tm) tm.onclick = () => { if (window.ScamTabs) { $("msg-input").value = raw; window.ScamTabs.show("message"); document.getElementById("msg-form").requestSubmit(); } };
      setGauge(0); $("g-num").textContent = "?"; $("g-num").style.color = "var(--amber)"; $("verdict").textContent = "Cannot check that"; $("verdict").style.color = "var(--amber)";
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
    await liveChecks(a, (level, title, text, pts) => { if (myRun !== runId) return; if (a.redirect && pts < 0) pts = 0; all.push({ level, title, text, pts }); score += pts; draw(); });
    if (myRun !== runId) return;
    btn.disabled = false;
    $("live-status").innerHTML = SS.icon("checkCircle").replace("<svg", '<svg style="width:14px;height:14px;display:inline;vertical-align:-2px;margin-right:6px;color:var(--green)"') + "Scan complete. Checked " + all.length + " signals.";
    if (!all.some((f) => f.level !== "info")) draw();
  }

  window.LinkCheck = { analyse, run, scoreColor, BRANDS, splitHost, GOV_RE };

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("lc-form")) return;
    $("findings").addEventListener("click", (e) => {
      const b = e.target.closest(".finding-act");
      if (!b) return;
      $("lc-input").value = b.dataset.url;
      run(b.dataset.url);
    });
    $("lc-form").addEventListener("submit", (e) => { e.preventDefault(); const v = $("lc-input").value; if (v.trim()) run(v); });
    document.querySelectorAll("[data-ex]").forEach((b) => b.addEventListener("click", () => { $("lc-input").value = b.dataset.ex; run(b.dataset.ex); }));
    const q = new URLSearchParams(location.search).get("url");
    if (q) { $("lc-input").value = q; run(q); }
  });
})();
