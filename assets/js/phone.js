/* ExposedYet: "Is this phone number a scam?" Everything runs in the browser. Nothing is sent anywhere. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = (s, v) => SS.tr(s, v);
  const esc = SS.esc;

  // Country calling codes → ISO region (names come from the browser, in the page language)
  const CC = { 1: "US", 7: "RU", 20: "EG", 27: "ZA", 30: "GR", 31: "NL", 32: "BE", 33: "FR", 34: "ES", 36: "HU", 39: "IT", 40: "RO", 41: "CH", 43: "AT", 44: "GB", 45: "DK", 46: "SE", 47: "NO", 48: "PL", 49: "DE", 51: "PE", 52: "MX", 53: "CU", 54: "AR", 55: "BR", 56: "CL", 57: "CO", 58: "VE", 60: "MY", 61: "AU", 62: "ID", 63: "PH", 64: "NZ", 65: "SG", 66: "TH", 81: "JP", 82: "KR", 84: "VN", 86: "CN", 90: "TR", 91: "IN", 92: "PK", 93: "AF", 94: "LK", 95: "MM", 98: "IR",
    211: "SS", 212: "MA", 213: "DZ", 216: "TN", 218: "LY", 220: "GM", 221: "SN", 222: "MR", 223: "ML", 224: "GN", 225: "CI", 226: "BF", 227: "NE", 228: "TG", 229: "BJ", 230: "MU", 231: "LR", 232: "SL", 233: "GH", 234: "NG", 235: "TD", 236: "CF", 237: "CM", 238: "CV", 239: "ST", 240: "GQ", 241: "GA", 242: "CG", 243: "CD", 244: "AO", 245: "GW", 248: "SC", 249: "SD", 250: "RW", 251: "ET", 252: "SO", 253: "DJ", 254: "KE", 255: "TZ", 256: "UG", 257: "BI", 258: "MZ", 260: "ZM", 261: "MG", 262: "RE", 263: "ZW", 264: "NA", 265: "MW", 266: "LS", 267: "BW", 268: "SZ", 269: "KM", 290: "SH", 291: "ER", 297: "AW", 298: "FO", 299: "GL",
    350: "GI", 351: "PT", 352: "LU", 353: "IE", 354: "IS", 355: "AL", 356: "MT", 357: "CY", 358: "FI", 359: "BG", 370: "LT", 371: "LV", 372: "EE", 373: "MD", 374: "AM", 375: "BY", 376: "AD", 377: "MC", 378: "SM", 380: "UA", 381: "RS", 382: "ME", 383: "XK", 385: "HR", 386: "SI", 387: "BA", 389: "MK", 420: "CZ", 421: "SK", 423: "LI",
    500: "FK", 501: "BZ", 502: "GT", 503: "SV", 504: "HN", 505: "NI", 506: "CR", 507: "PA", 508: "PM", 509: "HT", 590: "GP", 591: "BO", 592: "GY", 593: "EC", 594: "GF", 595: "PY", 596: "MQ", 597: "SR", 598: "UY", 599: "CW",
    670: "TL", 672: "NF", 673: "BN", 674: "NR", 675: "PG", 676: "TO", 677: "SB", 678: "VU", 679: "FJ", 680: "PW", 681: "WF", 682: "CK", 683: "NU", 685: "WS", 686: "KI", 687: "NC", 688: "TV", 689: "PF", 690: "TK", 691: "FM", 692: "MH",
    850: "KP", 852: "HK", 853: "MO", 855: "KH", 856: "LA", 870: "*SAT", 880: "BD", 881: "*SAT", 882: "*NET", 883: "*NET", 886: "TW",
    960: "MV", 961: "LB", 962: "JO", 963: "SY", 964: "IQ", 965: "KW", 966: "SA", 967: "YE", 968: "OM", 970: "PS", 971: "AE", 972: "IL", 973: "BH", 974: "QA", 975: "BT", 976: "MN", 977: "NP", 979: "*PREM", 992: "TJ", 993: "TM", 994: "AZ", 995: "GE", 996: "KG", 998: "UZ" };
  // Codes frequently reported in "missed call" (wangiri) scams
  const WANGIRI = ["222", "225", "232", "233", "234", "236", "241", "242", "243", "252", "216", "882", "883", "881"];
  // +1 area codes that are NOT in the USA
  const NANP_CA = "204 226 236 249 250 257 263 289 306 343 354 365 367 368 382 403 416 418 428 431 437 438 450 460 468 474 506 514 519 548 579 581 584 587 604 613 639 647 672 683 705 709 742 753 778 780 782 807 819 825 867 873 879 902 905".split(" ");
  const NANP_CARIB = { 242: "BS", 246: "BB", 264: "AI", 268: "AG", 284: "VG", 345: "KY", 441: "BM", 473: "GD", 649: "TC", 658: "JM", 664: "MS", 721: "SX", 758: "LC", 767: "DM", 784: "VC", 809: "DO", 829: "DO", 849: "DO", 868: "TT", 869: "KN", 876: "JM" };
  const NANP_US_TERR = { 340: "VI", 670: "MP", 671: "GU", 684: "AS", 787: "PR", 939: "PR" };
  const TOLLFREE_US = ["800", "833", "844", "855", "866", "877", "888"];

  function homeCountry() {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (/^Australia\//.test(tz)) return "AU";
    if (/^Europe\/(Rome|Vatican|San_Marino)$/.test(tz)) return "IT";
    if (/^Europe\/(London|Belfast)$/.test(tz)) return "GB";
    if (/^Pacific\/(Auckland|Chatham)$/.test(tz)) return "NZ";
    if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton)$/.test(tz)) return "CA";
    if (/^America\/|^US\//.test(tz)) return "US";
    return SS.lang === "it" ? "IT" : "AU";
  }
  const HOME_CC = { AU: "61", IT: "39", GB: "44", NZ: "64", US: "1", CA: "1" };

  function regionName(code) {
    try { return new Intl.DisplayNames([SS.locale || navigator.language || "en"], { type: "region" }).of(code) || code; } catch (e) { return code; }
  }
  function flag(code) {
    return /^[A-Z]{2}$/.test(code) && code !== "XK" ? '<img class="ph-flag" src="https://flagcdn.com/w40/' + code.toLowerCase() + '.png" alt="" width="28" height="21" loading="lazy">' : "";
  }

  // Returns { cc, nsn, intl:boolean } or { error }
  function parse(raw, home) {
    let s = String(raw || "").trim();
    if (!s) return { error: "empty" };
    if (/[a-z]{3,}/i.test(s.replace(/^tel:/i, ""))) return { error: "letters", text: s };
    s = s.replace(/^tel:/i, "");
    let intl = false;
    if (/^\s*\+/.test(s)) { intl = true; s = s.replace(/^\s*\+/, ""); }
    s = s.replace(/[^\d]/g, "");
    if (!intl && /^00/.test(s)) { intl = true; s = s.slice(2); }
    else if (!intl && (home === "US" || home === "CA") && /^011/.test(s)) { intl = true; s = s.slice(3); }
    if (s.length < 3) return { error: "short" };
    if (s.length > 15) return { error: "long" };
    if (intl) {
      for (const len of [3, 2, 1]) { const c = s.slice(0, len); if (CC[c]) return { cc: c, nsn: s.slice(len), intl: true }; }
      return { error: "unknown", digits: s };
    }
    const cc = HOME_CC[home] || "61";
    let nsn = s;
    if (cc === "1") { if (nsn.length === 11 && nsn[0] === "1") nsn = nsn.slice(1); }
    else if (cc !== "39") nsn = nsn.replace(/^0/, "");
    return { cc, nsn, intl: false };
  }

  function group(n) { return n.replace(/(\d{3})(?=\d{3,})/g, "$1 ").trim(); }

  // Number type and warnings
  function classify(p, home) {
    const { cc, nsn } = p;
    let region = CC[cc], type = "Phone number", level = "info";
    const warn = [];
    const add = (lvl, title, text, vars) => warn.push({ lvl, title, text, vars });
    if (region === "*SAT") { region = ""; type = "Satellite phone"; level = "bad"; add("bad", "Satellite number: very expensive to call", "Calls to satellite numbers can cost several dollars per minute. Scammers use them in missed call scams. Do not call back."); }
    else if (region === "*NET") { region = ""; type = "International network number"; level = "bad"; add("bad", "International network number: very expensive to call", "These numbers belong to global networks, not a country. They are rarely used by real people and are common in missed call scams. Do not call back."); }
    else if (region === "*PREM") { region = ""; type = "International premium number"; level = "bad"; add("bad", "International premium rate number", "Calling this number can be charged at a very high rate. Do not call back."); }
    else if (cc === "1") {
      const ac = nsn.slice(0, 3);
      if (NANP_CARIB[ac]) {
        region = NANP_CARIB[ac]; type = "Caribbean number (looks like a US number)"; level = "bad";
        add("bad", "This looks like a US number, but it is international", "Numbers with area code {ac} are in {country}. In the \"one ring\" scam, they call once and hang up, hoping you call back and pay international premium rates.", { ac, country: regionName(region) });
      } else if (NANP_US_TERR[ac]) { region = NANP_US_TERR[ac]; type = "US territory number"; }
      else if (NANP_CA.includes(ac)) { region = "CA"; type = "Canadian phone number"; }
      else if (TOLLFREE_US.includes(ac)) { region = "US"; type = "Toll free number (US and Canada)"; add("info", "Toll free numbers are easy to get", "Anyone can rent an 800 number in minutes, so it does not prove a real company. Scam \"support lines\" often use them."); }
      else if (ac === "900") { region = "US"; type = "Premium rate number"; level = "bad"; add("bad", "Premium rate number", "Calls to 900 numbers are charged at a high rate. Do not call back."); }
      else { region = "US"; type = "US phone number"; }
      if (nsn.length !== 10) add("warn", "Unusual length", "Numbers in the US and Canada have 10 digits after +1. This one has {n}.", { n: nsn.length });
    } else if (cc === "61") {
      if (/^4/.test(nsn)) type = "Australian mobile";
      else if (/^[2378]/.test(nsn)) type = "Australian landline";
      else if (/^1800/.test(nsn)) type = "Australian free call number (1800)";
      else if (/^13/.test(nsn)) type = "Australian business number (13 or 1300)";
      else if (/^19/.test(nsn)) { type = "Australian premium number (19)"; level = "bad"; add("bad", "Premium rate number", "Calls and texts to 19 numbers can cost a lot. Do not call or reply."); }
      else if (/^5/.test(nsn)) type = "Australian personal number (05)";
      if (/^[2-478]/.test(nsn) && nsn.length !== 9) add("warn", "Unusual length", "Australian phone and mobile numbers have 9 digits after +61 (or 10 starting with 0). This one does not.");
    } else if (cc === "39") {
      if (/^3/.test(nsn)) type = "Italian mobile";
      else if (/^0/.test(nsn)) type = "Italian landline";
      else if (/^80[03]/.test(nsn)) type = "Italian free call number (800 or 803)";
      else if (/^89/.test(nsn) || /^178/.test(nsn)) { type = "Italian premium number"; level = "bad"; add("bad", "Premium rate number", "Calls to numbers starting with 89 or 178 are charged at a high rate. Do not call back."); }
      else if (/^199/.test(nsn)) { type = "Italian shared cost number (199)"; add("warn", "This number can cost more than a normal call", "199 numbers are charged at a special rate."); }
      else if (/^4/.test(nsn)) type = "Italian service number";
    } else if (cc === "44") {
      if (/^70/.test(nsn)) { type = "UK personal number (070)"; level = "bad"; add("bad", "070 numbers look like mobiles but are not", "UK numbers starting 070 are \"personal numbers\" that forward calls anywhere in the world and can cost a lot. Scammers use them because they look like mobile numbers."); }
      else if (/^76/.test(nsn) && !/^7624/.test(nsn)) type = "UK pager number";
      else if (/^7/.test(nsn)) type = "UK mobile";
      else if (/^[12]/.test(nsn)) type = "UK landline";
      else if (/^3/.test(nsn)) type = "UK non geographic number (03)";
      else if (/^80[08]/.test(nsn)) type = "UK free call number";
      else if (/^8[47]/.test(nsn)) { type = "UK business rate number (084 or 087)"; add("warn", "This number can cost more than a normal call", "084 and 087 numbers include a service charge."); }
      else if (/^9/.test(nsn)) { type = "UK premium number (09)"; level = "bad"; add("bad", "Premium rate number", "Calls to 09 numbers are charged at a high rate. Do not call back."); }
    } else if (cc === "64") {
      if (/^2/.test(nsn)) type = "New Zealand mobile";
      else if (/^[34679]/.test(nsn)) type = "New Zealand landline";
      else if (/^(800|508)/.test(nsn)) type = "New Zealand free call number";
      else if (/^900/.test(nsn)) { type = "New Zealand premium number"; level = "bad"; add("bad", "Premium rate number", "Calls to 0900 numbers are charged at a high rate. Do not call back."); }
    }
    if (WANGIRI.includes(cc) && level !== "bad") { level = "bad"; add("bad", "Often used in missed call scams", "Numbers from this country code are frequently reported in \"missed call\" scams: one ring, then they hang up so you call back at a high international rate. If you do not know anyone there, do not call back."); }
    const homeCode = HOME_CC[home];
    if (region && homeCode && cc !== homeCode && !(cc === "1" && (home === "US" || home === "CA") && (region === "US" || region === "CA"))) {
      if (level === "info") level = "warn";
      add("warn", "International number", "This number is from another country. If you were not expecting a call or text from {country}, be careful and do not call back.", { country: regionName(region) });
    }
    if (/mobile/i.test(type)) add("info", "Companies rarely text from personal mobiles", "Banks, delivery companies and government agencies usually text from a short number or their name. A message from a regular mobile number that claims to be a company is a red flag.");
    return { region, type, level, warn };
  }

  function searchLinks(p) {
    const e164 = "+" + p.cc + p.nsn;
    const nat = (p.cc === "39" || p.cc === "1" ? "" : "0") + p.nsn;
    const g = (q) => "https://www.google.com/search?q=" + encodeURIComponent(q);
    const items = [
      ["Search the number on Google", g('"' + e164 + '" OR "' + nat + '" OR "' + group(nat) + '"'), "search"],
      ["Search for scam reports", g('"' + nat + '" OR "' + e164 + '" scam OR truffa OR fraud'), "alert"],
      ["Check community report sites", g('"' + nat + '" site:tellows.com OR site:tellows.it OR site:tellows.co.uk OR site:shouldianswer.com OR site:whocallsme.com OR site:who-called.co.uk'), "users"],
    ];
    return items.map(([l, u, ic]) => '<a class="btn btn-ghost btn-sm" href="' + esc(u) + '" target="_blank" rel="noopener">' + SS.icon(ic) + esc(T(l)) + "</a>").join("");
  }

  function render(raw) {
    SS.event("tool-phone-check", true);
    const box = $("pn-result");
    const home = $("pn-home").value;
    const p = parse(raw, home);
    box.hidden = false;
    if (p.error) {
      const msg = { empty: ["Enter a phone number", "Type or paste the number that called or texted you."],
        letters: ["That is a sender name, not a number", "Texts can show a name like \"AusPost\" or \"Poste\" instead of a number. Scammers can fake these names too, and their messages can even appear in the same thread as real ones. Never trust a link because of the sender name."],
        short: ["That number is too short", "Paste the full number, including the area code."],
        long: ["That number is too long", "Phone numbers have at most 15 digits. Check for extra digits."],
        unknown: ["Unknown country code", "We could not find this country code. Check the number, or search it on Google below."] }[p.error];
      box.innerHTML = '<div class="alert ' + (p.error === "letters" ? "warn" : "info") + '">' + SS.icon("info") + "<div><h4>" + esc(T(msg[0])) + "</h4><p>" + esc(T(msg[1])) + "</p></div></div>";
      return;
    }
    const c = classify(p, home);
    const e164 = "+" + p.cc + " " + group(p.nsn);
    const icon = c.level === "bad" ? "alert" : c.level === "warn" ? "shieldAlert" : "info";
    const verdict = c.level === "bad" ? "High risk: do not call back" : c.level === "warn" ? "Be careful with this number" : "No warning signs in the number itself";
    const sub = c.level === "bad" ? "This type of number is commonly used in scams or costs a lot to call."
      : c.level === "warn" ? "Not necessarily a scam, but there are reasons to be careful."
      : "That does not prove it is safe. Scammers often use normal numbers and can fake caller ID.";
    let html = '<div class="card ph-card ph-' + c.level + '">' +
      '<div class="ph-top">' + (flag(c.region) || '<span class="ph-ico">' + SS.icon("phoneCall") + "</span>") +
      '<div><div class="ph-num" translate="no">' + esc(e164) + '</div><div class="muted">' + esc(T(c.type)) + (c.region ? " · " + esc(regionName(c.region)) : "") + "</div></div></div>" +
      '<div class="alert ' + (c.level === "bad" ? "bad" : c.level === "warn" ? "warn" : "good") + '" style="margin-top:16px">' + SS.icon(icon) + "<div><h4>" + esc(T(verdict)) + "</h4><p>" + esc(T(sub)) + "</p></div></div>";
    if (c.warn.length) html += '<div class="findings">' + c.warn.map((w) => '<div class="finding ' + (w.lvl === "info" ? "good" : w.lvl) + '"><div class="fi">' + SS.icon(w.lvl === "bad" ? "xCircle" : w.lvl === "warn" ? "alert" : "info") + "</div><div><h4>" + esc(T(w.title)) + "</h4><p>" + esc(T(w.text, w.vars)) + "</p></div></div>").join("") + "</div>";
    html += '<div class="finding warn" style="margin-top:10px"><div class="fi">' + SS.icon("eyeOff") + "</div><div><h4>" + esc(T("Caller ID can be faked")) + "</h4><p>" + esc(T("Scammers can make any number appear on your screen, even your bank's real number. If someone calls about money or your accounts, hang up and call back on the number from the official website or the back of your card.")) + "</p></div></div>";
    html += '<h3 class="ph-h">' + SS.icon("search") + esc(T("See what others say about this number")) + '</h3><div class="search-buttons">' + searchLinks(p) + "</div></div>";
    box.innerHTML = html;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const f = $("pn-form");
    if (!f) return;
    const home = homeCountry();
    $("pn-home").value = home;
    f.addEventListener("submit", (e) => { e.preventDefault(); render($("pn-input").value); });
    $("pn-home").addEventListener("change", () => { if ($("pn-input").value.trim()) render($("pn-input").value); });
    document.querySelectorAll("[data-pn]").forEach((b) => b.addEventListener("click", () => { $("pn-input").value = b.dataset.pn; render(b.dataset.pn); }));
    const q = new URLSearchParams(location.search).get("n");
    if (q) { $("pn-input").value = q.slice(0, 40); render(q); }
  });
  window.PhoneCheck = { parse, classify, homeCountry, regionName };
})();
