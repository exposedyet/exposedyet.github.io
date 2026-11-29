/* Interactive security checklist with score saved in localStorage */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const KEY = "exposedyet-checklist-v1";

  // weight: 3 = high priority, 2 = medium, 1 = nice to have
  const CATS = [
    { id: "dev", title: "Devices & updates", icon: "refresh", color: "c-cyan", items: [
      { id: "os", w: 3, t: "Automatic updates are on for my computer", s: "Windows, macOS or Linux",
        how: "<b>Windows 11:</b> Start → Settings → Windows Update → turn on \"Get the latest updates as soon as they're available\" and click Check for updates.<br><b>Mac:</b> Apple menu → System Settings → General → Software Update → Automatic Updates → turn everything on.<br>Restart when asked. Updates fix security holes hackers actively use." },
      { id: "phone", w: 3, t: "Automatic updates are on for my phone", s: "iPhone or Android",
        how: "<b>iPhone:</b> Settings → General → Software Update → Automatic Updates → turn on all options.<br><b>Android:</b> Settings → System → Software update (or Security &amp; privacy → Updates). Also open Google Play → profile → Settings → Network preferences → Auto update apps.<br>If your phone no longer gets updates (usually 5+ years old), consider replacing it." },
      { id: "apps", w: 2, t: "My browser and apps update automatically", s: "Chrome, Edge, Firefox, Office and others",
        how: "Browsers update themselves but need a restart. In Chrome: menu ⋮ → Help → About Google Chrome. Turn on auto updates in the App Store (iPhone Settings → App Store → App Updates) and Google Play. Uninstall apps you no longer use." },
      { id: "av", w: 2, t: "Antivirus protection is on", s: "The free built in one is enough for most people",
        how: "<b>Windows:</b> Microsoft Defender is built in and free. Check: Start → Windows Security → Virus &amp; threat protection should show green ticks.<br><b>Mac:</b> macOS includes XProtect automatically.<br>Avoid installing several antivirus programs at once, and never install one from a pop up." },
      { id: "lock", w: 3, t: "My devices have a screen lock", s: "PIN, password, fingerprint or face",
        how: "Use at least a 6 digit PIN (not 123456 or your birthday), plus fingerprint or face unlock for convenience. Set the screen to lock automatically after a short time." },
      { id: "find", w: 1, t: "Find My Device is turned on", s: "To locate or wipe a lost phone or laptop",
        how: "<b>iPhone/Mac:</b> Settings → your name → Find My → turn on Find My iPhone.<br><b>Android:</b> Settings → Google → Find My Device → on. Test it at google.com/android/find.<br><b>Windows:</b> Settings → Privacy &amp; security → Find my device." },
      { id: "encrypt", w: 1, t: "My laptop's disk is encrypted", s: "Protects your files if it is stolen",
        how: "<b>Windows:</b> Settings → Privacy &amp; security → Device encryption (or BitLocker on Pro editions).<br><b>Mac:</b> System Settings → Privacy &amp; Security → FileVault → Turn On.<br>Save the recovery key somewhere safe. Modern phones are encrypted automatically when you set a PIN." },
    ]},
    { id: "acc", title: "Accounts & passwords", icon: "key", color: "c-violet", items: [
      { id: "2fa-email", w: 3, t: "Two factor authentication on my main email", s: "Your email can reset every other password",
        how: "<b>Gmail:</b> myaccount.google.com → Security → 2-Step Verification. Better still, add a passkey.<br><b>Outlook/Microsoft:</b> account.microsoft.com → Security → Advanced security options.<br><b>Apple ID:</b> on by default; check Settings → your name → Sign-In &amp; Security.<br>Prefer an authenticator app (Google Authenticator, Microsoft Authenticator, 2FAS, Aegis) or a passkey over text message codes." },
      { id: "2fa-bank", w: 3, t: "Two factor on banking, shopping and social media", s: "Bank, PayPal, Amazon, Facebook, Instagram, WhatsApp",
        how: "Look under Settings → Security or Privacy in each app. For WhatsApp: Settings → Account → Two-step verification → set a PIN. This stops people hijacking your account even with your SMS code." },
      { id: "manager", w: 3, t: "I use a password manager", s: "Bitwarden (free), Proton Pass, 1Password, or your browser's",
        how: "1. Install <b>Bitwarden</b> (free) on your phone and as a browser extension.<br>2. Create one long master passphrase you will remember (use our <a href='passwords.html'>passphrase generator</a>).<br>3. Import passwords already saved in your browser.<br>4. Let it generate new passwords as you log in to sites." },
      { id: "unique", w: 3, t: "Every important account has a unique password", s: "Never reuse your email password anywhere",
        how: "Start with the most important: email, bank, PayPal, Amazon, Apple/Google, social media. Change any password you have used on more than one site. Check them with our <a href='passwords.html#checker'>crack time tester</a>." },
      { id: "breach", w: 2, t: "I checked my email for data breaches", s: "And changed passwords on breached sites",
        how: "Check at <a href='https://haveibeenpwned.com' target='_blank' rel='noopener'>haveibeenpwned.com</a> and sign up for free alerts. For each breached site, change the password and turn on 2FA. See our <a href='footprint.html'>footprint page</a>." },
      { id: "recovery", w: 2, t: "Recovery options are up to date", s: "Backup phone number, recovery email, backup codes",
        how: "Make sure your email account has a current recovery phone and email. Save 2FA backup codes in your password manager or print them and keep them somewhere safe." },
      { id: "passkey", w: 1, t: "I use passkeys where available", s: "Phishing proof logins with your fingerprint or face",
        how: "Google, Apple, Microsoft, Amazon, PayPal, WhatsApp and many others support passkeys. Look for \"Passkeys\" in the account's security settings. They cannot be phished because they only work on the real website." },
    ]},
    { id: "net", title: "Home network & browsing", icon: "wifi", color: "c-green", items: [
      { id: "router-pw", w: 2, t: "I changed my router's admin password", s: "The password for the router settings page, not the Wi Fi",
        how: "The address is usually on a sticker under the router (often 192.168.1.1 or 192.168.0.1). Log in with the default details, then change the admin password. Many newer routers already use a unique password: check the sticker." },
      { id: "wifi", w: 2, t: "My Wi Fi uses WPA2 or WPA3 with a strong password", s: "Never WEP or open",
        how: "In the router settings, find Wireless or Wi Fi security. Choose WPA3 or WPA2 (AES). Use a long password; a passphrase of 4+ words is great." },
      { id: "fw", w: 2, t: "My router firmware is up to date", s: "Or it updates automatically",
        how: "In the router settings look for Firmware, Administration or System update. Turn on automatic updates if available. If your router is from your internet provider, it usually updates itself. Very old routers that no longer get updates should be replaced." },
      { id: "blocker", w: 1, t: "I use an ad and tracker blocker", s: "uBlock Origin, Brave or Firefox protections",
        how: "Install <b>uBlock Origin</b> in Firefox or Edge, or use the Brave browser. Malicious ads are a common way to spread malware." },
      { id: "dns", w: 1, t: "I use a protective DNS", s: "Blocks known malware and phishing sites for free",
        how: "Set your device or router DNS to <b>Cloudflare 1.1.1.2</b> (malware blocking) or <b>Quad9 9.9.9.9</b>. On Android: Settings → Network → Private DNS → enter <b>security.cloudflare-dns.com</b> or <b>dns.quad9.net</b>." },
      { id: "public", w: 1, t: "I am careful on public Wi Fi", s: "Use mobile data or a trusted VPN for banking",
        how: "Avoid logging in to banking on free café or airport Wi Fi without a VPN. Turn off \"auto join\" for open networks. Watch for fake networks with names similar to the real one." },
    ]},
    { id: "data", title: "Backups & privacy", icon: "save", color: "c-amber", items: [
      { id: "backup", w: 3, t: "My photos and documents are backed up", s: "Cloud backup, external drive, or both",
        how: "<b>iPhone:</b> Settings → your name → iCloud → iCloud Backup and Photos.<br><b>Android:</b> Settings → Google → Backup, plus Google Photos.<br><b>Computer:</b> OneDrive, iCloud Drive or Google Drive, plus an occasional copy to an external drive you unplug afterwards (ransomware cannot reach it)." },
      { id: "restore", w: 1, t: "I tested restoring a file from my backup", s: "A backup you cannot restore is not a backup",
        how: "Pick a random file and try to restore it from your cloud or drive. It takes five minutes and saves heartbreak." },
      { id: "perms", w: 2, t: "I reviewed app permissions on my phone", s: "Location, microphone, camera, contacts",
        how: "<b>iPhone:</b> Settings → Privacy &amp; Security → check Location Services, Microphone, Camera.<br><b>Android:</b> Settings → Security &amp; privacy → Privacy → Permission manager.<br>Set location to \"While using\" and remove access apps do not need." },
      { id: "social", w: 1, t: "My social media profiles are private or limited", s: "Fewer details for scammers to use",
        how: "Hide your birthday, phone number, email, school and home town. Scammers use these to guess security questions and craft convincing messages." },
      { id: "sim", w: 2, t: "I set a SIM PIN or port out protection", s: "Stops SIM swap attacks on your phone number",
        how: "Ask your mobile provider about a port out PIN or SIM swap protection. You can also set a SIM PIN: iPhone Settings → Mobile Data → SIM PIN; Android Settings → Security → SIM card lock." },
    ]},
    { id: "habits", title: "Smart habits", icon: "shieldCheck", color: "c-pink", items: [
      { id: "verify", w: 3, t: "I never use links in unexpected messages", s: "I go to the official app or site myself",
        how: "When a message says there is a problem with your account, parcel or payment, close it and open the official app or type the website address yourself. Practise with our <a href='phishing.html#quiz'>scam quiz</a>." },
      { id: "codes", w: 3, t: "I never share verification codes", s: "With anyone, even \"the bank\"",
        how: "A one time code is the key to your account. Banks, delivery companies and tech support never ask for it. Anyone asking is a scammer. Hang up." },
      { id: "official", w: 2, t: "I only install apps from official stores", s: "No cracked software or random APKs",
        how: "Use the App Store, Google Play, Microsoft Store or the developer's real website. Pirated software and game cheats are a leading source of password stealing malware." },
      { id: "family", w: 1, t: "I talked to family about scams", s: "Agree a family safe word for emergencies",
        how: "Agree a secret word to confirm identity in an emergency call or message, which protects against AI voice cloning and \"Hi Mum\" scams. Share this site with older relatives." },
    ]},
  ];

  let state = SS.store(KEY) || {};
  const totalW = CATS.reduce((s, c) => s + c.items.reduce((a, i) => a + i.w, 0), 0);
  const RC = 2 * Math.PI * 86;

  function render() {
    $("cats").innerHTML = CATS.map((c) =>
      '<div class="card check-cat reveal in" data-cat="' + c.id + '"><div class="check-cat-head"><div class="icon-badge ' + c.color + '">' + SS.icon(c.icon) + "</div><h3>" + c.title + '</h3><span class="cnt" id="cnt-' + c.id + '"></span></div>' +
      c.items.map((it) =>
        '<div class="check-item' + (state[it.id] ? " done" : "") + '" data-id="' + it.id + '">' +
        '<div class="check-row" role="checkbox" tabindex="0" aria-checked="' + (state[it.id] ? "true" : "false") + '"><span class="cbox">' + SS.icon("check") + '</span><div><div class="check-title">' + it.t +
        (it.w === 3 ? '<span class="prio high">Top priority</span>' : it.w === 2 ? '<span class="prio med">Important</span>' : "") + '</div><div class="check-sub">' + it.s + "</div></div>" +
        '<button class="how-btn" type="button">How?</button></div><div class="how">' + it.how + "</div></div>"
      ).join("") + "</div>"
    ).join("");
    document.querySelectorAll(".check-item").forEach((el) => {
      const row = el.querySelector(".check-row");
      const toggle = () => {
        const id = el.dataset.id;
        state[id] = !state[id];
        el.classList.toggle("done", state[id]);
        row.setAttribute("aria-checked", state[id] ? "true" : "false");
        SS.store(KEY, state);
        update();
      };
      row.addEventListener("click", (e) => { if (!e.target.closest(".how-btn")) toggle(); });
      row.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); } });
      el.querySelector(".how-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        const h = el.querySelector(".how");
        const open = h.classList.toggle("open");
        e.target.textContent = open ? "Hide" : "How?";
      });
    });
    update();
  }

  function update() {
    let got = 0;
    const bars = [];
    CATS.forEach((c) => {
      const tw = c.items.reduce((a, i) => a + i.w, 0);
      const gw = c.items.reduce((a, i) => a + (state[i.id] ? i.w : 0), 0);
      const done = c.items.filter((i) => state[i.id]).length;
      got += gw;
      $("cnt-" + c.id).textContent = done + "/" + c.items.length;
      const pct = Math.round((gw / tw) * 100);
      bars.push('<div class="row"><div class="top"><span>' + c.title + "</span><span>" + pct + '%</span></div><div class="bar"><i style="width:' + pct + "%;background:" + color(pct) + '"></i></div></div>');
    });
    const score = Math.round((got / totalW) * 100);
    $("score-n").textContent = score;
    $("score-n").style.color = color(score);
    const rv = $("ring-val");
    rv.style.strokeDashoffset = RC * (1 - score / 100);
    rv.style.stroke = color(score);
    $("cat-bars").innerHTML = bars.join("");
    const [g, sub] = score >= 90 ? ["Fortress 🏰", "Outstanding. You are safer than almost everyone online."]
      : score >= 70 ? ["Well protected 🛡️", "Great work. Finish the remaining top priority items."]
      : score >= 40 ? ["Getting there ⚡", "Good start. Focus on items marked Top priority."]
      : score > 0 ? ["At risk ⚠️", "Start with updates, two factor authentication and a password manager."]
      : ["Let's get started", "Tick the steps you have already done."];
    $("grade").textContent = g;
    $("grade").style.color = score ? color(score) : "";
    $("grade-sub").textContent = sub;
  }
  function color(p) { return p >= 90 ? "var(--green)" : p >= 70 ? "var(--lime)" : p >= 40 ? "var(--amber)" : p > 0 ? "var(--red)" : "var(--dim)"; }

  document.addEventListener("DOMContentLoaded", () => {
    render();
    $("reset").addEventListener("click", () => { if (confirm(SS.tr("Clear all ticks?"))) { state = {}; SS.store(KEY, state); render(); } });
  });
})();
