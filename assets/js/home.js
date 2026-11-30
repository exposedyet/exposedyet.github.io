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
    if (cls) {
      const kv = el.closest(".kv");
      kv.classList.remove("good", "warn", "bad");
      kv.classList.add(cls);
    }
  }
  function flagImg(cc, w) {
    if (!cc || !/^[a-z]{2}$/i.test(cc)) return "";
    const c = cc.toLowerCase();
    w = w || 20;
    return '<img class="flag-img" src="https://flagcdn.com/w40/' + c + '.png" width="' + w + '" height="' + Math.round(w * 0.75) + '" alt="" loading="lazy">';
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

  // ---------- Map ----------
  function showMap(lat, lon) {
    if (typeof L === "undefined" || !isFinite(lat) || !isFinite(lon)) { $("map").innerHTML = '<div style="display:grid;place-items:center;height:100%;color:var(--dim)">Map unavailable</div>'; return; }
    const map = L.map("map", { zoomControl: true, attributionControl: true, scrollWheelZoom: false }).setView([lat, lon], 4);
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
    $("x-list").innerHTML = items.slice().sort((a, b) => order[a.level] - order[b.level] || b.pts - a.pts).map((i, k) =>
      '<div class="finding ' + i.level + '" style="animation-delay:' + k * 60 + 'ms"><div class="fi">' + SS.icon(i.level === "good" ? "checkCircle" : i.level === "bad" ? "xCircle" : "alert") + "</div><div><h4>" + esc(i.title) + "</h4><p>" + i.text + "</p>" +
      (i.fix && i.level !== "good" ? '<div class="fix"><b>Fix:</b> ' + i.fix + "</div>" : "") + '</div><div class="pts">' + (i.pts ? "+" + i.pts : "") + "</div></div>"
    ).join("");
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

  // ---------- Run ----------
  // ---------- Example data mode (?demo=1): no lookups, safe to show friends ----------
  const DEMO = new URLSearchParams(location.search).has("demo");
  if (DEMO) {
    const DEMO_INFO = { ip: "203.0.113.42", city: "Sydney", region: "New South Wales", country: "Australia", cc: "AU", lat: -33.87, lon: 151.21, isp: "Example Broadband Pty Ltd", org: "Example Broadband", asn: "AS64500", tz: browserTZ };
    lookupIP = async () => DEMO_INFO;
    webrtcIPs = async () => [];
    detectBlocker = async () => false;
    reverseDNS = async () => "203-0-113-42.example-broadband.net";
  }
  function demoUi() {
    const a = $("demo-link");
    if (!a) return;
    if (DEMO) {
      a.textContent = SS.tr("Show my real data");
      a.href = location.pathname + "#scan";
      const t = document.createElement("div");
      t.className = "demo-banner";
      t.innerHTML = SS.icon("info") + "<span>" + SS.tr("You are viewing example data. Nothing here is about you.") + "</span>";
      $("scan").insertBefore(t, $("scan").children[1]);
    }
  }

  async function run() {
    SS.event("tool-exposure-scan", true);
    demoUi();
    deviceInfo();
    const gpu = gpuName();
    const canvas = canvasData();
    const fpPromise = fingerprint(gpu, canvas).then((id) => { $("fp-id").textContent = id; });
    const [info, rtc, blocked] = await Promise.all([lookupIP(), webrtcIPs(), detectBlocker()]);
    const items = [];
    let dc = false, leak = false;

    if (!info) {
      $("ip").textContent = "Hidden";
      $("ip-sub").innerHTML = "We could not look up your IP. An ad blocker or privacy extension may be blocking it. That is a good sign for your privacy.";
      ["v-city", "v-country", "v-isp", "v-asn", "v-coords", "v-vpn", "v-tz", "v-host"].forEach((id) => setV(id, "Blocked"));
      showMap(NaN, NaN);
      items.push({ level: "good", pts: 0, title: "Your IP lookup was blocked", text: "A privacy tool stopped us looking up your IP location. Most websites will still see your IP address itself." });
    } else {
      $("ip").textContent = info.ip;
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
      const tzMismatch = info.tz && browserTZ !== "Unknown" && info.tz !== browserTZ;
      if (dc) setV("v-vpn", "Likely VPN or proxy", "good");
      else if (tzMismatch) setV("v-vpn", "Possibly (time zones differ)", "warn");
      else setV("v-vpn", "Not detected: real IP visible", "warn");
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

      // exposure items from network data
      const place = esc([info.city, info.country].filter(Boolean).join(", "));
      if (dc && !tzMismatch) items.push({ level: "good", pts: 0, title: "Your real IP address looks hidden", text: "Your connection appears to come from a VPN, proxy or hosting network, so websites see that instead of your home connection." });
      else if (dc || tzMismatch) items.push({ level: "warn", pts: 10, title: "You may be using a VPN, but clues remain", text: "Your device time zone does not match where your IP address appears to be. Websites can use this mismatch to spot VPN users.", fix: "This is normal with a VPN. Choose a VPN server in your own country if you want it to look less obvious." });
      else items.push({ level: "bad", pts: 25, title: "Your real IP address and provider are visible", text: "Every site can see <b>" + esc(info.ip) + "</b> and that you use <b>" + esc(info.isp || "your provider") + "</b>.", fix: "Use a reputable VPN when you want to hide this. Proton VPN has a good free plan." });
      if (!dc && info.city) items.push({ level: "warn", pts: 10, title: "Your approximate location is visible", text: "Your IP address places you around <b>" + place + "</b>.", fix: "A VPN shows the VPN server's location instead of yours." });
      if (leak) items.push({ level: "bad", pts: 20, title: "WebRTC is leaking your real IP", text: "Even with a VPN, your browser revealed another IP address through WebRTC.", fix: "Turn on WebRTC leak protection in your VPN app, or in uBlock Origin settings tick \"Prevent WebRTC from leaking local IP addresses\"." });

      // reverse DNS (not blocking the main results)
      const host = await reverseDNS(info.ip);
      if (host === undefined) setV("v-host", "Lookup unavailable");
      else if (host === null) setV("v-host", "None (not revealing)", "good");
      else {
        setV("v-host", esc(host), dc ? null : "warn");
        if (!dc) items.push({ level: "warn", pts: 5, title: "Your connection has a public hostname", text: "Your IP address resolves to <b>" + esc(host) + "</b>, which can reveal your provider, region or connection type.", fix: "Nothing to fix yourself; a VPN hides it." });
      }
    }
    if (!info) {
      if (rtc && rtc.length) setV("v-webrtc", "Visible: " + esc(rtc[0]), "warn");
      else setV("v-webrtc", rtc === null ? "WebRTC disabled (safe)" : "No leak detected", "good");
    }

    // blocker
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

    await fpPromise;
    renderExposure(items);
    scanDone(!!info);
  }

  document.addEventListener("DOMContentLoaded", run);
})();
