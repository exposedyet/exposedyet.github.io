/* Scam of the week. Newest first. To add a new alert, copy one block, put it at the top and edit the text.
   Fields: date (YYYY-MM-DD), title, tag, regions, summary, how (array of steps), example (a made up sample message), flags (array), todo (array). */
window.SCAM_ALERTS = [
  {
    date: "2026-11-23",
    title: "Fake toll road texts are back",
    tag: "Text message",
    regions: "Australia, UK, USA",
    summary: "A text claims you have an unpaid toll of a few dollars and threatens a big fine unless you pay within hours. The link leads to a copy of the toll company's website that steals your card details.",
    how: [
      "You receive a text that looks like it comes from Linkt (Australia), Dart Charge (UK) or E-ZPass and SunPass (USA).",
      "It says a small toll is unpaid and a large penalty will be added unless you pay today.",
      "The link opens a convincing fake payment page on a brand new domain.",
      "Your card details are used for fraud, and you may get follow up calls pretending to be your bank."
    ],
    example: "Linkt: Our records show an unpaid toll of $3.95 on your account. To avoid a $150 late fee, please pay within 24 hours: https://linkt-au-tollpay.com/pay",
    flags: ["A link inside a text about money", "A tiny amount with a huge threatened fine", "A deadline of hours", "A web address that is not the company's real one"],
    todo: ["Do not tap the link", "Check your account by opening the official app or typing the official website yourself", "Report it: Scamwatch in Australia, forward to 7726 in the UK and USA", "Delete the message"]
  },
  {
    date: "2026-11-16",
    title: "Black Friday fake online shops",
    tag: "Online shopping",
    regions: "Worldwide",
    summary: "Social media ads promote huge discounts on brand name clothes, electronics and furniture. The shop is fake: you either receive nothing or a cheap copy, and your card details may be stolen.",
    how: [
      "An ad on Facebook, Instagram or TikTok shows famous brands at 70% to 90% off, often with a countdown timer.",
      "The website looks professional but was created a few weeks ago.",
      "It may only accept bank transfer, crypto or gift cards, or it takes your card details on a fake checkout page.",
      "Customer service stops replying once you have paid."
    ],
    example: "BLACK FRIDAY CLEARANCE! Brand new Dyson V15 only $89 (RRP $1,249). Only 3 left, sale ends at midnight! Shop now: dyson-outlet-sale.shop",
    flags: ["Prices that are too good to be true", "Countdown timers and \"only 3 left\"", "A brand new website with no history", "Payment by bank transfer, crypto or gift card only"],
    todo: ["Paste the shop's address into our link checker to see how old the domain is", "Buy from the brand's official website or well known retailers", "Pay by credit card or PayPal, which give buyer protection", "If you paid, call your bank straight away"]
  },
  {
    date: "2026-11-09",
    title: "AI voice clone calls from \"family\"",
    tag: "Phone call",
    regions: "Worldwide",
    summary: "Scammers copy a family member's voice from a few seconds of video on social media, then call in a panic asking for money for an accident, an arrest or a medical emergency.",
    how: [
      "Criminals find short clips of someone's voice on TikTok, Instagram or Facebook.",
      "AI software turns those clips into a realistic copy of the voice.",
      "You get a call from an unknown number: the \"family member\" is crying, in trouble and needs money now.",
      "Often a second person takes over the call, pretending to be a lawyer, police officer or hospital worker."
    ],
    example: "\"Mum, it's me. I've had a car accident and the police are here. Please don't tell Dad. I need $2,000 for bail right now, the lawyer will explain how to send it.\"",
    flags: ["An unknown number with an emergency", "Pressure to act immediately and keep it secret", "Payment by bank transfer, gift cards or crypto", "The person cannot answer a personal question"],
    todo: ["Hang up and call the person back on their usual number", "Agree a family safe word that only you know", "Ask a question only the real person could answer", "Limit who can see videos with your voice on social media"]
  },
  {
    date: "2026-11-02",
    title: "\"Easy money\" task job scams on WhatsApp",
    tag: "Job offer",
    regions: "Worldwide",
    summary: "A friendly \"recruiter\" offers a work from home job paying for simple tasks like rating products or liking videos. At first you are paid small amounts, then you are asked to deposit your own money to unlock bigger earnings.",
    how: [
      "You receive an unexpected WhatsApp or Telegram message about a flexible online job.",
      "The tasks are simple, and you are paid a little at first to build trust.",
      "You are moved to a group where others boast about their earnings (they are part of the scam).",
      "Then you must \"top up\" your account with crypto to continue. The balance can never be withdrawn."
    ],
    example: "Hi! I'm Emma, a recruiter from Global Media. We have a part time remote job: rate products online, 30 minutes a day, earn $200 to $800 daily. Are you interested?",
    flags: ["A job offer you never applied for", "High pay for very easy tasks", "Being asked to pay or deposit money to earn", "Payment in cryptocurrency"],
    todo: ["Do not reply or click links", "Block and report the account in WhatsApp or Telegram", "Real employers never ask you to pay to work", "If you sent money, contact your bank and report it"]
  }
];
