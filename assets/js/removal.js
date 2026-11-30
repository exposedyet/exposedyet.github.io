/* ExposedYet: remove yourself from people search sites. Progress is saved on this device only. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = (s) => SS.tr(s);
  const esc = SS.esc;

  // [id, name, what it is, url, how]
  const LISTS = {
    all: [
      ["g-rays", "Google: Results about you", "Ask Google to remove search results that show your phone number, home address or email, and get alerts when new ones appear.", "https://myactivity.google.com/results-about-you", "Sign in, add your contact details, then review the results Google finds and request removal."],
      ["g-old", "Google: remove outdated results", "After a site deletes your details, Google can still show the old page for a while. This tool clears it.", "https://search.google.com/search-console/remove-outdated-content", "Paste the address of the page that no longer shows your details."],
      ["bing", "Bing: content removal", "The same for Bing, which also powers DuckDuckGo and Yahoo results.", "https://www.bing.com/webmaster/tools/contentremoval", "Paste the address of the page that changed or was removed."],
      ["fb", "Facebook privacy checkup", "Limit who can see your phone number, email, friends list and old posts, and stop search engines linking to your profile.", "https://www.facebook.com/privacy/checkup", "Go through each topic. Set your phone and email to Only me."],
      ["li", "LinkedIn public profile", "Choose what people who are not signed in can see, including your photo and job history.", "https://www.linkedin.com/public-profile/settings", "Turn off the parts of your public profile you do not need visible."],
      ["jdm", "Delete old accounts", "Old accounts you no longer use are a privacy and security risk. JustDeleteMe has direct delete links for hundreds of sites.", "https://justdeleteme.xyz", "Search for each service you no longer use and follow its delete link."],
    ],
    us: [
      ["spokeo", "Spokeo", "One of the biggest people search sites.", "https://www.spokeo.com/optout", "Find your listing, copy its address into the opt out form and confirm by email."],
      ["whitepages", "Whitepages", "Shows names, addresses, phone numbers and relatives.", "https://www.whitepages.com/suppression-requests", "Paste your listing address and confirm with a phone call code."],
      ["beenverified", "BeenVerified", "Background check site. Also covers PeopleLooker.", "https://www.beenverified.com/app/optout/search", "Search your name, select your record and confirm by email."],
      ["peopleconnect", "Intelius, Instant Checkmate, TruthFinder, US Search, ZabaSearch", "All owned by PeopleConnect: one request covers them.", "https://suppression.peopleconnect.us/login", "Verify your email, then search for and suppress your records."],
      ["peoplefinders", "PeopleFinders", "People search and background reports.", "https://www.peoplefinders.com/opt-out", "Search your name and request removal of your record."],
      ["truepeoplesearch", "TruePeopleSearch", "Free people search that shows addresses and phone numbers.", "https://www.truepeoplesearch.com/removal", "Enter your email, find your record and click Remove This Record."],
      ["fastpeoplesearch", "FastPeopleSearch", "Similar free people search site.", "https://www.fastpeoplesearch.com/removal", "Enter your email, find your record and remove it."],
      ["radaris", "Radaris", "Collects public records and social profiles.", "https://radaris.com/control/privacy", "Find your profile and choose Control Information, then remove it."],
      ["nuwber", "Nuwber", "People search with addresses and relatives.", "https://nuwber.com/removal/link", "Paste the address of your profile and confirm by email."],
      ["thatsthem", "ThatsThem", "Free people and phone search.", "https://thatsthem.com/optout", "Fill in the details as they appear on your listing."],
      ["usphonebook", "USPhonebook", "Reverse phone lookup site.", "https://www.usphonebook.com/opt-out", "Search your name, find your listing and remove it."],
      ["familytreenow", "FamilyTreeNow", "Genealogy site that shows living people and relatives.", "https://www.familytreenow.com/optout", "Search your record and click Opt Out."],
      ["acxiom", "Acxiom", "A large marketing data broker that sells data to advertisers.", "https://isapps.acxiom.com/optout/optout.aspx", "Fill in the form for each address and email you use."],
      ["optout-prescreen", "Prescreened credit and insurance offers", "Stops companies using your credit file to send you offers. Official site of the credit bureaus.", "https://www.optoutprescreen.com", "Choose the 5 year opt out online."],
      ["dnc-us", "National Do Not Call Registry", "Cuts legitimate telemarketing calls, so the ones you still get are more likely to be scams.", "https://www.donotcall.gov", "Register your home and mobile numbers."],
      ["ca-drop", "California residents: one request to all brokers", "California's Delete Act lets residents ask every registered data broker to delete their data in one go.", "https://cppa.ca.gov", "On the California Privacy Protection Agency site, look for the data broker deletion platform (DROP)."],
    ],
    uk: [
      ["open-register", "Opt out of the open register", "Your council can sell the open version of the electoral register to anyone. Opting out keeps you on the vote list.", "https://www.gov.uk/electoral-register/opt-out-of-the-open-register", "Find your council and ask to be removed from the open register."],
      ["192", "192.com", "The best known UK people search site, using the open register and other sources.", "https://www.192.com", "Use the privacy or remove my details link at the bottom of the site and follow the steps."],
      ["tps", "Telephone Preference Service", "Free official register to stop unwanted sales calls.", "https://www.tpsonline.org.uk/register", "Register your landline and mobile numbers."],
      ["mps", "Mailing Preference Service", "Reduces addressed junk mail from companies you have not dealt with.", "https://www.mpsonline.org.uk", "Register your name and address."],
      ["ico-erase", "Your right to have data deleted", "Under UK GDPR you can ask any company to delete your data. Use the letter generator below.", "https://ico.org.uk/for-the-public/", "If a company ignores you for over a month, you can complain to the ICO."],
    ],
    au: [
      ["dnc-au", "Do Not Call Register", "Free official register that blocks most telemarketing calls to your numbers.", "https://www.donotcall.gov.au", "Register your landline and mobile. It lasts indefinitely."],
      ["silent", "Unlisted (silent) number", "Stops your landline appearing in the White Pages and directory assistance.", "https://www.whitepages.com.au", "Ask your phone provider for an unlisted or silent number. Some providers charge a small fee."],
      ["aec", "Silent elector", "If being on the public electoral roll puts you or your family at risk, you can ask for your address to be hidden.", "https://www.aec.gov.au", "Search the AEC site for silent elector and apply with the form."],
      ["app7", "Stop direct marketing", "Under the Privacy Act, any business must stop using your details for marketing if you ask. Use the letter generator below.", "https://www.oaic.gov.au/privacy/your-privacy-rights", "Send the letter to each company that keeps contacting you."],
      ["oaic", "Complain to the OAIC", "If a company refuses to stop, the privacy regulator can step in for free.", "https://www.oaic.gov.au/privacy/privacy-complaints", "Complain to the company first, wait 30 days, then lodge a complaint."],
    ],
    it: [
      ["rpo", "Registro pubblico delle opposizioni", "The free official register that stops telemarketing on landlines and mobiles, and cancels consents you gave in the past.", "https://www.registrodelleopposizioni.it", "Register your numbers online. You can renew it any time to cancel old consents again."],
      ["elenchi", "Public phone directories (Pagine Bianche)", "Your landline can appear in public directories unless you ask not to.", "https://www.paginebianche.it", "Ask your phone operator to remove your number from public directories (the elenchi telefonici form)."],
      ["gdpr17", "Right to erasure (GDPR article 17)", "You can ask any company to delete your data. Use the letter generator below, in Italian.", "https://www.garanteprivacy.it", "If a company does not reply within a month, you can complain to the Garante."],
      ["garante", "Complain to the Garante Privacy", "The Italian privacy authority handles complaints about companies that ignore your requests.", "https://www.garanteprivacy.it", "Search the site for reclamo to find the complaint form."],
    ],
  };
  const TABS = [["all", "Everywhere"], ["us", "USA"], ["uk", "UK"], ["au", "Australia"], ["it", "Italy"]];
  const KEY = "ey-removal";
  let done = {};
  try { done = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { done = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} };

  function defaultTab() {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (/^Australia\//.test(tz)) return "au";
    if (/^Europe\/(Rome|Vatican|San_Marino)$/.test(tz)) return "it";
    if (/^Europe\/(London|Belfast)$/.test(tz)) return "uk";
    if (/^America\/|^US\//.test(tz)) return "us";
    return SS.lang === "it" ? "it" : "all";
  }

  let cur = "all";
  function render() {
    const list = LISTS[cur];
    const n = list.filter((x) => done[x[0]]).length;
    $("rm-prog").innerHTML = '<div class="rm-bar"><i style="width:' + Math.round((n / list.length) * 100) + '%"></i></div><span>' + esc(T("{n} of {t} done").replace("{n}", n).replace("{t}", list.length)) + "</span>";
    $("rm-list").innerHTML = list.map(([id, name, what, url, how]) =>
      '<div class="rm-item' + (done[id] ? " done" : "") + '"><label class="rm-check"><input type="checkbox" data-id="' + id + '"' + (done[id] ? " checked" : "") + '><span class="sr-only">' + esc(T("Done")) + "</span></label>" +
      '<div class="rm-body"><h4 translate="no">' + esc(name) + "</h4><p>" + esc(T(what)) + '</p><p class="rm-how">' + SS.icon("listCheck") + "<span>" + esc(T(how)) + "</span></p></div>" +
      '<a class="btn btn-ghost btn-sm rm-go" data-ev="removal-optout-open" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(T("Open")) + SS.icon("external") + "</a></div>").join("");
    $("rm-list").querySelectorAll("input[type=checkbox]").forEach((c) => c.addEventListener("change", () => {
      if (c.checked) done[c.dataset.id] = 1; else delete done[c.dataset.id];
      save(); render();
    }));
    document.querySelectorAll("#rm-tabs button").forEach((b) => { b.classList.toggle("on", b.dataset.t === cur); b.setAttribute("aria-selected", b.dataset.t === cur ? "true" : "false"); });
    const law = { all: "gdpr", us: "ccpa", uk: "gdpr", au: "au", it: "it" }[cur];
    if (!$("rm-law").dataset.touched) $("rm-law").value = law;
    letter();
  }

  // ---------- Letter generator ----------
  function letter() {
    const name = $("rm-name").value.trim() || T("[Your full name]");
    const email = $("rm-email").value.trim() || T("[Your email]");
    const extra = $("rm-extra").value.trim();
    const law = $("rm-law").value;
    let subject, body;
    if (law === "it") {
      subject = "Richiesta di cancellazione dei dati personali (art. 17 GDPR)";
      body = "Gentile Responsabile della protezione dei dati,\n\nai sensi dell'articolo 17 del Regolamento (UE) 2016/679 (GDPR) chiedo la cancellazione di tutti i dati personali che mi riguardano in vostro possesso, e ai sensi dell'articolo 21 mi oppongo a qualsiasi trattamento per finalità di marketing.\n\nVi chiedo inoltre di comunicare la richiesta di cancellazione a eventuali terzi a cui avete trasmesso i miei dati (art. 19 GDPR).\n\nPer identificarmi:\nNome e cognome: " + name + "\nEmail: " + email + (extra ? "\nAltri dati utili: " + extra : "") + "\n\nVi prego di confermare per iscritto l'avvenuta cancellazione entro un mese dal ricevimento, come previsto dall'articolo 12 del GDPR. In mancanza di risposta mi riservo di presentare reclamo al Garante per la protezione dei dati personali.\n\nCordiali saluti,\n" + name;
    } else if (law === "ccpa") {
      subject = "Request to delete my personal information and opt out of sale or sharing";
      body = "Hello,\n\nI am requesting that you delete all personal information you hold about me and that you stop selling or sharing my personal information. If I am a California resident, this request is made under the California Consumer Privacy Act (CCPA/CPRA). If not, I ask you to honour it anyway.\n\nPlease also remove any public listing or profile about me, and tell any third parties you shared my data with to delete it too.\n\nTo identify me:\nFull name: " + name + "\nEmail: " + email + (extra ? "\nOther details: " + extra : "") + "\n\nPlease confirm in writing when this is done.\n\nThank you,\n" + name;
    } else if (law === "au") {
      subject = "Request to stop direct marketing and delete my personal information";
      body = "Hello,\n\nUnder Australian Privacy Principle 7 of the Privacy Act 1988, I ask you to stop using or disclosing my personal information for direct marketing, and to stop sharing it with other organisations for that purpose.\n\nI also ask you to tell me where you obtained my details, and to destroy or de-identify any personal information you no longer need, as required by Australian Privacy Principle 11.\n\nTo identify me:\nFull name: " + name + "\nEmail: " + email + (extra ? "\nOther details: " + extra : "") + "\n\nPlease confirm in writing within 30 days. If I do not hear back, I may lodge a complaint with the Office of the Australian Information Commissioner.\n\nKind regards,\n" + name;
    } else {
      subject = "Request for erasure of my personal data (GDPR article 17)";
      body = "Dear Data Protection Officer,\n\nUnder Article 17 of the General Data Protection Regulation (GDPR / UK GDPR), I request that you erase all personal data you hold about me. Under Article 21, I also object to any processing of my data for direct marketing.\n\nPlease also inform any third parties you have shared my data with about this request (Article 19).\n\nTo identify me:\nFull name: " + name + "\nEmail: " + email + (extra ? "\nOther details: " + extra : "") + "\n\nPlease confirm the erasure in writing within one month, as required by Article 12. If I do not receive a reply, I may complain to the data protection authority.\n\nKind regards,\n" + name;
    }
    $("rm-subject").textContent = subject;
    $("rm-letter").textContent = body;
    $("rm-mail").href = "mailto:?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const tabs = $("rm-tabs");
    if (!tabs) return;
    tabs.innerHTML = TABS.map(([k, l]) => '<button type="button" role="tab" data-t="' + k + '">' + esc(T(l)) + "</button>").join("");
    tabs.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { cur = b.dataset.t; render(); }));
    ["rm-name", "rm-email", "rm-extra"].forEach((id) => $(id).addEventListener("input", letter));
    $("rm-law").addEventListener("change", () => { $("rm-law").dataset.touched = "1"; letter(); });
    $("rm-copy").addEventListener("click", () => { SS.event("removal-letter-copy"); SS.copyText($("rm-subject").textContent + "\n\n" + $("rm-letter").textContent); });
    $("rm-reset").addEventListener("click", () => { LISTS[cur].forEach((x) => delete done[x[0]]); save(); render(); });
    const h = location.hash.replace("#", "");
    cur = LISTS[h] ? h : defaultTab();
    render();
  });
})();
