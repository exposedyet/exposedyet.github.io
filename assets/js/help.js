/* ExposedYet: "I think I've been scammed" recovery planner. Runs fully in the browser. */
(function () {
  "use strict";
  const T = (s) => SS.tr(s);
  const esc = SS.esc;
  const NOW = 0, TODAY = 1, WEEK = 2;
  const WHEN = ["Do this now", "Later today", "This week"];

  // Each step: [id, when, title, text, optional links [[label, url]]]
  const S = {
    stopLink: [NOW, "Close the page and do not type anything else", "If you only clicked, most of the time nothing has happened yet. Do not enter details or download anything from that page."],
    checkLink: [TODAY, "Check the link or message with our free tools", "Paste the link or message into the Scam Checker to see the red flags, so you know what you are dealing with.", [["Open Scam Checker", "link-checker.html"]]],
    scanDevice: [TODAY, "Scan your device for malware", "If you downloaded or opened a file, run a full scan with Microsoft Defender (built into Windows) or Malwarebytes Free. On phones, delete any app you do not recognise.", [["Malwarebytes Free", "https://www.malwarebytes.com/mwb-download"]]],
    watchFollow: [WEEK, "Expect follow up messages", "Scammers often try again with a new story. Be extra careful with calls, texts and emails for the next few weeks."],

    changePw: [NOW, "Change that password from a fresh tab", "Go to the real website yourself (type the address, do not use the link) and change the password. Change it anywhere else you used the same one."],
    signOut: [NOW, "Sign out all other devices", "In the account security settings, sign out every session you do not recognise, so the scammer is kicked out."],
    turn2fa: [TODAY, "Turn on two factor authentication", "Even if a scammer has your password, they will not get in without the second step.", [["Which sites support 2FA", "https://2fa.directory"]]],
    checkRecovery: [TODAY, "Check recovery email, phone and forwarding rules", "Scammers add their own recovery email or phone, or set up rules that forward your emails to them. Remove anything that is not yours."],
    checkBreach: [WEEK, "Check if your email is in known data breaches", "This shows which other accounts may also be at risk.", [["Search breaches", "footprint.html"]]],
    pwManager: [WEEK, "Start using a password manager", "A unique password for every site means one mistake cannot unlock everything else.", [["Password tips", "passwords.html"]]],

    callBank: [NOW, "Call your bank now", "Use the number on the back of your card or on the bank's official website, never one from the message. Ask them to block the card and any pending payments. Most banks answer 24/7."],
    checkTx: [TODAY, "Check your recent transactions", "Look for small test payments too. Scammers often try a tiny amount first. Report anything you do not recognise to the bank."],
    newCard: [WEEK, "Get a new card and watch your statements", "Ask for a replacement card with a new number, and check your statements closely for the next few months."],

    callBankMoney: [NOW, "Call your bank or payment app immediately", "Ask them to stop or recall the payment. The sooner you call, the better the chance. Say clearly that it was a scam."],
    giftCards: [NOW, "Paid with gift cards or crypto? Contact the company", "Call the gift card company (for example Apple, Google Play, Steam, Amazon) with the card numbers and receipt, or the crypto exchange you used. Ask them to freeze the funds."],
    keepEvidence: [TODAY, "Keep all the evidence", "Save screenshots of messages, phone numbers, website addresses, receipts and transaction numbers. Do not delete the conversation."],
    reportPolice: [TODAY, "Report it officially", "Report it to your national fraud service or the police. You often need a report number for the bank or insurer. See where to report in your country on this page."],
    stopContact: [TODAY, "Stop all contact with the scammer", "Do not reply, do not pay any \"release fee\" and do not send more money, whatever they say."],

    offline: [NOW, "Disconnect the device from the internet", "Turn off Wi Fi and mobile data so nobody can keep controlling it."],
    uninstall: [NOW, "Uninstall the app they asked you to install", "Remote access apps like AnyDesk, TeamViewer, QuickSupport or similar. On phones, also check for unknown apps with special permissions."],
    pwOtherDevice: [TODAY, "Change your important passwords from another device", "Start with your email and online banking, then everything else you used on that device."],
    resetDevice: [WEEK, "Not sure the device is clean? Get help or reset it", "A local repair shop or a factory reset (after backing up photos and files) is the safest option if you are unsure."],

    codeAccount: [NOW, "Secure the account the code was for", "A verification code lets someone log in or approve something. Change the password, sign out other sessions and contact the provider if you see changes."],
    codeBank: [NOW, "Was it a bank code? Call your bank", "Bank codes approve payments or new devices. Call the bank straight away so they can block it."],
    whatsapp: [TODAY, "WhatsApp code? Take your account back", "Open WhatsApp and register your number again to kick them out, then turn on two step verification in Settings, Account.", [["WhatsApp help", "https://faq.whatsapp.com/1131652977717250"]]],
    warnContacts: [TODAY, "Warn your friends and family", "Scammers use stolen accounts to message your contacts asking for money. A quick message from you stops that."],

    whichDocs: [NOW, "Write down exactly what you shared", "Which documents and details (passport, licence, tax number, date of birth, address). You will need this list for the next steps."],
    idSupport: [TODAY, "Get identity theft support", "In Australia, IDCARE helps for free. In other countries, contact your national identity theft or fraud service.", [["IDCARE (Australia)", "https://www.idcare.org"]]],
    creditFreeze: [TODAY, "Ask for a credit ban or freeze", "This stops anyone opening loans or accounts in your name. In Australia, contact the credit reporting bureaus. In the US, freeze your credit with Equifax, Experian and TransUnion."],
    replaceDocs: [WEEK, "Report and replace the documents", "Contact the agency that issued the passport or licence. Many countries let you report it as compromised and get a new number."],
    creditCheck: [WEEK, "Check your credit report", "Look for loans, phone plans or accounts you did not open. Check again in a few months."],

    recover: [NOW, "Use the official account recovery page", "Only use the real recovery pages below, never someone who offers to \"hack it back\" for you.", [["Google", "https://accounts.google.com/signin/recovery"], ["Microsoft", "https://account.live.com/acsr"], ["Apple", "https://iforgot.apple.com"], ["Facebook", "https://www.facebook.com/hacked"], ["Instagram", "https://www.instagram.com/hacked"]]],
    afterRecover: [TODAY, "Once you are back in, lock it down", "Change the password, turn on two factor authentication, remove unknown devices and check the recovery email and phone."],
    linked: [WEEK, "Check accounts linked to it", "Accounts that use \"Sign in with Google\" or \"Sign in with Facebook\", or that send password resets to that email, may also be at risk."],

    report: [TODAY, "Report the scam", "Even if you lost nothing, reporting helps take scam sites and numbers down. See where to report in your country on this page."],
  };
  const MAP = {
    link: ["stopLink", "checkLink", "scanDevice", "watchFollow"],
    password: ["changePw", "signOut", "turn2fa", "checkRecovery", "checkBreach", "pwManager"],
    card: ["callBank", "checkTx", "keepEvidence", "newCard"],
    money: ["callBankMoney", "giftCards", "stopContact", "keepEvidence", "reportPolice"],
    remote: ["offline", "uninstall", "callBank", "pwOtherDevice", "scanDevice", "resetDevice"],
    code: ["codeAccount", "codeBank", "signOut", "whatsapp", "warnContacts"],
    id: ["whichDocs", "idSupport", "creditFreeze", "replaceDocs", "creditCheck"],
    account: ["recover", "warnContacts", "afterRecover", "checkRecovery", "linked"],
  };

  const KEY = "ss-help";
  let state = { sel: [], done: [] };
  try { const s = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (s && Array.isArray(s.sel)) state = s; } catch (e) {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  function steps() {
    const ids = [];
    state.sel.forEach((k) => (MAP[k] || []).forEach((id) => { if (!ids.includes(id)) ids.push(id); }));
    if (state.sel.length) { ids.push("report"); }
    if (state.sel.length && !ids.includes("watchFollow")) ids.push("watchFollow");
    return ids;
  }

  function render() {
    const ids = steps();
    const plan = document.getElementById("plan");
    document.getElementById("plan-empty").hidden = ids.length > 0;
    document.getElementById("plan-print").hidden = ids.length === 0;
    let html = "";
    let n = 0;
    [NOW, TODAY, WEEK].forEach((w) => {
      const list = ids.filter((id) => S[id][0] === w);
      if (!list.length) return;
      html += '<div class="plan-group w' + w + '"><h3>' + SS.icon(w === NOW ? "alert" : w === TODAY ? "clock" : "listCheck") + "<span>" + esc(T(WHEN[w])) + "</span></h3>";
      list.forEach((id) => {
        const s = S[id]; n++;
        const done = state.done.includes(id);
        const links = (s[3] || []).map(([l, u]) => '<a class="plan-link" href="' + esc(u) + '"' + (/^https:/.test(u) ? ' target="_blank" rel="noopener"' : "") + ">" + esc(T(l)) + SS.icon(/^https:/.test(u) ? "external" : "arrow") + "</a>").join("");
        html += '<label class="plan-step' + (done ? " done" : "") + '"><input type="checkbox" data-id="' + id + '"' + (done ? " checked" : "") + '><span class="plan-n">' + n + '</span><span class="plan-body"><b>' + esc(T(s[1])) + "</b><span>" + esc(T(s[2])) + "</span>" + (links ? '<span class="plan-links">' + links + "</span>" : "") + "</span></label>";
      });
      html += "</div>";
    });
    plan.innerHTML = html;
    const doneCount = ids.filter((id) => state.done.includes(id)).length;
    document.getElementById("plan-prog").textContent = ids.length ? T("{d} of {t} done").replace("{d}", doneCount).replace("{t}", ids.length) : "";
    plan.querySelectorAll("input[type=checkbox]").forEach((c) => c.addEventListener("change", () => {
      const id = c.dataset.id;
      state.done = state.done.filter((x) => x !== id);
      if (c.checked) state.done.push(id);
      save(); render();
    }));
    // keep links inside a label from toggling the checkbox
    plan.querySelectorAll(".plan-link").forEach((a) => a.addEventListener("click", (e) => e.stopPropagation()));
  }

  function initChips() {
    document.querySelectorAll("#chips .chip-btn").forEach((b) => {
      const k = b.dataset.k;
      const on = () => state.sel.includes(k);
      b.setAttribute("aria-pressed", on() ? "true" : "false");
      b.addEventListener("click", () => {
        if (on()) state.sel = state.sel.filter((x) => x !== k); else { state.sel.push(k); SS.event("tool-help-wizard", true); }
        b.setAttribute("aria-pressed", on() ? "true" : "false");
        save(); render();
        if (state.sel.length === 1 && on() && window.innerWidth < 900) document.getElementById("plan-card").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    // allow deep links like help.html#password
    location.hash.replace("#", "").split(",").forEach((h) => {
      if (MAP[h] && !state.sel.includes(h)) { state.sel.push(h); const b = document.querySelector('.chip-btn[data-k="' + h + '"]'); if (b) b.setAttribute("aria-pressed", "true"); }
    });
  }

  function initReport() {
    const seg = document.getElementById("report-seg");
    if (!seg) return;
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "");
    let c = "other";
    if (/^Australia\//.test(tz)) c = "au";
    else if (/^Europe\/(Rome|Vatican|San_Marino)$/.test(tz)) c = "it";
    else if (/^Europe\/(London|Belfast)$/.test(tz)) c = "uk";
    else if (/^Pacific\/(Auckland|Chatham)$/.test(tz)) c = "nz";
    else if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Whitehorse|Yellowknife|Iqaluit)$/.test(tz)) c = "ca";
    else if (/^America\/|^US\/|^Pacific\/Honolulu$/.test(tz)) c = "us";
    const showC = (k, auto) => {
      seg.querySelectorAll("button").forEach((b) => { b.classList.toggle("on", b.dataset.c === k); b.setAttribute("aria-selected", b.dataset.c === k ? "true" : "false"); });
      document.querySelectorAll(".report-panel").forEach((p) => { p.hidden = p.dataset.c !== k; });
      document.getElementById("report-hint").textContent = auto && k !== "other" ? T("Chosen from your device's time zone. Tap another country if needed.") : "";
    };
    seg.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => showC(b.dataset.c, false)));
    showC(c, true);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initChips(); initReport(); render();
    document.getElementById("plan-print").addEventListener("click", () => { SS.event("help-plan-print"); window.print(); });
  });
})();
