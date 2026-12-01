# Australian "quick answer" pages. Each becomes <slug>.html in the root.
# sections: (heading, icon, kind, items). kind: "steps" (numbered), "list" (bullets) or "text" (paragraphs). Items may contain HTML.
# FAQ answers are plain text (they also go into Google's FAQ markup).

SCAMWATCH = '<a href="https://www.scamwatch.gov.au/report-a-scam" target="_blank" rel="noopener">Scamwatch</a>'
REPORTCYBER = '<a href="https://www.cyber.gov.au/report-and-recover" target="_blank" rel="noopener">ReportCyber</a>'

ANSWERS = [
  dict(slug="i-clicked-a-scam-link", tag="Quick answer",
    title="I Clicked a Scam Link: What Should I Do Now? (Australia)",
    h1="I clicked a scam link. What should I do now?",
    desc="Clicked a link in a scam text or email? If you did not type anything you are probably fine. Exactly what to do, depending on what happened, and where to report it in Australia.",
    short="If you only opened the page and did not type anything, you are almost certainly fine: close it, delete the message and report it. Act quickly only if you entered a password, card details or personal details, or downloaded something.",
    sections=[
      ("If you only clicked and typed nothing", "checkCircle", "steps", ["Close the page and do not go back to it.", "Do not reply to the message, not even with STOP.", "Report it to " + SCAMWATCH + ", then delete it.", "Keep your phone and browser updated. Updates close the rare security holes that a link alone could use."]),
      ("If you typed a password", "key", "steps", ["Change that password now on the real website or app. Type the address yourself.", "Change it anywhere else you used the same password.", "Turn on two factor authentication.", "Sign out other devices in the account's security settings."]),
      ("If you entered card or bank details", "lock", "steps", ["Call your bank now on the number on the back of your card and ask them to block it. Many banking apps let you lock the card instantly.", "Check your transactions for payments you do not recognise, including small test payments.", 'Follow our step by step guide: <a href="gave-card-details-to-scammer.html">I gave my card details to a scammer</a>.']),
      ("If you shared personal details or ID", "user", "steps", ['Contact IDCARE for free help on <span class="mono">1800 595 160</span>.', "Ask Equifax, Experian and illion for a free credit ban, so nobody can open credit in your name."]),
      ("If you downloaded a file or app", "monitor", "steps", ["Disconnect the device from the internet.", "Delete the app or file. On Android, look for apps you do not recognise.", "On a computer, run a full scan with Microsoft Defender or Malwarebytes Free.", "Change your important passwords from a different device."]),
      ("Report it", "flag", "list", [SCAMWATCH + " for any scam, even if you lost nothing.", REPORTCYBER + " if you lost money or personal information.", 'All the options: <a href="how-to-report-a-scam-in-australia.html">how to report a scam in Australia</a>.']),
    ],
    faq=[("Can clicking a link hack my phone?", "Almost never. Attacks that work just by opening a page need unpatched security holes and are usually aimed at high profile people. Keeping your phone updated protects you."),
         ("Do I need to factory reset my phone?", "Usually not. Only consider it if you installed an app you do not trust or your phone behaves strangely, and back up your photos first."),
         ("Will I get more scam texts now?", "Possibly, because clicking can show scammers your number is active. Do not reply, and report and delete new ones.")],
    help="link"),

  dict(slug="can-a-scam-text-hack-my-phone", tag="Quick answer",
    title="Can Opening a Scam Text Hack My Phone? What Is Actually Risky",
    h1="Can opening a scam text hack my phone?",
    desc="Worried because you opened a scam text? Reading it does not hack your phone. What is actually risky, what is not, and what to do with the message.",
    short="No. Opening or reading a scam text does not hack your phone. The danger starts when you tap the link and type details, install something, call the number or reply. Keep your phone updated to close rare security holes.",
    sections=[
      ("Safe: this does not hurt you", "checkCircle", "list", ["Opening and reading the text.", "Seeing the link without tapping it.", "Deleting the message and reporting it as junk."]),
      ("Risky: what scammers want you to do", "alert", "list", ["Tapping the link and entering a password, card details or personal information.", "Installing an app or profile the message asks for.", "Calling the number in the message, which connects you to the scammer.", "Replying, which confirms your number is active."]),
      ("What about attacks that need no click?", "shieldAlert", "text", ["So called zero click attacks exist, but they are rare, expensive and mostly used against journalists, activists and politicians. Apple and Google fix them in updates, so the best protection is to install updates when your phone offers them."]),
      ("What to do with the scam text", "listCheck", "steps", ["Do not tap the link and do not reply.", "On iPhone, use Report Junk. On Android, use Block and report spam.", "Report it to " + SCAMWATCH + ".", "Delete it."]),
      ("Not sure if it is a scam?", "radar", "text", ['Paste it into our free <a href="link-checker.html#message">message checker</a> to see the red flags, or check with the company in its official app.']),
    ],
    faq=[("I tapped the link but did not type anything. Am I hacked?", "Almost certainly not. Close the page, do not enter anything, delete the message and keep your phone updated."),
         ("Can a picture or voice message in a text hack me?", "Very unlikely. Phones open images and audio safely, and the rare flaws are fixed in updates. Install updates promptly."),
         ("Why do I keep getting scam texts?", "Scammers send texts to huge lists of numbers, often taken from data breaches. It does not mean your phone is hacked.")],
    help="link"),

  dict(slug="gave-card-details-to-scammer", tag="Quick answer",
    title="I Gave My Card Details to a Scammer: What to Do Now (Australia)",
    h1="I gave my card details to a scammer. What do I do now?",
    desc="Entered your card on a fake website or read it out on the phone? Act fast. The exact steps to block your card, dispute payments and report it in Australia.",
    short="Lock the card in your banking app or call your bank now on the number on the back of your card. Then check for payments you do not recognise, ask the bank to dispute them, and report it to ReportCyber.",
    sections=[
      ("Right now (the first 10 minutes)", "alert", "steps", ["Lock the card in your banking app if it has that option. It takes seconds.", "Call your bank on the number on the back of your card or on its official website, never a number from the scam. Say clearly that you were scammed.", "Ask them to cancel the card and send a new one with a new number."]),
      ("Later today", "clock", "steps", ["Check your recent transactions, including small test payments of a few cents or dollars.", "Ask the bank to dispute any payment you did not make (a chargeback). Do it quickly, because there are time limits.", "If you also typed your online banking password, change it and check for new payees or devices.", "Report it to " + REPORTCYBER + " and keep the report number for your bank."]),
      ("If you also gave personal details", "user", "steps", ['Contact IDCARE for free on <span class="mono">1800 595 160</span>.', "Ask Equifax, Experian and illion for a free credit ban, so nobody can open credit in your name."]),
      ("Watch out for the follow up call", "phoneCall", "text", ["Scammers often call soon after, pretending to be your bank's fraud team, to ask for a code or to move your money to a \"safe account\". Hang up and call your bank yourself. Real banks never ask for codes or transfers to protect your money."]),
    ],
    faq=[("Will I get my money back?", "Often, if you act quickly. Card payments can usually be disputed, but each bank investigates and there are time limits, so call straight away."),
         ("Can the scammer still use a locked card?", "No. Once the card is locked or cancelled, new payments are declined. Payments already approved need to be disputed with your bank."),
         ("I only paid a small fee of a few dollars. Does it matter?", "Yes. The small fee was a trick to get your full card details. Treat it the same way and block the card.")],
    help="card"),

  dict(slug="how-to-report-a-scam-in-australia", tag="Quick answer",
    title="How to Report a Scam in Australia: Who to Contact and When",
    h1="How to report a scam in Australia",
    desc="Scamwatch, ReportCyber, IDCARE, your bank or the ATO? Who to contact for every type of scam in Australia, with the phone numbers and links in one place.",
    short="Report any scam to Scamwatch, even if you lost nothing. If you lost money or personal information, call your bank first, then report it to ReportCyber. For stolen identity documents, call IDCARE on 1800 595 160.",
    sections=[
      ("Who to contact", "flag", "list", [
        "<b>Any scam, even if you lost nothing:</b> " + SCAMWATCH + " (National Anti-Scam Centre). Reports help warn others and take scams down.",
        "<b>You lost money:</b> call your bank first, then report to " + REPORTCYBER + ".",
        '<b>Urgent cyber help, 24/7:</b> the Australian Cyber Security hotline, <span class="mono">1300 CYBER1</span> (1300 292 371).',
        '<b>Identity theft or ID documents shared:</b> <a href="https://www.idcare.org" target="_blank" rel="noopener">IDCARE</a>, free, on <span class="mono">1800 595 160</span>.',
        '<b>Fake ATO calls or messages:</b> the ATO on <span class="mono">1800 008 540</span>.',
        '<b>Fake myGov, Medicare or Centrelink messages:</b> Services Australia on <span class="mono">1800 941 126</span>.',
        '<b>Image based abuse or sextortion:</b> the <a href="https://www.esafety.gov.au/report" target="_blank" rel="noopener">eSafety Commissioner</a>.',
        "<b>Fake profiles, ads or listings:</b> also report them inside the app or website, such as Facebook, Instagram or Gumtree.",
        '<b>Danger to life or a crime in progress:</b> call <span class="mono">000</span>.']),
      ("Have this ready", "listCheck", "list", ["Screenshots of the messages, emails or website.", "The phone numbers, email addresses and website addresses used.", "Dates, amounts and transaction or receipt numbers.", "How you paid: card, bank transfer, crypto or gift cards."]),
      ("Beware of recovery scams", "shieldAlert", "text", ["After you report, you may be contacted by people offering to get your money back for a fee. They are scammers too. Real agencies never charge to help you."]),
    ],
    faq=[("Is it worth reporting if I lost nothing?", "Yes. Every report helps the National Anti-Scam Centre spot new scams, warn others and get scam websites and numbers shut down."),
         ("Will reporting get my money back?", "Reporting alone rarely does. Your bank is your best chance, so call them first and as soon as possible."),
         ("Should I also tell the police?", "If you lost money, report it through ReportCyber, which passes reports to police. For threats to your safety or a crime in progress, call 000.")],
    help="money"),

  dict(slug="someone-has-my-name-and-number", tag="Quick answer",
    title="A Scammer Knows My Name and Phone Number: Have I Been Hacked?",
    h1="A scammer knows my name and number. Have I been hacked?",
    desc="Got a scam message using your real name, address or email? It usually means your details leaked in a data breach, not that you were hacked. What it means and what to do.",
    short="Probably not. Names, phone numbers, emails and even addresses leak in data breaches and are sold on marketing lists, so scammers often know them without hacking you. Treat any message that uses your details to seem real with extra suspicion.",
    sections=[
      ("Where scammers get your details", "database", "list", ["Data breaches. In Australia, the Optus, Medibank and Latitude breaches exposed millions of customers' details.", "Marketing and data broker lists that are bought and sold.", "Public sources like social media profiles, business listings and old websites.", "Other scams, where people's contact lists are stolen."]),
      ("What it does not mean", "checkCircle", "text", ["Knowing your name and number does not give anyone access to your phone, email or bank. Scammers use these details to make a message feel personal, so you trust it."]),
      ("What to do", "listCheck", "steps", ["Do not confirm or correct any details for someone who contacts you.", '<a href="footprint.html#breach">Check which data breaches your email is in</a>.', "Change any password you reused, and turn on two factor authentication.", '<a href="remove-my-data.html">Remove your details from people search sites</a> and join the Do Not Call Register.']),
      ("Signs you might actually be hacked", "alert", "list", ["Password reset emails or login codes you did not ask for.", "Sign in alerts from devices or places you do not recognise.", "Friends receiving strange messages from your accounts.", "Changed settings in your email, such as new forwarding rules.", 'If you see these, use our <a href="help.html#account">recovery guide</a> now.']),
    ],
    faq=[("They also knew my address. Is that worse?", "It is more unsettling, but addresses leak in breaches too. Be extra careful with calls or messages that use it, and never let it convince you a message is genuine."),
         ("How do I find out which breach leaked my details?", "Use our free email breach checker on the Footprint page, then double check on Have I Been Pwned."),
         ("Should I change my phone number?", "Usually not. Blocking, reporting and ignoring scam messages works for most people. Consider it only if you are targeted again and again.")],
    help="account"),
]
