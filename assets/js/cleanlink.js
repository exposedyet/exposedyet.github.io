/* ExposedYet: Clean link tool. Strips tracking parameters and unwraps redirect links, locally. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = (s) => SS.tr(s);
  const esc = SS.esc;

  // exact parameter names → what they are
  const EXACT = {
    fbclid: "Facebook click ID", gclid: "Google Ads click ID", gclsrc: "Google Ads click ID", dclid: "Google Ads click ID", gbraid: "Google Ads click ID", wbraid: "Google Ads click ID", gad_source: "Google Ads click ID", srsltid: "Google Shopping click ID",
    msclkid: "Microsoft Ads click ID", yclid: "Yandex Ads click ID", twclid: "X (Twitter) click ID", ttclid: "TikTok click ID", li_fat_id: "LinkedIn click ID", epik: "Pinterest click ID", sccid: "Snapchat click ID", rdt_cid: "Reddit click ID",
    igshid: "Instagram share ID", igsh: "Instagram share ID", si: "Share tracking ID", ref_src: "Share source tag", ref_url: "Share source tag", s: "Share tracking ID", t: "Share tracking ID", feature: "Share source tag", share_id: "Share tracking ID", sharer: "Share tracking ID",
    mc_cid: "Mailchimp email tracking", mc_eid: "Mailchimp email tracking", _hsenc: "HubSpot email tracking", _hsmi: "HubSpot email tracking", __hstc: "HubSpot tracking", __hssc: "HubSpot tracking", __hsfp: "HubSpot tracking", hsctatracking: "HubSpot tracking", mkt_tok: "Marketo email tracking", vero_id: "Email tracking", vero_conv: "Email tracking", oly_anon_id: "Email tracking", oly_enc_id: "Email tracking", rb_clickid: "Email tracking", wickedid: "Ad tracking", ml_subscriber: "MailerLite email tracking", ml_subscriber_hash: "MailerLite email tracking", ck_subscriber_id: "Email tracking", _kx: "Klaviyo email tracking", sc_cid: "Ad tracking",
    _ga: "Google Analytics ID", _gl: "Google Analytics ID", cmpid: "Campaign tag", campaign_id: "Campaign tag", ad_id: "Ad tracking", adset_id: "Ad tracking", s_cid: "Campaign tag", s_kwcid: "Ad keyword tracking", ef_id: "Ad tracking", spm: "Shop tracking ID", scm: "Shop tracking ID", trk: "Tracking tag", trkcampaign: "Campaign tag", trackingid: "Tracking tag", irclickid: "Affiliate tracking", irgwc: "Affiliate tracking", clickid: "Affiliate tracking", affid: "Affiliate tracking",
    pd_rd_w: "Amazon tracking", pd_rd_r: "Amazon tracking", pd_rd_wg: "Amazon tracking", pd_rd_i: "Amazon tracking", pf_rd_p: "Amazon tracking", pf_rd_r: "Amazon tracking", pf_rd_s: "Amazon tracking", pf_rd_t: "Amazon tracking", pf_rd_i: "Amazon tracking", pf_rd_m: "Amazon tracking", content_id: "Amazon tracking", "content-id": "Amazon tracking", crid: "Amazon tracking", sprefix: "Amazon tracking", qid: "Amazon tracking", sr: "Amazon tracking", dib: "Amazon tracking", dib_tag: "Amazon tracking", ref_: "Amazon tracking", _encoding: "Amazon tracking", psc: "Amazon tracking", linkcode: "Amazon tracking", linkid: "Amazon tracking",
  };
  // parameters that are only tracking on specific sites (they are real settings elsewhere)
  const SITE_ONLY = { s: /(^|\.)(twitter|x)\.com$/, t: /(^|\.)(twitter|x)\.com$/, si: /(^|\.)(youtube\.com|youtu\.be|spotify\.com)$/, feature: /(^|\.)(youtube\.com|youtu\.be)$/, qid: /amazon\./, sr: /amazon\./, crid: /amazon\./, sprefix: /amazon\./, dib: /amazon\./, dib_tag: /amazon\./, psc: /amazon\./, linkcode: /amazon\./, linkid: /amazon\./, content_id: /amazon\./, "content-id": /amazon\./, ref_: /amazon\./, _encoding: /amazon\./ };
  const PREFIX = [["utm_", "Campaign tag (UTM)"], ["pk_", "Matomo campaign tag"], ["mtm_", "Matomo campaign tag"], ["hsa_", "HubSpot ad tracking"], ["pd_rd_", "Amazon tracking"], ["pf_rd_", "Amazon tracking"], ["_bta_", "Email tracking"], ["oly_", "Email tracking"], ["ga_", "Google Analytics campaign tag"]];
  // parameters that may hold the real destination in a redirect link
  const REDIRECT_KEYS = ["url", "u", "q", "target", "dest", "destination", "redirect", "redirect_url", "redirect_uri", "link", "to", "out", "goto", "r", "l"];
  const KNOWN_REDIRECTORS = /(^|\.)(google\.[a-z.]+|l\.facebook\.com|lm\.facebook\.com|l\.instagram\.com|safelinks\.protection\.outlook\.com|youtube\.com|out\.reddit\.com|linkedin\.com|slack-redir\.net|steamcommunity\.com|vk\.com|t\.umblr\.com|href\.li|exit\.sc|away\.vk\.com|disq\.us|click\.linksynergy\.com|urldefense\.proofpoint\.com|urldefense\.com)$/;

  function parse(raw) {
    let s = String(raw || "").trim();
    if (!s) return null;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = "https://" + s;
    try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u : null; } catch (e) { return null; }
  }

  function reason(name, host) {
    const k = name.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(EXACT, k)) {
      if (SITE_ONLY[k] && !SITE_ONLY[k].test(host)) return null;
      return EXACT[k];
    }
    for (const [p, why] of PREFIX) if (k.startsWith(p)) return why;
    return null;
  }

  function unwrapOnce(u) {
    const host = u.hostname.toLowerCase();
    // Proofpoint v3: https://urldefense.com/v3/__https://real.site/path__;!!...
    const v3 = u.href.match(/urldefense\.com\/v3\/__(.+?)__;/);
    if (v3) { const n = parse(v3[1]); if (n) return n; }
    // Proofpoint v2: ?u=https-3A__real.site_path
    if (/urldefense\.proofpoint\.com$/.test(host) && u.searchParams.get("u")) {
      const d = u.searchParams.get("u").replace(/_/g, "/").replace(/-([0-9A-F]{2})/g, "%$1");
      try { const n = parse(decodeURIComponent(d)); if (n) return n; } catch (e) {}
    }
    // Google and YouTube only redirect from their /url and /redirect pages
    if (/(^|\.)google\.[a-z.]+$/.test(host) && u.pathname !== "/url") return null;
    if (/(^|\.)youtube\.com$/.test(host) && u.pathname !== "/redirect") return null;
    for (const k of REDIRECT_KEYS) {
      const v = u.searchParams.get(k);
      if (!v || !/^(https?:\/\/|https?%3A)/i.test(v)) continue;
      // only unwrap generic keys like "q" or "r" on known redirect services
      if (["q", "r", "l", "to", "out", "u", "link"].includes(k) && !KNOWN_REDIRECTORS.test(host)) continue;
      let val = v;
      try { if (/^https?%3A/i.test(val)) val = decodeURIComponent(val); } catch (e) {}
      const n = parse(val);
      if (n) return n;
    }
    return null;
  }

  function clean(raw) {
    let u = parse(raw);
    if (!u) return null;
    const hops = [];
    for (let i = 0; i < 5; i++) {
      const n = unwrapOnce(u);
      if (!n || n.href === u.href) break;
      hops.push(u.hostname);
      u = n;
    }
    const removed = [];
    const host = u.hostname.toLowerCase();
    [...u.searchParams.keys()].forEach((k) => {
      const why = reason(k, host);
      if (why) { removed.push([k, u.searchParams.get(k), why]); }
    });
    removed.forEach(([k]) => u.searchParams.delete(k));
    // Amazon puts tracking in the path: /dp/B00X/ref=sr_1_1
    if (/amazon\./.test(host)) {
      const m = u.pathname.match(/\/ref=[^/]*$/);
      if (m) { removed.push(["ref", m[0].slice(5), "Amazon tracking"]); u.pathname = u.pathname.slice(0, -m[0].length); }
    }
    // hash based tracking (e.g. #utm_source=...)
    if (/^#(utm_|xtor=)/i.test(u.hash)) { removed.push(["#", u.hash.slice(1), "Campaign tag"]); u.hash = ""; }
    let out = u.href;
    if (u.search === "" ) out = out.replace(/\?(?=#|$)/, "");
    return { input: String(raw).trim(), out, removed, hops };
  }

  function render(r) {
    SS.event("tool-clean-link", true);
    const box = $("cl-result");
    box.hidden = false;
    if (!r) { box.innerHTML = '<div class="alert warn">' + SS.icon("alert") + "<div><h4>" + esc(T("That does not look like a web link")) + "</h4><p>" + esc(T("Paste a full link starting with http:// or https://")) + "</p></div></div>"; return; }
    const saved = r.input.length - r.out.length;
    let html = '<div class="card">';
    if (!r.removed.length && !r.hops.length) {
      html += '<div class="alert good">' + SS.icon("checkCircle") + "<div><h4>" + esc(T("No known tracking found")) + "</h4><p>" + esc(T("This link looks clean already.")) + "</p></div></div>";
    } else {
      html += '<div class="alert good">' + SS.icon("sparkles") + "<div><h4>" + esc(T("Link cleaned")) + "</h4><p>" +
        esc(T(r.removed.length === 1 ? "1 tracking item removed" : "{n} tracking items removed").replace("{n}", r.removed.length)) + (r.hops.length ? " · " + esc(T(r.hops.length === 1 ? "1 redirect unwrapped" : "{n} redirects unwrapped").replace("{n}", r.hops.length)) : "") +
        (saved > 0 ? " · " + esc(T("{n} characters shorter").replace("{n}", saved)) : "") + "</p></div></div>";
    }
    html += '<div class="clean-out" translate="no"><code id="cl-out">' + esc(r.out) + "</code></div>" +
      '<div class="tool-actions" style="margin-top:12px">' +
      '<button class="btn btn-primary btn-sm" type="button" id="cl-copy">' + SS.icon("copy") + esc(T("Copy clean link")) + "</button>" +
      '<button class="btn btn-ghost btn-sm" type="button" id="cl-check">' + SS.icon("radar") + esc(T("Check it for scams")) + "</button></div>";
    if (r.hops.length) {
      html += '<h4 class="clean-h">' + esc(T("Redirects unwrapped")) + '</h4><p class="muted" style="font-size:14px">' + esc(T("The link passed through these sites before reaching the real destination:")) + "</p>" +
        '<div class="clean-hops" translate="no">' + r.hops.map((h) => "<span>" + esc(h) + "</span>").join(SS.icon("arrow")) + SS.icon("arrow") + "<b>" + esc(new URL(r.out).hostname) + "</b></div>";
    }
    if (r.removed.length) {
      html += '<h4 class="clean-h">' + esc(T("What we removed")) + '</h4><div class="clean-list">' +
        r.removed.map(([k, v, why]) => '<div class="clean-row"><code translate="no">' + esc(k === "#" ? "#" : k) + '</code><span class="clean-val" translate="no">' + esc(String(v).slice(0, 60)) + (String(v).length > 60 ? "…" : "") + "</span><span class=\"badge\">" + esc(T(why)) + "</span></div>").join("") + "</div>";
    }
    html += "</div>";
    box.innerHTML = html;
    $("cl-copy").addEventListener("click", () => SS.copyText(r.out));
    $("cl-check").addEventListener("click", () => {
      window.ScamTabs.show("link");
      $("lc-input").value = r.out;
      window.LinkCheck.run(r.out);
      document.querySelector(".tabs").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const EXAMPLE = "https://www.google.com/url?q=https://shop.example.com/sneakers/air-runner?colour%3Dblue%26utm_source%3Dnewsletter%26utm_medium%3Demail%26utm_campaign%3Dblack_friday%26fbclid%3DIwAR2xY8kq%26mc_eid%3D5f2a91c&sa=D";

  document.addEventListener("DOMContentLoaded", () => {
    const f = $("cl-form");
    if (!f) return;
    f.addEventListener("submit", (e) => { e.preventDefault(); render(clean($("cl-input").value)); });
    $("cl-example").addEventListener("click", () => { $("cl-input").value = EXAMPLE; render(clean(EXAMPLE)); });
  });
  window.CleanLink = { clean };
})();
