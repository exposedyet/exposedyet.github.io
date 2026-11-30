/* Phishing page: anatomy hotspots + quiz */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => SS.esc(s);

  function initAnatomy() {
    const all = document.querySelectorAll("[data-f]");
    function activate(n, scroll) {
      all.forEach((el) => el.classList.toggle("active", el.dataset.f === n));
      if (scroll) {
        const item = document.querySelector('.flag-item[data-f="' + n + '"]');
        if (item && window.innerWidth < 680) item.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    document.querySelectorAll(".hot").forEach((h) => h.addEventListener("click", () => activate(h.dataset.f, true)));
    document.querySelectorAll(".flag-item").forEach((f) => {
      f.addEventListener("click", () => activate(f.dataset.f, false));
      f.addEventListener("mouseenter", () => activate(f.dataset.f, false));
    });
  }

  // kind: email | sms | call | chat | qr
  const Q = [
    { kind: "email", from: "PayPal &lt;service@paypa1-secure.com&gt;", subject: "Your account has been limited", body: "We detected suspicious activity. Please verify your information within 24 hours or your account will be permanently closed. <u style='color:#7cc4ff'>Click here to verify</u>.", scam: true,
      why: "The sender domain is paypa<b>1</b>-secure.com (number one, not letter L). Combined with a 24 hour threat, this is textbook phishing. PayPal shows real alerts inside your account." },
    { kind: "sms", from: "+44 7700 900123", body: "Royal Mail: Your parcel is waiting for delivery. Please confirm the £1.45 unpaid shipping fee here: royalmail-redelivery-uk.com", scam: true,
      why: "Royal Mail does not text you from a personal mobile number with a payment link. The tiny fee is bait to collect your full card details." },
    { kind: "email", from: "Netflix &lt;info@account.netflix.com&gt;", subject: "Your monthly receipt", body: "Hi Sam, thanks for being a member. We charged £10.99 to your Visa ending 4421 for your Standard plan. No action needed. Questions? Visit help.netflix.com.", scam: false,
      why: "The sender is a real netflix.com address, it uses your name, matches your actual plan and card, creates no urgency and does not ask you to log in or pay. Still, if in doubt, check in the app." },
    { kind: "chat", from: "Unknown number on WhatsApp", body: "Hi Mum 😊 I dropped my phone in the toilet, this is my new number. Can you do me a favour? I need to pay a bill today, can you send £640 and I'll pay you back tomorrow x", scam: true,
      why: "The \"Hi Mum / Hi Dad\" scam. New number, an excuse why they cannot call, and an urgent money request. Always phone your child on their old number or ask a question only they would know." },
    { kind: "email", from: "Microsoft 365 &lt;no-reply@ms365-mailbox.web.app&gt;", subject: "Password expires today", body: "Your Office 365 password expires today. Click below to keep your current password and avoid losing access to your mailbox. <u style='color:#7cc4ff'>Keep Same Password</u>", scam: true,
      why: "Hosted on web.app (a free hosting platform), not microsoft.com. \"Keep the same password\" buttons do not exist. This is a credential stealing page." },
    { kind: "email", from: "Google &lt;no-reply@accounts.google.com&gt;", subject: "Security alert: new sign in on Windows", body: "Your Google Account was just signed in to from a new Windows device. If this was you, you don't need to do anything. If not, we'll help you secure your account. <u style='color:#7cc4ff'>Check activity</u>", scam: false,
      why: "This is the real format and a real google.com sender, and you signed in on a new laptop yesterday. Best practice is still to check by opening myaccount.google.com yourself instead of clicking." },
    { kind: "call", from: "Incoming call: \"Your Bank Fraud Team\"", body: "\"Hello, this is the fraud department. We have blocked a suspicious £950 payment. To cancel it, please read me the 6 digit code we just texted you.\"", scam: true,
      why: "No genuine bank will ever ask you to read out a code. That code is what the scammer needs to log in or approve a payment. Hang up and call the number on your card." },
    { kind: "qr", from: "Sticker on a car park pay machine", body: "\"NEW! Pay faster by phone. Scan the QR code to pay for parking.\" (The sticker is slightly crooked and covers part of the original instructions.)", scam: true,
      why: "Criminals stick fake QR codes over real ones to steal card details. Use the official parking app or the website printed on the machine, or pay at the meter." },
    { kind: "email", from: "Amazon &lt;order-update@amazon.co.uk&gt;", subject: "Your order has been dispatched", body: "Hello Sam, your order #204-8827411-551 (Anker USB C charger) has been dispatched and will arrive Thursday. Track it in Your Orders.", scam: false,
      why: "Real amazon.co.uk address, your name, a product you actually ordered and no request for details or payment. Checking Your Orders in the Amazon app confirms it." },
    { kind: "sms", from: "HMRC", body: "HMRC: You are eligible for a tax refund of £326.18. Claim before midnight at hmrc-refund-gov.uk.claim-now.info", scam: true,
      why: "The real domain is claim-now.info. HMRC never texts about refunds with links. Government sites in the UK end in .gov.uk with nothing after it." },
  ];
  Q.push(
    { kind: "sms", from: "myGov", body: "myGov: Your account has been suspended due to unusual sign in activity. Restore access within 12 hours: mygov-au-verify.com", scam: true,
      why: "The real myGov site is my.gov.au, and Services Australia says it never sends links in texts or emails asking you to log in. The urgency and the fake domain give it away." },
    { kind: "email", from: "Australian Taxation Office", subject: "Your notice of assessment is ready", body: "Your notice of assessment is now available. To view it, log in to ATO online services through your myGov account. For your security, this message does not contain any links.", scam: false,
      why: "No link, no attachment, no payment request: it simply tells you to log in yourself. That is exactly how genuine government notifications work. Still, always type my.gov.au yourself." }
  );
  let deck = [];
  function shuffle(a) { const b = a.slice(); for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return b; }
  function newDeck() {
    // keep a healthy mix of scams and legit messages
    const scams = shuffle(Q.filter((q) => q.scam)), legit = shuffle(Q.filter((q) => !q.scam));
    deck = shuffle(scams.slice(0, 7).concat(legit.slice(0, 3)));
  }
  const KIND = { email: ["mail", "Email"], sms: ["message", "Text message"], call: ["phoneCall", "Phone call"], chat: ["message", "WhatsApp"], qr: ["qr", "QR code"] };

  let i = 0, answers = [];
  function render() {
    const box = $("quiz-card");
    const prog = '<div class="quiz-progress">' + deck.map((_, k) => '<i class="' + (k < answers.length ? (answers[k] ? "done-ok" : "done-bad") : k === i ? "cur" : "") + '"></i>').join("") + "</div>";
    if (i >= deck.length) {
      SS.event("quiz-complete", true);
      const score = answers.filter(Boolean).length;
      const pct = score / deck.length;
      const color = pct >= 0.9 ? "var(--green)" : pct >= 0.6 ? "var(--amber)" : "var(--red)";
      const title = pct === 1 ? "Perfect! Scammers will hate you" : pct >= 0.8 ? "Great instincts" : pct >= 0.6 ? "Not bad, but careful" : "Scammers would get you";
      box.innerHTML = prog + '<div class="center"><div class="score-big" style="color:' + color + '">' + score + "/" + deck.length + '</div><h3 style="margin-top:10px">' + title + '</h3><p class="muted">The golden rule: never trust the link, number or attachment in an unexpected message. Go to the official app or site yourself.</p>' +
        '<div class="hero-cta" style="justify-content:center"><button class="btn btn-primary" id="q-again">' + SS.icon("refresh") + 'Try again</button><button class="btn btn-ghost" id="q-share">' + SS.icon("users") + "Share with family</button></div></div>";
      $("q-again").onclick = () => { i = 0; answers = []; newDeck(); render(); };
      $("q-share").onclick = async () => {
        SS.event("quiz-share");
        const col = pct >= 0.9 ? "#34d399" : pct >= 0.6 ? "#fbbf24" : "#f87171";
        await SS.shareCard({ kicker: SS.tr("Scam or legit quiz"), big: score + "/" + deck.length, small: SS.tr("scams spotted"), frac: pct, color: col, title: SS.tr(title),
          sub: SS.tr("Can you spot a scam better than me? Take the free quiz."), file: "exposedyet-quiz-score",
          text: SS.tr("I scored " + score + "/" + deck.length + " on this scam spotting quiz. Can you beat me?"), url: location.href.split("#")[0] + "#quiz" });
      };
      return;
    }
    const q = deck[i];
    const [ic, label] = KIND[q.kind];
    const isText = q.kind === "sms" || q.kind === "chat";
    box.innerHTML = prog +
      '<div class="muted mono" style="font-size:13px;margin-bottom:10px">Question ' + (i + 1) + " of " + deck.length + "</div>" +
      '<div class="msg' + (isText ? " sms" : "") + '"><div class="kind">' + SS.icon(ic) + label + "</div>" +
      '<div class="meta"><div><b>From:</b> ' + q.from + "</div>" + (q.subject ? "<div><b>Subject:</b> " + q.subject + "</div>" : "") + "</div>" +
      (isText ? '<div class="bubble">' + q.body + "</div>" : "<div>" + q.body + "</div>") + "</div>" +
      '<div class="quiz-actions" id="q-actions"><button class="btn btn-scam" data-a="1">' + SS.icon("skull") + 'Scam</button><button class="btn btn-legit" data-a="0">' + SS.icon("checkCircle") + "Legit</button></div>" +
      '<div id="q-res"></div>';
    box.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => answer(b.dataset.a === "1")));
  }
  function answer(saidScam) {
    const q = deck[i];
    const ok = saidScam === q.scam;
    answers.push(ok);
    $("q-actions").querySelectorAll("button").forEach((b) => { b.disabled = true; });
    $("q-res").innerHTML = '<div class="quiz-result alert ' + (ok ? "good" : "bad") + '">' + SS.icon(ok ? "checkCircle" : "xCircle") +
      "<div><h4>" + (ok ? "Correct! " : "Not quite. ") + "This is " + (q.scam ? "a scam" : "legit") + ".</h4><p>" + q.why + "</p></div></div>" +
      '<div style="text-align:right;margin-top:14px"><button class="btn btn-primary" id="q-next">' + (i === deck.length - 1 ? "See my score" : "Next question") + SS.icon("arrow") + "</button></div>";
    $("q-next").onclick = () => { i++; render(); $("quiz-card").scrollIntoView({ behavior: "smooth", block: "center" }); };
    // update the progress bar immediately
    const bars = $("quiz-card").querySelectorAll(".quiz-progress i");
    bars[i].className = ok ? "done-ok" : "done-bad";
  }

  // ---------- where to report: pick country from the time zone ----------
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
      document.getElementById("report-hint").textContent = auto && k !== "other" ? "Chosen from your device's time zone. Tap another country if needed." : "";
    };
    seg.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => showC(b.dataset.c, false)));
    showC(c, true);
  }

  document.addEventListener("DOMContentLoaded", () => { initAnatomy(); initReport(); newDeck(); render(); });
})();
