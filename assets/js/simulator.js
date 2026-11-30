/* ExposedYet: scam chat simulator. Fictional scenarios, all names, numbers and links are made up. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = (s) => SS.tr(s);
  const esc = SS.esc;
  const IT = SS.lang === "it";
  const L = (o) => (o && typeof o === "object" ? (IT ? o.it : o.en) : o);

  // safe option ends the scam (you win); risky option continues to the next step
  const SCENARIOS = [
    {
      id: "parcel", icon: "package", app: "sms",
      title: { en: "The parcel text", it: "L'SMS del pacco" },
      sub: { en: "A delivery company says your parcel is on hold.", it: "Un corriere dice che il tuo pacco è in giacenza." },
      sender: { en: "AusPost", it: "PosteInfo" },
      steps: [
        { msgs: [{ en: "AusPost: Your parcel is on hold due to an incomplete address. Please update your details within 12 hours or it will be returned: https://auspost-redelivery.info/au", it: "Poste: il tuo pacco è in giacenza per indirizzo incompleto. Aggiorna i dati entro 12 ore o verrà restituito al mittente: https://poste-consegna-online.info/it" }],
          flags: [{ en: "A link in an unexpected text", it: "Un link in un SMS inaspettato" }, { en: "A deadline of a few hours", it: "Una scadenza di poche ore" }, { en: "The web address is not the official one", it: "L'indirizzo web non è quello ufficiale" }],
          options: [
            { t: { en: "Tap the link to update my address", it: "Tocco il link per aggiornare l'indirizzo" }, fb: { en: "The link opens a perfect copy of the real website. That is how it starts.", it: "Il link apre una copia perfetta del sito vero. È così che inizia." } },
            { t: { en: "Ignore the link and check in the official app", it: "Ignoro il link e controllo nell'app ufficiale" }, safe: true, fb: { en: "Perfect. The official app shows no parcel on hold. The text was fake.", it: "Perfetto. L'app ufficiale non mostra nessun pacco in giacenza. L'SMS era falso." } },
            { t: { en: "Reply STOP so they stop texting me", it: "Rispondo STOP così smettono di scrivermi" }, fb: { en: "Replying tells scammers your number is active, so you get even more scams. Moments later you tap the link anyway, just to check...", it: "Rispondere dice ai truffatori che il numero è attivo, così ricevi ancora più truffe. Poco dopo tocchi comunque il link, solo per controllare..." } },
          ] },
        { msgs: [{ en: "[Website] Redelivery fee: $2.99. Enter your card details to rebook delivery for tomorrow.", it: "[Sito] Costo di riconsegna: 1,99 €. Inserisci i dati della carta per riprogrammare la consegna a domani." }],
          flags: [{ en: "A tiny fee to get your full card details", it: "Una cifra minima per ottenere tutti i dati della carta" }, { en: "Delivery companies do not charge redelivery fees by text link", it: "I corrieri non chiedono costi di riconsegna tramite link via SMS" }],
          options: [
            { t: { en: "It is only $2.99, I will pay it", it: "Sono solo 1,99 €, pago" }, fb: { en: "Your card number, expiry date and security code now belong to the scammers.", it: "Numero della carta, scadenza e codice di sicurezza ora sono dei truffatori." } },
            { t: { en: "Close the page and report the text", it: "Chiudo la pagina e segnalo l'SMS" }, safe: true, fb: { en: "Well done. You lost nothing and your report helps take the site down.", it: "Bravo. Non hai perso nulla e la tua segnalazione aiuta a chiudere il sito." } },
          ] },
        { msgs: [{ en: "📞 Call from 02 5550 4410: \"Hi, this is the fraud team at your bank. Someone just tried to use your card online. To block it, please read me the 6 digit code we just texted you.\"", it: "📞 Chiamata da 02 0000 4410: \"Buongiorno, sono dell'ufficio antifrode della sua banca. Qualcuno ha appena provato a usare la sua carta online. Per bloccarla, mi legga il codice a 6 cifre che le abbiamo appena inviato.\"" }],
          flags: [{ en: "A call right after you entered your card details", it: "Una chiamata subito dopo aver inserito i dati della carta" }, { en: "Asking you to read out a code", it: "Ti chiedono di leggere un codice" }, { en: "No real bank ever asks for your codes", it: "Nessuna banca vera chiede mai i tuoi codici" }],
          options: [
            { t: { en: "Read out the code to block the card", it: "Leggo il codice per bloccare la carta" }, fb: { en: "That code did not block anything. It approved a payment.", it: "Quel codice non ha bloccato niente. Ha approvato un pagamento." } },
            { t: { en: "Hang up and call the number on the back of my card", it: "Riattacco e chiamo il numero sul retro della carta" }, safe: true, fb: { en: "Exactly right. Your real bank blocks the card and no money is lost.", it: "Esatto. La tua vera banca blocca la carta e non perdi soldi." } },
          ] },
      ],
      loss: { en: "The code approved a $1,850 payment with your card. Call your bank straight away: they may be able to reverse it.", it: "Il codice ha approvato un pagamento di 1.850 € con la tua carta. Chiama subito la banca: potrebbe riuscire a bloccarlo." },
    },
    {
      id: "family", icon: "users", app: "wa",
      title: { en: "\"Hi Mum\" on WhatsApp", it: "\"Ciao mamma\" su WhatsApp" },
      sub: { en: "Your child texts from a new number.", it: "Tuo figlio ti scrive da un numero nuovo." },
      sender: { en: "+61 491 570 006", it: "+39 351 000 4821" },
      steps: [
        { msgs: [{ en: "Hi Mum, it's me 😊 I dropped my phone in the toilet 🙈 this is my new number, you can delete the old one", it: "Ciao mamma, sono io 😊 mi è caduto il telefono nel water 🙈 questo è il mio nuovo numero, puoi cancellare quello vecchio" }],
          flags: [{ en: "A new number out of the blue", it: "Un numero nuovo all'improvviso" }, { en: "No name: it works on any parent", it: "Nessun nome: funziona con qualsiasi genitore" }, { en: "Telling you to delete the old number so you cannot check", it: "Ti dice di cancellare il vecchio numero così non puoi verificare" }],
          options: [
            { t: { en: "Oh no! Saved your new number ❤️", it: "Oh no! Ho salvato il nuovo numero ❤️" }, fb: { en: "Now the scammer has your trust, and is saved as your child.", it: "Ora il truffatore ha la tua fiducia, ed è salvato come tuo figlio." } },
            { t: { en: "Call my child on the old number first", it: "Prima chiamo mio figlio sul vecchio numero" }, safe: true, fb: { en: "Your child answers straight away. Their phone is fine. Scam stopped.", it: "Tuo figlio risponde subito. Il suo telefono funziona benissimo. Truffa fermata." } },
            { t: { en: "Who is this?", it: "Chi sei?" }, fb: { en: "\"It's me silly, your favourite 😂\" They dodge the question. You go along with it...", it: "\"Sono io dai, il tuo preferito 😂\" Evita la domanda. Tu ci caschi..." } },
          ] },
        { msgs: [{ en: "Can you do me a huge favour? I have to pay a bill today but my banking app won't work on the new phone for 24 hours 😩 can you pay $1,280 for me? I'll pay you back tomorrow I promise", it: "Mi fai un favore enorme? Devo pagare una bolletta oggi ma l'app della banca sul telefono nuovo si sblocca solo tra 24 ore 😩 puoi pagare tu 1.280 €? Te li ridò domani, promesso" }],
          flags: [{ en: "A request for money soon after the new number", it: "Una richiesta di soldi subito dopo il numero nuovo" }, { en: "An excuse for why they cannot pay themselves", it: "Una scusa per cui non può pagare da solo" }, { en: "Pressure to do it today", it: "Fretta di farlo oggi" }],
          options: [
            { t: { en: "Sure, send me the details", it: "Certo, mandami i dati" }, fb: { en: "They send bank details straight away.", it: "Ti mandano subito le coordinate bancarie." } },
            { t: { en: "Send me a voice message first", it: "Prima mandami un messaggio vocale" }, safe: true, fb: { en: "\"My mic is broken 😅\" Real children can send a voice note or call. You call the old number and your child knows nothing about it.", it: "\"Il microfono non va 😅\" Un figlio vero può mandare un vocale o chiamare. Chiami il vecchio numero e tuo figlio non ne sa nulla." } },
          ] },
        { msgs: [{ en: "Thanks Mum you're the best!! 🙏 Name: J. Pearson, BSB 062-000, Account 1234 5678. It's my friend's account, it has to be today or I get a late fee", it: "Grazie mamma sei la migliore!! 🙏 Intestatario: G. Ferri, IBAN IT60 X054 2811 1010 0000 0123 456. È il conto di un amico, va fatto oggi se no pago la mora" }],
          flags: [{ en: "The account is in someone else's name", it: "Il conto è intestato a un'altra persona" }, { en: "Urgency and a fake reason", it: "Urgenza e un motivo inventato" }],
          options: [
            { t: { en: "Transfer the money now", it: "Faccio subito il bonifico" }, fb: { en: "The money goes to a scammer's account and is moved on within minutes.", it: "I soldi vanno sul conto di un truffatore e vengono spostati in pochi minuti." } },
            { t: { en: "Stop and call my child on their usual number", it: "Mi fermo e chiamo mio figlio sul solito numero" }, safe: true, fb: { en: "Your child is fine and never sent those messages. Well done.", it: "Tuo figlio sta bene e non ha mai mandato quei messaggi. Bravo." } },
          ] },
      ],
      loss: { en: "You sent $1,280 to a scammer. Call your bank immediately and ask them to recall the payment, then report it.", it: "Hai inviato 1.280 € a un truffatore. Chiama subito la banca per chiedere il richiamo del bonifico, poi denuncia." },
    },
    {
      id: "bank", icon: "lock", app: "sms",
      title: { en: "The bank fraud alert", it: "L'allarme della banca" },
      sub: { en: "Your \"bank\" warns you about a payment.", it: "La tua \"banca\" ti avvisa di un pagamento." },
      sender: { en: "YourBank", it: "LaTuaBanca" },
      steps: [
        { msgs: [{ en: "YourBank: A payment of $984.00 to APPLE.COM/BILL is pending. If this was NOT you, call our fraud team now on 02 5550 4410.", it: "LaTuaBanca: è in attesa un pagamento di 984,00 € verso APPLE.COM/BILL. Se NON sei stato tu, chiama subito l'antifrode al 02 0000 4410." }],
          flags: [{ en: "A scary payment to make you panic", it: "Un pagamento allarmante per farti agire in preda al panico" }, { en: "A phone number inside the text", it: "Un numero di telefono dentro l'SMS" }, { en: "It can appear in the same thread as real bank texts", it: "Può comparire nella stessa conversazione dei veri SMS della banca" }],
          options: [
            { t: { en: "Call the number in the text", it: "Chiamo il numero nell'SMS" }, fb: { en: "A friendly \"fraud officer\" answers. They already know your name.", it: "Risponde un gentile \"operatore antifrode\". Conosce già il tuo nome." } },
            { t: { en: "Open my banking app to check", it: "Apro l'app della banca per controllare" }, safe: true, fb: { en: "No pending payment in the app. The text was fake. You stopped it at the start.", it: "Nell'app non c'è nessun pagamento in attesa. L'SMS era falso. L'hai fermato subito." } },
          ] },
        { msgs: [{ en: "📞 \"Thanks for calling. I can see the card ending in 4471. To cancel the payment I'll send you a code. Please read it back to confirm it's you.\"", it: "📞 \"Grazie per aver chiamato. Vedo la carta che termina con 4471. Per annullare il pagamento le invio un codice. Me lo legga per confermare che è lei.\"" }],
          flags: [{ en: "Knowing part of your card number proves nothing", it: "Conoscere parte del numero della carta non prova nulla" }, { en: "Asking for a code", it: "Ti chiedono un codice" }],
          options: [
            { t: { en: "Read the code to cancel the payment", it: "Leggo il codice per annullare il pagamento" }, fb: { en: "That code let them log into your real account.", it: "Quel codice gli ha permesso di entrare nel tuo vero conto." } },
            { t: { en: "Hang up and call the number on my card", it: "Riattacco e chiamo il numero sulla carta" }, safe: true, fb: { en: "Your real bank confirms there was no payment. Scam stopped.", it: "La tua vera banca conferma che non c'era nessun pagamento. Truffa fermata." } },
          ] },
        { msgs: [{ en: "📞 \"Your account has been compromised by an internal employee. To protect your savings, move them now to a secure account we opened for you. I'll stay on the line.\"", it: "📞 \"Il suo conto è stato violato da un dipendente infedele. Per proteggere i risparmi, li sposti subito su un conto sicuro che abbiamo aperto per lei. Resto in linea.\"" }],
          flags: [{ en: "A \"safe account\" is always a scam", it: "Un \"conto sicuro\" è sempre una truffa" }, { en: "Staying on the line so you cannot check", it: "Resta in linea così non puoi verificare" }, { en: "A story about a corrupt employee", it: "Una storia su un dipendente corrotto" }],
          options: [
            { t: { en: "Move my savings to the secure account", it: "Sposto i risparmi sul conto sicuro" }, fb: { en: "The \"secure account\" belongs to the scammers.", it: "Il \"conto sicuro\" è dei truffatori." } },
            { t: { en: "Refuse, hang up and call my branch", it: "Rifiuto, riattacco e chiamo la mia filiale" }, safe: true, fb: { en: "Correct. Banks never ask you to move money to protect it.", it: "Giusto. Le banche non ti chiedono mai di spostare soldi per proteggerli." } },
          ] },
      ],
      loss: { en: "Your savings of $8,400 are gone. Banks never ask you to move money to a \"safe account\". Call your bank and report it right now.", it: "I tuoi risparmi di 8.400 € sono spariti. Le banche non chiedono mai di spostare soldi su un \"conto sicuro\". Chiama la banca e denuncia subito." },
    },
    {
      id: "job", icon: "sparkles", app: "wa",
      title: { en: "The easy job offer", it: "L'offerta di lavoro facile" },
      sub: { en: "A recruiter offers money for simple tasks.", it: "Una selezionatrice offre soldi per compiti facili." },
      sender: { en: "Emma | Global Media HR", it: "Giulia | Global Media HR" },
      steps: [
        { msgs: [{ en: "Hi! I'm Emma from Global Media 😊 We have a part time remote job: rate products online, 30 minutes a day, earn $200 to $800 daily. Are you interested?", it: "Ciao! Sono Giulia di Global Media 😊 Abbiamo un lavoro part time da remoto: recensire prodotti online, 30 minuti al giorno, guadagni da 200 a 800 € al giorno. Ti interessa?" }],
          flags: [{ en: "A job you never applied for", it: "Un lavoro per cui non ti sei mai candidato" }, { en: "Huge pay for easy work", it: "Paga altissima per un lavoro facile" }],
          options: [
            { t: { en: "Sounds great, tell me more!", it: "Sembra fantastico, dimmi di più!" }, fb: { en: "They add you to a group full of people boasting about their earnings. All fake.", it: "Ti aggiungono a un gruppo pieno di persone che si vantano dei guadagni. Tutti finti." } },
            { t: { en: "Block and report the number", it: "Blocco e segnalo il numero" }, safe: true, fb: { en: "Perfect. Real recruiters do not send random WhatsApp messages with pay like this.", it: "Perfetto. I veri selezionatori non mandano messaggi WhatsApp a caso con paghe così." } },
          ] },
        { msgs: [{ en: "Congrats!! 🎉 You finished your first tasks and earned $45, it's in your account. To unlock VIP tasks with 3x commission, just top up $100 in USDT crypto.", it: "Complimenti!! 🎉 Hai completato i primi compiti e guadagnato 45 €, sono sul tuo conto. Per sbloccare i compiti VIP con commissione tripla, ricarica 100 € in criptovaluta USDT." }],
          flags: [{ en: "Paying to work", it: "Pagare per lavorare" }, { en: "Payment in crypto", it: "Pagamento in criptovaluta" }, { en: "Small early earnings to build trust", it: "Piccoli guadagni iniziali per conquistare fiducia" }],
          options: [
            { t: { en: "Top up $100, I already earned $45", it: "Ricarico 100 €, ho già guadagnato 45 €" }, fb: { en: "Your balance on their website goes up and up. The numbers are not real.", it: "Il saldo sul loro sito sale sempre di più. I numeri non sono reali." } },
            { t: { en: "Real jobs never ask me to pay. I stop here", it: "Un lavoro vero non mi chiede di pagare. Mi fermo qui" }, safe: true, fb: { en: "Well done. You kept your money and only lost a little time.", it: "Bravo. Hai tenuto i tuoi soldi e perso solo un po' di tempo." } },
          ] },
        { msgs: [{ en: "Your balance is $2,340 but your account shows a negative task. Deposit $900 to clear it and withdraw everything today. Don't lose your earnings!", it: "Il tuo saldo è 2.340 € ma risulta un compito in negativo. Deposita 900 € per sbloccarlo e prelevare tutto oggi. Non perdere i tuoi guadagni!" }],
          flags: [{ en: "Paying to withdraw your own money", it: "Pagare per prelevare i tuoi soldi" }, { en: "Fear of losing what you \"earned\"", it: "Paura di perdere quello che hai \"guadagnato\"" }],
          options: [
            { t: { en: "Deposit $900 to unlock my balance", it: "Deposito 900 € per sbloccare il saldo" }, fb: { en: "There is always another fee. The balance can never be withdrawn.", it: "C'è sempre un'altra commissione. Il saldo non si può mai prelevare." } },
            { t: { en: "Stop, keep the evidence and report it", it: "Mi fermo, conservo le prove e denuncio" }, safe: true, fb: { en: "Right call. Do not pay any more fees, whatever they promise.", it: "Scelta giusta. Non pagare altre commissioni, qualunque cosa promettano." } },
          ] },
      ],
      loss: { en: "You lost $1,000 and the \"earnings\" never existed. Stop paying, keep the chat as evidence and report it.", it: "Hai perso 1.000 € e i \"guadagni\" non sono mai esistiti. Non pagare più, conserva la chat come prova e denuncia." },
    },
  ];

  const KEY = "ey-sim";
  let best = {};
  try { best = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { best = {}; }
  const saveBest = () => { try { localStorage.setItem(KEY, JSON.stringify(best)); } catch (e) {} };
  const SCORE = [100, 70, 40]; // stopped at step 1, 2, 3; scammed = 0

  let sc = null, step = 0, busy = false;
  const chat = () => $("sim-chat");
  const wait = (ms) => new Promise((r) => setTimeout(r, window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms));

  function bubble(text, who, extra) {
    const d = document.createElement("div");
    d.className = "sim-msg " + who + (extra ? " " + extra : "");
    d.innerHTML = '<div class="sim-b" translate="no">' + esc(text) + "</div>";
    chat().appendChild(d);
    chat().scrollTop = chat().scrollHeight;
    return d;
  }
  function note(text, kind) {
    const d = document.createElement("div");
    d.className = "sim-note " + kind;
    d.innerHTML = SS.icon(kind === "good" ? "checkCircle" : "alert") + '<span translate="no">' + esc(text) + "</span>";
    chat().appendChild(d);
    chat().scrollTop = chat().scrollHeight;
  }
  async function typing(ms) {
    const d = document.createElement("div");
    d.className = "sim-msg them typing";
    d.innerHTML = '<div class="sim-b"><i></i><i></i><i></i></div>';
    chat().appendChild(d);
    chat().scrollTop = chat().scrollHeight;
    await wait(ms);
    d.remove();
  }

  function pickList() {
    $("sim-pick").innerHTML = SCENARIOS.map((s) => {
      const b = best[s.id];
      const badge = b == null ? "" : '<span class="sim-badge ' + (b > 0 ? "ok" : "bad") + '">' + esc(b > 0 ? T("Stopped") : T("Scammed")) + "</span>";
      return '<button type="button" class="card sim-card" data-s="' + s.id + '"><span class="sim-ic">' + SS.icon(s.icon) + '</span><span class="sim-ct"><b translate="no">' + esc(L(s.title)) + '</b><small translate="no">' + esc(L(s.sub)) + "</small></span>" + badge + "</button>";
    }).join("");
    const stopped = SCENARIOS.filter((s) => best[s.id] > 0).length;
    const played = SCENARIOS.filter((s) => best[s.id] != null).length;
    $("sim-total").textContent = played ? T("{n} of {t} scams stopped").replace("{n}", stopped).replace("{t}", SCENARIOS.length) : "";
    $("sim-pick").querySelectorAll(".sim-card").forEach((b) => b.addEventListener("click", () => start(b.dataset.s)));
  }

  async function start(id) {
    SS.event("tool-simulator-play", true);
    sc = SCENARIOS.find((s) => s.id === id);
    step = 0;
    $("sim-play").hidden = false;
    $("sim-result").hidden = true;
    $("sim-phone").className = "sim-phone " + sc.app;
    $("sim-name").textContent = L(sc.sender);
    $("sim-app").textContent = sc.app === "wa" ? "WhatsApp" : T("Messages");
    chat().innerHTML = "";
    $("sim-opts").innerHTML = "";
    $("sim-play").scrollIntoView({ behavior: "smooth", block: "start" });
    await showStep();
  }

  async function showStep() {
    busy = true;
    $("sim-opts").innerHTML = "";
    const st = sc.steps[step];
    for (const m of st.msgs) { await typing(900); bubble(L(m), "them"); }
    $("sim-opts").innerHTML = '<p class="sim-q">' + esc(T("What do you do?")) + "</p>" + st.options.map((o, i) => '<button type="button" class="sim-opt" data-i="' + i + '" translate="no">' + esc(L(o.t)) + "</button>").join("");
    $("sim-opts").querySelectorAll(".sim-opt").forEach((b) => b.addEventListener("click", () => choose(+b.dataset.i)));
    busy = false;
  }

  async function choose(i) {
    if (busy) return;
    busy = true;
    const o = sc.steps[step].options[i];
    $("sim-opts").innerHTML = "";
    bubble(L(o.t), "me");
    await wait(500);
    if (o.safe) { note(L(o.fb), "good"); await wait(700); return finish(true); }
    note(L(o.fb), "bad");
    await wait(900);
    step++;
    if (step >= sc.steps.length) return finish(false);
    busy = false;
    await showStep();
  }

  function finish(won) {
    busy = false;
    const score = won ? SCORE[step] : 0;
    best[sc.id] = Math.max(best[sc.id] == null ? -1 : best[sc.id], score);
    saveBest();
    const title = won ? (step === 0 ? T("You spotted it at the first message!") : T("You stopped the scam at message {n}").replace("{n}", step + 1)) : T("You got scammed");
    const col = won ? (step === 0 ? "var(--green)" : "var(--amber)") : "var(--red)";
    const flags = sc.steps.slice(0, Math.min(step + 1, sc.steps.length)).map((s, k) => "<li><b>" + esc(T("Message {n}").replace("{n}", k + 1)) + '</b><span translate="no">' + s.flags.map((f) => esc(L(f))).join(" · ") + "</span></li>").join("");
    $("sim-result").hidden = false;
    $("sim-result").innerHTML = '<div class="card sim-res">' +
      '<div class="sim-score" style="color:' + col + '">' + score + "<small>/100</small></div>" +
      '<h3 style="color:' + col + '">' + esc(title) + "</h3>" +
      (won ? "" : '<p class="sim-loss" translate="no">' + esc(L(sc.loss)) + "</p>") +
      '<h4 class="sim-fh">' + SS.icon("alert") + esc(T("The red flags in this scam")) + '</h4><ol class="sim-flags">' + flags + "</ol>" +
      '<div class="tool-actions" style="justify-content:center;margin-top:16px">' +
      '<button type="button" class="btn btn-primary" id="sim-again">' + SS.icon("refresh") + esc(T("Try another scam")) + "</button>" +
      '<button type="button" class="btn btn-ghost" id="sim-share">' + SS.icon("users") + esc(T("Share my score")) + "</button>" +
      (won ? "" : '<a class="btn btn-ghost" href="help.html">' + SS.icon("alert") + esc(T("Real life? Get help now")) + "</a>") + "</div></div>";
    $("sim-again").addEventListener("click", () => { $("sim-play").hidden = true; $("sim-result").hidden = true; pickList(); $("sim-pick").scrollIntoView({ behavior: "smooth", block: "center" }); });
    $("sim-share").addEventListener("click", () => { SS.event("simulator-share"); SS.shareCard({
      kicker: T("Scam chat simulator"), big: score, small: T("out of 100"), frac: score / 100,
      color: won ? (step === 0 ? "#34d399" : "#fbbf24") : "#f87171", title: L(sc.title).replace(/"/g, ""), sub: title, file: "exposedyet-simulator",
      text: T("I played the scam chat simulator on ExposedYet. Would you fall for it?"), url: location.origin + location.pathname,
    }); });
    pickList();
    setTimeout(() => $("sim-result").scrollIntoView({ behavior: "smooth", block: "center" }), 200);
  }

  document.addEventListener("DOMContentLoaded", () => { if ($("sim-pick")) pickList(); });
  window.ScamSim = { SCENARIOS };
})();
