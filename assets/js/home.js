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
    return '<img class="flag-img" src="https://flagcdn.com/w40/' + c + '.png" width="' + w + '" height="' + Math.round(w * 0.75) + '" alt="" loading="lazy" onerror="this.remove()">';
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
  async function lookupIP() {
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
  function webrtcIPs() {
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

  // ---------- Run ----------
  async function run() {
    deviceInfo();
    const [info, rtc] = await Promise.all([lookupIP(), webrtcIPs()]);

    if (!info) {
      $("ip").textContent = "Hidden";
      $("ip-sub").innerHTML = "We could not look up your IP. An ad blocker or privacy extension may be blocking it. That is a good sign for your privacy.";
      ["v-city", "v-country", "v-isp", "v-asn", "v-coords", "v-vpn", "v-tz"].forEach((id) => setV(id, "Blocked"));
      showMap(NaN, NaN);
    } else {
      $("ip").textContent = info.ip;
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
      const dc = looksLikeDatacenter(info);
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
        else if (sameFamily.length && dc) setV("v-webrtc", "LEAK: real IP " + esc(sameFamily[0]), "bad");
        else setV("v-webrtc", "Also visible: " + esc(other[0]), dc ? "bad" : "warn");
      }
    }
    if (!info) {
      if (rtc && rtc.length) setV("v-webrtc", "Visible: " + esc(rtc[0]), "warn");
      else setV("v-webrtc", rtc === null ? "WebRTC disabled (safe)" : "No leak detected", "good");
    }
    scanDone(!!info);
  }

  document.addEventListener("DOMContentLoaded", run);
})();
