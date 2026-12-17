/* Cyber incident news. Newest first is not required: the page sorts by date.
   Each item: d = date it became public (YYYY-MM-DD), c = AU, UK, US, IT, EU or WW (worldwide),
   org = who was hit, k = breach | attack | outage, un = true when the key facts are still claims or unconfirmed,
   en / it = { t: headline, s: what happened, who: who is affected, todo: what to do },
   src = source name, u = source link.
   Written in our own words from the source. Never add an item without a real source. */
window.NEWS = {
  updated: "2026-12-18",
  items: [
    {
      d: "2026-12-15", c: "AU", org: "ForHealth", k: "breach",
      en: { t: "ForHealth medical group confirms a cyber incident",
        s: "ForHealth, a Sydney based group that runs more than 95 medical centres, says it found a cyber security incident on 8 December. Early checks show some personal information was accessed, and outside experts are still working out what was taken and how many people are affected. It spoke out a day after an extortion group claimed the attack online.",
        who: "Patients of ForHealth medical centres. The number of people affected has not been given.",
        todo: "Be careful with calls, texts and emails that mention your doctor, appointments or Medicare, especially from numbers or addresses you do not know. Never share bank details or codes with someone who contacts you first." },
      it: { t: "Il gruppo medico ForHealth conferma un incidente informatico",
        s: "ForHealth, gruppo con sede a Sydney che gestisce più di 95 centri medici, dice di aver scoperto un incidente di sicurezza informatica l'8 dicembre. Le prime verifiche indicano che sono stati consultati alcuni dati personali, e esperti esterni stanno ancora capendo cosa è stato preso e quante persone sono coinvolte. L'azienda ha parlato il giorno dopo che un gruppo di estorsori aveva rivendicato l'attacco online.",
        who: "Pazienti dei centri medici ForHealth. Il numero delle persone coinvolte non è stato comunicato.",
        todo: "Fai attenzione a chiamate, SMS ed email che parlano del tuo medico, di appuntamenti o di Medicare, soprattutto da numeri o indirizzi che non conosci. Non dare mai dati bancari o codici a chi ti contatta per primo." },
      src: "Cyber Daily", u: "https://www.cyberdaily.au/security/14590-exclusive-aussie-healthcare-provider-forhealth-discloses-cyber-security-incident"
    },
    {
      d: "2026-12-02", c: "US", org: "Osaic Wealth", k: "breach",
      en: { t: "Osaic Wealth breach exposes data of 3.3 million people",
        s: "US wealth management firm Osaic says an attacker was in its systems between 1 and 9 November and accessed client data. A filing with the Texas breach portal lists 3,336,120 people in total. Names, Social Security numbers and account numbers were exposed. Osaic says passwords and details that allow direct access to accounts were not. It has fixed the weakness and is offering free credit monitoring.",
        who: "Osaic Wealth clients in the US. About 3.3 million people.",
        todo: "If you get a letter from Osaic, sign up for the free credit monitoring. Consider a credit freeze, watch your accounts and be wary of calls or emails about your investments." },
      it: { t: "La violazione di Osaic Wealth espone i dati di 3,3 milioni di persone",
        s: "La società statunitense di gestione patrimoniale Osaic dice che un attaccante è stato nei suoi sistemi tra l'1 e il 9 novembre e ha avuto accesso ai dati dei clienti. Una comunicazione al portale delle violazioni del Texas indica 3.336.120 persone in totale. Sono stati esposti nomi, numeri di previdenza sociale (Social Security) e numeri di conto. Osaic dice che password e dati che permettono di accedere direttamente ai conti non sono coinvolti. Ha corretto la falla e offre il monitoraggio del credito gratuito.",
        who: "Clienti di Osaic Wealth negli Stati Uniti. Circa 3,3 milioni di persone.",
        todo: "Se ricevi una lettera da Osaic, attiva il monitoraggio del credito gratuito. Valuta il blocco del credito, controlla i tuoi conti e diffida di chiamate o email sui tuoi investimenti." },
      src: "BleepingComputer", u: "https://www.bleepingcomputer.com/news/security/osaic-wealth-data-breach-impacts-personal-info-of-33-million-people/"
    },
    {
      d: "2026-12-02", c: "WW", org: "Foxconn", k: "attack", un: true,
      en: { t: "Foxconn confirms servers were hacked as a gang demands 15 million dollars",
        s: "Electronics maker Foxconn confirmed that some of its servers were compromised and says its systems are now secure, with no files locked by ransomware. A group called WhiteArmor claims it stole more than 30,000 files and is demanding a 15 million dollar ransom, threatening to publish the data on 19 December. Foxconn has not said whether any data was taken.",
        who: "Possibly Foxconn staff and business partners. Nothing about customers is confirmed.",
        todo: "Nothing to do for most people. If you work with Foxconn, be wary of unexpected emails about invoices, payments or file sharing." },
      it: { t: "Foxconn conferma l'attacco ai server, una banda chiede 15 milioni di dollari",
        s: "Il produttore di elettronica Foxconn ha confermato che alcuni suoi server sono stati compromessi e dice che ora i sistemi sono sicuri, senza file bloccati da ransomware. Un gruppo chiamato WhiteArmor sostiene di aver rubato oltre 30.000 file e chiede un riscatto di 15 milioni di dollari, minacciando di pubblicare i dati il 19 dicembre. Foxconn non ha detto se siano stati sottratti dati.",
        who: "Forse dipendenti e partner commerciali di Foxconn. Non c'è nulla di confermato sui clienti.",
        todo: "Per la maggior parte delle persone non serve fare nulla. Se lavori con Foxconn, diffida di email inattese su fatture, pagamenti o condivisione di file." },
      src: "The Record", u: "https://therecord.media/accenture-foxconn-ransomware-cyber"
    },
    {
      d: "2026-11-26", c: "UK", org: "DWP (Universal Credit)", k: "outage",
      en: { t: "Cyber attack takes DWP and Universal Credit online services offline",
        s: "The UK Department for Work and Pensions took some online services offline on 26 November after spotting a deliberate attempt to break into its systems, which it later said was helped by AI tools. Universal Credit online came back from 2 December, and other services such as State Pension, PIP and Pension Credit applications returned over the following days. Benefit and pension payments kept going. Investigators say they have found no evidence that customer data or passwords were taken, but the inquiry is ongoing.",
        who: "People in the UK who use DWP online services, including Universal Credit.",
        todo: "Log in only through GOV.UK. DWP will not text or email you a link asking for bank details. Ignore messages that offer catch up payments or say your benefits are blocked because of the attack." },
      it: { t: "Un attacco informatico spegne i servizi online del DWP e di Universal Credit",
        s: "Il Department for Work and Pensions britannico ha spento alcuni servizi online il 26 novembre dopo aver notato un tentativo deliberato di entrare nei suoi sistemi, che in seguito ha detto essere stato aiutato da strumenti di intelligenza artificiale. Universal Credit online è tornato dal 2 dicembre, e altri servizi come le domande per pensione statale, PIP e Pension Credit sono tornati nei giorni successivi. I pagamenti di sussidi e pensioni sono continuati. Gli investigatori dicono di non aver trovato prove del furto di dati o password dei clienti, ma l'indagine è ancora aperta.",
        who: "Chi nel Regno Unito usa i servizi online del DWP, compreso Universal Credit.",
        todo: "Accedi solo da GOV.UK. Il DWP non ti manderà SMS o email con link che chiedono dati bancari. Ignora i messaggi che offrono arretrati o dicono che i tuoi sussidi sono bloccati a causa dell'attacco." },
      src: "LBC", u: "https://www.lbc.co.uk/article/dwp-cyber-attack-services-online-5Hjdp49_2/"
    },
    {
      d: "2026-12-16", c: "US", org: "US Justice Department", k: "breach", un: true,
      en: { t: "US Justice Department emergency alert system breached",
        s: "The US Justice Department says a legacy system was hit and is now offline. Security firm Gambit Security says attackers broke into the department's emergency alert system, which is used to contact staff in emergencies, through the NemesIIS flaw in Microsoft IIS servers. Gambit believes the stolen data includes staff phone numbers and text messages. The department has not confirmed what, if anything, was taken.",
        who: "Possibly Justice Department staff whose details were in the alert system.",
        todo: "Nothing to do for most people. If you run Microsoft IIS servers, install the patch Microsoft released on 8 December for NemesIIS and check for signs of a break in." },
      it: { t: "Violato il sistema di allerta d'emergenza del Dipartimento di Giustizia USA",
        s: "Il Dipartimento di Giustizia degli Stati Uniti dice che è stato colpito un vecchio sistema, ora spento. L'azienda di sicurezza Gambit Security dice che gli attaccanti sono entrati nel sistema di allerta d'emergenza, usato per avvisare il personale, sfruttando la falla NemesIIS dei server Microsoft IIS. Gambit ritiene che i dati rubati comprendano numeri di telefono e messaggi di testo del personale. Il Dipartimento non ha confermato cosa sia stato eventualmente sottratto.",
        who: "Forse il personale del Dipartimento di Giustizia i cui dati erano nel sistema di allerta.",
        todo: "Per la maggior parte delle persone non serve fare nulla. Se gestisci server Microsoft IIS, installa la correzione per NemesIIS pubblicata da Microsoft l'8 dicembre e controlla se ci sono segni di intrusione." },
      src: "BleepingComputer", u: "https://www.bleepingcomputer.com/news/security/us-justice-department-confirms-cyberattack-amid-ai-hacking-wave/"
    },
    {
      d: "2026-12-16", c: "WW", org: "OMEGA", k: "breach",
      en: { t: "OMEGA online store customer details exposed",
        s: "Swiss watchmaker OMEGA says attackers used a flaw in a third party module that linked its online store to payment providers. Names, email addresses, phone numbers and purchase amounts for orders placed between 2017 and 2021 were exposed. Card details, bank details and passwords were not. OMEGA shut its online store and fixed the flaw. It has not said how many customers are affected.",
        who: "People who bought from the OMEGA online store between 2017 and 2021. The number has not been given.",
        todo: "Be wary of emails or calls about your watch, an order or a refund. Change your MyOmega password, and change it anywhere else you used the same one." },
      it: { t: "Esposti i dati dei clienti del negozio online di OMEGA",
        s: "L'orologiaio svizzero OMEGA dice che gli attaccanti hanno sfruttato una falla in un modulo di terze parti che collegava il negozio online ai sistemi di pagamento. Sono stati esposti nomi, indirizzi email, numeri di telefono e importi degli acquisti per gli ordini fatti tra il 2017 e il 2021. Carte, conti e password no. OMEGA ha chiuso il negozio online e ha corretto la falla. Non ha detto quanti clienti siano coinvolti.",
        who: "Chi ha comprato dal negozio online di OMEGA tra il 2017 e il 2021. Il numero non è stato comunicato.",
        todo: "Diffida di email o chiamate sul tuo orologio, su un ordine o su un rimborso. Cambia la password di MyOmega e cambiala ovunque hai usato la stessa." },
      src: "BleepingComputer", u: "https://www.bleepingcomputer.com/news/security/luxury-watchmaker-omega-discloses-data-breach-impacting-customers/"
    },
    {
      d: "2026-12-16", c: "AU", org: "Origin Energy (customer portal)", k: "breach",
      en: { t: "Origin Energy finds a second breach, this time in its customer portal",
        s: "Origin Energy told the ASX that someone got into customer information through its online customer portal. Early checks show names, addresses and phone numbers were accessed. Origin says this is separate from the 1Bill breach it disclosed on 14 December. It says it found how the system was accessed and has secured it, but it has not said how many customers are affected.",
        who: "Origin Energy customers who use the online portal. The number has not been given.",
        todo: "Be wary of emails, texts and calls that claim to be from Origin, especially about bills, refunds or overdue payments. Pay bills only through the Origin website or app you already use." },
      it: { t: "Origin Energy scopre una seconda violazione, questa volta nel portale clienti",
        s: "Origin Energy ha comunicato all'ASX che qualcuno ha avuto accesso ai dati dei clienti tramite il portale online. Le prime verifiche indicano che sono stati consultati nomi, indirizzi e numeri di telefono. Origin dice che è un caso separato dalla violazione di 1Bill resa nota il 14 dicembre. Dice di aver capito come è avvenuto l'accesso e di aver messo in sicurezza il sistema, ma non ha detto quanti clienti siano coinvolti.",
        who: "Clienti di Origin Energy che usano il portale online. Il numero non è stato comunicato.",
        todo: "Diffida di email, SMS e chiamate che sembrano di Origin, soprattutto se parlano di bollette, rimborsi o pagamenti scaduti. Paga le bollette solo dal sito o dall'app di Origin che usi già." },
      src: "Insurance Journal", u: "https://www.insurancejournal.com/news/international/2026/12/16/896067.htm"
    },
    {
      d: "2026-12-16", c: "AU", org: "Corrective Services NSW", k: "breach",
      en: { t: "Prisoner records accessed in a Corrective Services NSW booking system",
        s: "Corrective Services NSW says an attacker got into Just Connect, the system people use to book visits and online training, through an unsecured connection point (API). The minister said the data includes names and where offenders are or were held, with more than 500,000 unique data sets, some of them out of date. He said visitor, victim and staff details were not accessed. The commissioner said the attacker probably had access for about nine hours. The system has been taken offline.",
        who: "Current and past offenders in NSW. The government says visitors, victims and staff were not affected.",
        todo: "If you or a family member has been in NSW custody, be wary of messages or calls that mention prison records or ask for money or details. If you are worried about your safety, contact Corrective Services NSW or the police on numbers you already know." },
      it: { t: "Consultati dati di detenuti in un sistema di prenotazione di Corrective Services NSW",
        s: "Corrective Services NSW dice che un attaccante è entrato in Just Connect, il sistema usato per prenotare visite e formazione online, tramite un punto di accesso non protetto (API). Secondo il ministro, i dati comprendono nomi e luoghi in cui i detenuti si trovano o si trovavano, con oltre 500.000 insiemi di dati unici, alcuni non aggiornati. Ha detto che non sono stati consultati dati di visitatori, vittime e personale. Il commissario ha detto che l'attaccante ha avuto accesso per circa nove ore. Il sistema è stato spento.",
        who: "Detenuti attuali ed ex detenuti nel NSW. Il governo dice che visitatori, vittime e personale non sono coinvolti.",
        todo: "Se tu o un familiare siete stati detenuti nel NSW, diffida di messaggi o chiamate che citano dati carcerari o chiedono soldi o informazioni. Se temi per la tua sicurezza, contatta Corrective Services NSW o la polizia a numeri che conosci già." },
      src: "ABC News", u: "https://www.abc.net.au/news/2026-12-16/nsw-ai-threat-legal-aid-nsw-police-cyber-attack/107505080"
    },
    {
      d: "2026-12-16", c: "IT", org: "Brunello Cucinelli", k: "attack", un: true,
      en: { t: "Brunello Cucinelli confirms an attack as a criminal group claims data theft",
        s: "Italian fashion house Brunello Cucinelli says it found a cyber incident on 15 December on the server that hosts its investor website. It says stores and business systems kept working normally. A group called Emperador claims it stole job applications, shipping and order details and investor alert sign ups, and is asking for a ransom. The company is checking these claims with the police, CSIRT Italia and the data protection authority.",
        who: "Possibly people who applied for jobs, placed orders or signed up for investor alerts. Nothing is confirmed yet.",
        todo: "If you have shopped with or applied to Brunello Cucinelli, be wary of emails about orders, deliveries or job offers that ask for payment or personal details." },
      it: { t: "Brunello Cucinelli conferma un attacco, un gruppo criminale rivendica il furto di dati",
        s: "La casa di moda Brunello Cucinelli dice di aver scoperto il 15 dicembre un incidente informatico sul server che ospita il sito per gli investitori. Dice che negozi e sistemi aziendali hanno continuato a funzionare normalmente. Un gruppo chiamato Emperador sostiene di aver rubato candidature di lavoro, dati di spedizioni e ordini e iscrizioni agli avvisi per gli investitori, e chiede un riscatto. L'azienda sta verificando queste affermazioni con la Polizia di Stato, il CSIRT Italia e il Garante privacy.",
        who: "Forse chi si è candidato, ha fatto ordini o si è iscritto agli avvisi per gli investitori. Non c'è ancora nulla di confermato.",
        todo: "Se hai fatto acquisti o ti sei candidato da Brunello Cucinelli, diffida di email su ordini, consegne o offerte di lavoro che chiedono pagamenti o dati personali." },
      src: "ANSA", u: "https://www.ansa.it/umbria/notizie/2026/12/16/attacco-informatico-emperador-a-cucinelli-nessun-impatto-sulloperativita_7619b9ac-09e6-4134-88aa-dcd361a70763.html"
    },
    {
      d: "2026-12-15", c: "IT", org: "Mondo Convenienza", k: "breach",
      en: { t: "Mondo Convenienza customer order details copied",
        s: "Italian furniture retailer Mondo Convenienza says an attacker got into its systems on 29 November and copied order data, including names, phone numbers and email addresses. It found out on 5 December. Card details and website passwords were not accessed. The company has told the data protection authority and the police.",
        who: "Mondo Convenienza customers who placed orders. The number has not been given.",
        todo: "Be wary of emails, calls or texts that mention your order or delivery and ask for payment or personal details. Contact Mondo Convenienza only through its official website or a store." },
      it: { t: "Copiati i dati degli ordini dei clienti di Mondo Convenienza",
        s: "Mondo Convenienza dice che un attaccante è entrato nei suoi sistemi il 29 novembre e ha copiato dati degli ordini, tra cui nomi, numeri di telefono e indirizzi email. L'azienda se ne è accorta il 5 dicembre. Non sono stati consultati dati delle carte né password del sito. L'azienda ha avvisato il Garante privacy e le forze dell'ordine.",
        who: "Clienti di Mondo Convenienza che hanno fatto ordini. Il numero non è stato comunicato.",
        todo: "Diffida di email, chiamate o SMS che citano il tuo ordine o la consegna e chiedono pagamenti o dati personali. Contatta Mondo Convenienza solo dal sito ufficiale o in negozio." },
      src: "ANSA", u: "https://www.ansa.it/sito/notizie/cronaca/2026/12/15/attacco-hacker-a-mondo-convenienza-acquisiti-dati-su-ordini-clienti_7b595bd2-bc2d-40da-b41a-debbfa9f5913.html"
    },
    {
      d: "2026-12-11", c: "UK", org: "Tesco (Whoosh)", k: "breach",
      en: { t: "Tesco Whoosh customer details exposed in a delivery partner breach",
        s: "Tesco says a breach at one of the delivery partners for its Whoosh rapid delivery service may have exposed the names, addresses, phone numbers and dates of birth of some Whoosh customers. Payment details and account passwords were not affected, and Tesco says its own systems were not hit. Tesco has moved Whoosh orders to other delivery firms and has not said how many people are affected.",
        who: "Some Tesco Whoosh customers. Tesco has contacted those who may be affected.",
        todo: "Be wary of calls, texts or emails that claim to be Tesco or a delivery firm, especially ones that know your address or birthday. Never give your password or card details to someone who contacts you. Check your account only through the official app or website." },
      it: { t: "Esposti i dati dei clienti Tesco Whoosh tramite un partner delle consegne",
        s: "Tesco dice che una violazione presso uno dei partner delle consegne del servizio rapido Whoosh potrebbe aver esposto nomi, indirizzi, numeri di telefono e date di nascita di alcuni clienti Whoosh. Dati di pagamento e password non sono coinvolti, e Tesco dice che i suoi sistemi non sono stati colpiti. Tesco ha affidato gli ordini Whoosh ad altre aziende di consegna e non ha detto quante persone siano coinvolte.",
        who: "Alcuni clienti Tesco Whoosh. Tesco ha contattato chi potrebbe essere coinvolto.",
        todo: "Diffida di chiamate, SMS o email che sembrano di Tesco o di un corriere, soprattutto se conoscono il tuo indirizzo o la tua data di nascita. Non dare mai password o dati della carta a chi ti contatta. Controlla il tuo account solo dall'app o dal sito ufficiale." },
      src: "Grocery Gazette", u: "https://www.grocerygazette.co.uk/2026/12/11/tesco-diverts-whoosh-orders-after-delivery-partner-hit-by-data-breach/"
    },
    {
      d: "2026-12-08", c: "AU", org: "nib (World Nomads)", k: "breach",
      en: { t: "World Nomads travel insurance customer details accessed",
        s: "nib says someone got into a web service it runs for World Nomads travel insurance. It found the access on 8 December, took the service offline and says the incident is contained. First and last names, dates of birth and email addresses were accessed. nib says no bank or card details, medical, travel or claims information was involved, and its health insurance customers are not affected. nib sold World Nomads in September but still runs this service for the new owner.",
        who: "World Nomads travel insurance customers. The number has not been given.",
        todo: "Be wary of emails about your policy, claims or refunds that ask you to click a link or pay. Log in only through the World Nomads website you already use. Watch for scams that use your date of birth to sound real." },
      it: { t: "Consultati i dati dei clienti dell'assicurazione viaggi World Nomads",
        s: "nib dice che qualcuno è entrato in un servizio web che gestisce per l'assicurazione viaggi World Nomads. Ha scoperto l'accesso l'8 dicembre, ha spento il servizio e dice che l'incidente è contenuto. Sono stati consultati nomi, cognomi, date di nascita e indirizzi email. nib dice che non sono coinvolti dati bancari o di carte, né dati medici, di viaggio o sui sinistri, e che i clienti della sua assicurazione sanitaria non sono colpiti. nib ha venduto World Nomads a settembre ma gestisce ancora questo servizio per il nuovo proprietario.",
        who: "Clienti dell'assicurazione viaggi World Nomads. Il numero non è stato comunicato.",
        todo: "Diffida di email su polizza, sinistri o rimborsi che chiedono di cliccare un link o di pagare. Accedi solo dal sito di World Nomads che usi già. Attenzione alle truffe che usano la tua data di nascita per sembrare vere." },
      src: "Cyber Daily", u: "https://www.cyberdaily.au/security/14592-nib-confirms-world-nomads-cyber-incident-service-taken-offline"
    },
    {
      d: "2026-12-16", c: "AU", org: "Universal Store", k: "breach",
      en: { t: "Universal Store confirms a breach of customer and staff data",
        s: "Fashion retailer Universal Store told the ASX that an outside party accessed a database holding personal information about customers and employees. It found out on 11 December and has told the privacy regulator and the Australian Cyber Security Centre. It has not said how many people are affected or what details were in the database. Stores and online shopping are trading normally.",
        who: "Universal Store customers and staff. The number is not known yet.",
        todo: "Watch for emails or texts that claim to be from Universal Store and offer refunds, vouchers or account checks. Do not click their links. Use the official website or app instead." },
      it: { t: "Universal Store conferma una violazione dei dati di clienti e personale",
        s: "Il rivenditore di moda Universal Store ha comunicato alla Borsa australiana che una parte esterna ha avuto accesso a un database con dati personali di clienti e dipendenti. Lo ha scoperto l'11 dicembre e ha informato l'autorità per la privacy e l'Australian Cyber Security Centre. Non ha detto quante persone siano coinvolte né quali dati contenesse il database. Negozi e vendite online funzionano normalmente.",
        who: "Clienti e personale di Universal Store. Il numero non è ancora noto.",
        todo: "Diffida di email o SMS che dicono di arrivare da Universal Store e offrono rimborsi, buoni o verifiche dell'account. Non cliccare i link. Usa invece il sito o l'app ufficiale." },
      src: "SmartCompany", u: "https://www.smartcompany.com.au/retail/universal-store-confirms-data-breach-involving-customers-and-employees/"
    },
    {
      d: "2026-12-16", c: "AU", org: "Yotpo (David Jones, Rip Curl, Kathmandu, LSKD and more)", k: "breach",
      en: { t: "Yotpo breach exposes shoppers of David Jones, Rip Curl, Kathmandu, LSKD and other brands",
        s: "Yotpo, a company that runs product reviews and loyalty programs for online shops, says someone accessed one of its internal systems and downloaded order data. Depending on the shop, this may include names, emails, phone numbers and order details. The list of brands that have warned customers keeps growing and now includes David Jones, LSKD, Quad Lock, Kathmandu, Rip Curl, Purebaby, Sportscraft, Antler, Kikki.K and P.E Nation. Yotpo says the breach was contained by 14 December. Passwords and payment details were not affected.",
        who: "Online shoppers of David Jones, LSKD, Quad Lock, Kathmandu, Rip Curl, Oboz, Purebaby, Sportscraft, Antler and other shops that use Yotpo, in Australia and overseas.",
        todo: "Expect fake emails about orders, reviews or rewards that use your name and address. Do not click their links. Go to the shop's website directly to check any order." },
      it: { t: "La violazione di Yotpo espone i clienti di David Jones, Rip Curl, Kathmandu, LSKD e altri marchi",
        s: "Yotpo, un'azienda che gestisce recensioni e programmi fedeltà per i negozi online, dice che qualcuno è entrato in uno dei suoi sistemi interni e ha scaricato dati degli ordini. A seconda del negozio possono esserci nomi, email, numeri di telefono e dettagli degli ordini. L'elenco dei marchi che hanno avvisato i clienti continua a crescere e ora comprende David Jones, LSKD, Quad Lock, Kathmandu, Rip Curl, Purebaby, Sportscraft, Antler, Kikki.K e P.E Nation. Yotpo dice che la violazione è stata contenuta entro il 14 dicembre. Password e dati di pagamento non sono stati toccati.",
        who: "Chi compra online da David Jones, LSKD, Quad Lock, Kathmandu, Rip Curl, Oboz, Purebaby, Sportscraft, Antler e altri negozi che usano Yotpo, in Australia e all'estero.",
        todo: "Aspettati email false su ordini, recensioni o premi che usano il tuo nome e indirizzo. Non cliccare i link. Vai direttamente sul sito del negozio per controllare gli ordini." },
      src: "SmartCompany", u: "https://www.smartcompany.com.au/information-technology/yotpo-breach-exposes-customer-data-for-rip-curl-purebaby-antler-and-more/"
    },
    {
      d: "2026-12-15", c: "AU", org: "Legal Aid NSW", k: "breach",
      en: { t: "Legal Aid NSW documents accessed after a fake IT support call",
        s: "Someone pretending to be an IT worker called Legal Aid NSW and got access to documents on its computers. The state's chief cyber security officer has declared it a major incident. Legal Aid NSW has not yet said which documents or whose information was accessed.",
        who: "Possibly Legal Aid NSW clients, including people in family, criminal or domestic violence matters. Nothing about specific people is confirmed yet.",
        todo: "If you are a Legal Aid NSW client, be wary of calls, emails or texts that mention your case. Contact your lawyer or Legal Aid NSW only on numbers you already know. If your safety may be at risk, speak to your lawyer or the police." },
      it: { t: "Consultati documenti di Legal Aid NSW dopo una finta chiamata dell'assistenza informatica",
        s: "Una persona che fingeva di essere un tecnico informatico ha chiamato Legal Aid NSW e ha ottenuto l'accesso a documenti sui suoi computer. Il responsabile della sicurezza informatica dello Stato lo ha dichiarato un incidente grave. Legal Aid NSW non ha ancora detto quali documenti o dati di chi siano stati consultati.",
        who: "Forse clienti di Legal Aid NSW, comprese persone coinvolte in cause familiari, penali o di violenza domestica. Non c'è ancora nulla di confermato su persone specifiche.",
        todo: "Se sei cliente di Legal Aid NSW, diffida di chiamate, email o SMS che citano la tua causa. Contatta il tuo avvocato o Legal Aid NSW solo a numeri che conosci già. Se la tua sicurezza può essere a rischio, parlane con il tuo avvocato o con la polizia." },
      src: "ABC News", u: "https://www.abc.net.au/news/2026-12-15/nsw-tafe-cyber-security-saga-unauthorised-information-accessed/107503112"
    },
    {
      d: "2026-12-15", c: "AU", org: "TAFE NSW", k: "breach",
      en: { t: "TAFE NSW student and staff login details accessed",
        s: "TAFE NSW confirmed unauthorised access to the email addresses and TAFE user IDs of about 1,600 students and staff. Their passwords were changed automatically. TAFE NSW says there is no evidence that any data was taken from its systems.",
        who: "About 1,600 TAFE NSW students and staff.",
        todo: "If you are a TAFE NSW student or staff member, set a new strong password if asked and turn on two step sign in. Be wary of emails that ask you to log in through a link." },
      it: { t: "Consultati i dati di accesso di studenti e personale di TAFE NSW",
        s: "TAFE NSW ha confermato un accesso non autorizzato a indirizzi email e ID utente TAFE di circa 1.600 studenti e dipendenti. Le loro password sono state cambiate automaticamente. TAFE NSW dice che non ci sono prove che siano stati presi dati dai suoi sistemi.",
        who: "Circa 1.600 studenti e dipendenti di TAFE NSW.",
        todo: "Se studi o lavori per TAFE NSW, imposta una nuova password robusta se richiesto e attiva la verifica in due passaggi. Diffida delle email che chiedono di accedere tramite un link." },
      src: "Cyber Daily", u: "https://www.cyberdaily.au/security/14598-tafe-nsw-says-student-and-staff-data-breached-in-cyber-security-incident"
    },
    {
      d: "2026-12-15", c: "AU", org: "NSW Police", k: "breach",
      en: { t: "NSW Police takes portals offline after a supplier breach",
        s: "NSW Police says a third party provider linked to its website was breached. Early findings show the details accessed relate to insurance matters. The Community Portal and the GunSafe Portal were taken offline as a precaution.",
        who: "People who used the NSW Police online portals, including for insurance related reports. The number is not known.",
        todo: "Be wary of calls, emails or texts that claim to be from NSW Police about an insurance claim or a report and ask for money or personal details. Call the Police Assistance Line on its official number to check." },
      it: { t: "La polizia del NSW spegne alcuni portali dopo la violazione di un fornitore",
        s: "La polizia del NSW dice che un fornitore esterno collegato al suo sito è stato violato. I primi accertamenti indicano che i dati consultati riguardano pratiche assicurative. Il Community Portal e il GunSafe Portal sono stati spenti per precauzione.",
        who: "Chi ha usato i portali online della polizia del NSW, anche per denunce legate ad assicurazioni. Il numero non è noto.",
        todo: "Diffida di chiamate, email o SMS che dicono di arrivare dalla polizia del NSW per una pratica assicurativa o una denuncia e chiedono denaro o dati personali. Verifica chiamando il numero ufficiale della Police Assistance Line." },
      src: "Cyber Daily", u: "https://www.cyberdaily.au/security/14597-nsw-police-confirms-third-party-data-breach-impacting-insurance-matters"
    },
    {
      d: "2026-12-15", c: "UK", org: "The Range, Wilko and Homebase", k: "breach",
      en: { t: "The Range, Wilko and Homebase customer data accessed",
        s: "CDS Superstores, which owns The Range, Wilko and Homebase, says an outside party briefly got into its systems and reached online account and order information. Names, emails and phone numbers were affected, plus delivery addresses for Wilko and Homebase. For some The Range customers, card expiry dates and partial card numbers may also be involved. Full card and bank details were not. The ICO has been told and orders are going ahead.",
        who: "Online customers of The Range, Wilko and Homebase in the UK.",
        todo: "Watch your card statements if you shop at The Range online. Be wary of calls or messages that quote part of your card number or an order and ask you to confirm payment details." },
      it: { t: "Consultati i dati dei clienti di The Range, Wilko e Homebase",
        s: "CDS Superstores, proprietaria di The Range, Wilko e Homebase, dice che una parte esterna è entrata per breve tempo nei suoi sistemi e ha raggiunto dati di account e ordini online. Sono coinvolti nomi, email e numeri di telefono, oltre agli indirizzi di consegna per Wilko e Homebase. Per alcuni clienti di The Range potrebbero essere coinvolte anche date di scadenza e numeri parziali delle carte. I dati completi di carte e conti no. L'ICO è stato informato e gli ordini procedono.",
        who: "Clienti online di The Range, Wilko e Homebase nel Regno Unito.",
        todo: "Controlla gli estratti della carta se compri online da The Range. Diffida di chiamate o messaggi che citano parte del numero della tua carta o un ordine e chiedono di confermare i dati di pagamento." },
      src: "ITV News", u: "https://www.itv.com/news/2026-12-15/the-range-wilko-and-homebase-customer-data-accessed-in-cyberattack"
    },
    {
      d: "2026-12-15", c: "UK", org: "Sainsbury's", k: "breach",
      en: { t: "Sainsbury's Christmas pre order site hacked",
        s: "Sainsbury's says some customer data may have been accessed in a cyber attack on its food to order website, used for Christmas and festive pre orders. Names, emails, home addresses and phone numbers may be involved. Passwords, Nectar details and card numbers were not. The main groceries website, the app and Argos were not affected, and orders will go ahead.",
        who: "Sainsbury's food to order customers in the UK.",
        todo: "Be wary of emails or texts about your Christmas order, refunds or Nectar points that ask you to click a link or pay. Check orders only through the official Sainsbury's website." },
      it: { t: "Violato il sito Sainsbury's per i preordini di Natale",
        s: "Sainsbury's dice che alcuni dati dei clienti potrebbero essere stati consultati in un attacco informatico al sito food to order, usato per i preordini di Natale e delle feste. Potrebbero essere coinvolti nomi, email, indirizzi di casa e numeri di telefono. Password, dati Nectar e numeri delle carte no. Il sito principale della spesa, l'app e Argos non sono stati toccati, e gli ordini saranno consegnati.",
        who: "Clienti del servizio food to order di Sainsbury's nel Regno Unito.",
        todo: "Diffida di email o SMS sul tuo ordine di Natale, rimborsi o punti Nectar che chiedono di cliccare un link o pagare. Controlla gli ordini solo dal sito ufficiale di Sainsbury's." },
      src: "ITV News", u: "https://www.itv.com/news/2026-12-15/sainsburys-reveals-food-to-order-customer-data-may-have-been-accessed-in-hack"
    },
    {
      d: "2026-12-15", c: "US", org: "Barnes & Noble", k: "breach",
      en: { t: "Barnes & Noble customers caught up in the Yotpo breach",
        s: "Barnes & Noble says Yotpo, the company behind reviews and ratings on its websites, was breached. Names, contact details and order details shared with Yotpo were involved, but payment data was not. It has not said how many customers are affected.",
        who: "Barnes & Noble and Paper Source online customers in the US.",
        todo: "Expect phishing emails or texts that mention your orders. Do not click their links. Barnes & Noble says it never asks for passwords or payment details by email or text." },
      it: { t: "Clienti di Barnes & Noble coinvolti nella violazione di Yotpo",
        s: "Barnes & Noble dice che Yotpo, l'azienda che gestisce recensioni e valutazioni sui suoi siti, è stata violata. Sono coinvolti nomi, contatti e dettagli degli ordini condivisi con Yotpo, ma non i dati di pagamento. Non ha detto quanti clienti siano coinvolti.",
        who: "Clienti online di Barnes & Noble e Paper Source negli USA.",
        todo: "Aspettati email o SMS di phishing che citano i tuoi ordini. Non cliccare i link. Barnes & Noble dice che non chiede mai password o dati di pagamento via email o SMS." },
      src: "BleepingComputer", u: "https://www.bleepingcomputer.com/news/security/barnes-and-noble-discloses-data-breach-exposing-customer-info/"
    },
    {
      d: "2026-12-15", c: "US", org: "MetLife", k: "breach",
      en: { t: "MetLife confirms data was exposed in a November cyber attack",
        s: "Insurer MetLife told US regulators that a cyber attack on 18 November exposed information in its US group benefits portal, which employers and their staff use to manage workplace benefits. Systems were offline for a few hours and are running again, and benefits were not affected. It has not said what data was taken or how many people will be notified.",
        who: "Employees who get workplace benefits through MetLife in the US. The number is not known.",
        todo: "Watch for a letter or email from MetLife. Be wary of calls or messages about your benefits or claims that ask for login details, bank details or payment." },
      it: { t: "MetLife conferma che dei dati sono stati esposti in un attacco informatico di novembre",
        s: "La compagnia assicurativa MetLife ha comunicato alle autorità USA che un attacco informatico del 18 novembre ha esposto informazioni nel suo portale statunitense per i benefit di gruppo, usato da aziende e dipendenti per gestire i benefit aziendali. I sistemi sono rimasti offline per alcune ore e ora funzionano di nuovo, e i benefit non sono stati toccati. Non ha detto quali dati siano stati presi né quante persone saranno avvisate.",
        who: "Dipendenti che ricevono benefit aziendali tramite MetLife negli USA. Il numero non è noto.",
        todo: "Attendi una lettera o un'email da MetLife. Diffida di chiamate o messaggi sui tuoi benefit o rimborsi che chiedono credenziali, coordinate bancarie o pagamenti." },
      src: "TechCrunch", u: "https://techcrunch.com/2026/12/15/metlife-confirms-data-breach-after-november-cyberattack/"
    },
    {
      d: "2026-12-15", c: "WW", org: "Trend Micro", k: "breach",
      en: { t: "Security firm Trend Micro breached through the NemesIIS flaw",
        s: "Cybersecurity company Trend Micro says attackers used the NemesIIS flaw in Microsoft web servers to steal customer information from one of its servers. The data comes from its partner portal and includes names, company names, emails, usernames and portal passwords. Trend Micro has reset the affected passwords and has seen no logins with them. It says its products and services were not affected, and it has not said how many customers are involved.",
        who: "Trend Micro partners and business customers who use its partner portal.",
        todo: "If you use the Trend Micro partner portal, change any password you reused elsewhere. Be wary of emails that pretend to be from Trend Micro and ask you to log in." },
      it: { t: "L'azienda di sicurezza Trend Micro violata tramite la falla NemesIIS",
        s: "L'azienda di sicurezza informatica Trend Micro dice che degli attaccanti hanno usato la falla NemesIIS dei server web Microsoft per rubare dati dei clienti da uno dei suoi server. I dati provengono dal portale per i partner e includono nomi, nomi delle aziende, email, nomi utente e password del portale. Trend Micro ha reimpostato le password coinvolte e non ha visto accessi con esse. Dice che prodotti e servizi non sono stati toccati, e non ha detto quanti clienti siano coinvolti.",
        who: "Partner e clienti aziendali di Trend Micro che usano il portale per i partner.",
        todo: "Se usi il portale partner di Trend Micro, cambia ogni password che usi anche altrove. Diffida delle email che fingono di arrivare da Trend Micro e chiedono di accedere." },
      src: "BleepingComputer", u: "https://www.bleepingcomputer.com/news/security/trend-micro-discloses-data-breach-after-nemesiis-attacks/"
    },
    {
      d: "2026-12-14", c: "US", org: "US government websites", k: "attack", un: true,
      en: { t: "AI hacking tool used to break into dozens of US government websites",
        s: "Security firms say attackers used the NemesIIS flaw in Microsoft web servers, together with an AI powered hacking tool called Artex, to break into at least 80 US government systems within days of the flaw becoming public. The firms have not named the agencies, and it is not known who is behind the attacks. These figures come from security researchers and may change.",
        who: "US federal, state and local government agencies. No impact on the public has been confirmed.",
        todo: "Nothing for the public to do right now. Be wary of messages that claim to come from a government agency and ask you to log in or pay through a link." },
      it: { t: "Uno strumento di hacking con IA usato per violare decine di siti del governo USA",
        s: "Diverse aziende di sicurezza dicono che degli attaccanti hanno usato la falla NemesIIS dei server web Microsoft, insieme a uno strumento di hacking basato sull'IA chiamato Artex, per entrare in almeno 80 sistemi governativi statunitensi pochi giorni dopo la scoperta della falla. Le aziende non hanno indicato le agenzie, e non si sa chi ci sia dietro. Questi numeri vengono da ricercatori di sicurezza e potrebbero cambiare.",
        who: "Agenzie governative federali, statali e locali degli USA. Non sono confermati effetti sui cittadini.",
        todo: "Per ora i cittadini non devono fare nulla. Diffida dei messaggi che dicono di arrivare da un ente pubblico e chiedono di accedere o pagare tramite un link." },
      src: "TechCrunch", u: "https://techcrunch.com/2026/12/14/a-fresh-wave-of-ai-led-hacks-hit-dozens-of-u-s-government-websites/"
    },
    {
      d: "2026-12-09", c: "IT", org: "ASL 2 Savona", k: "attack", un: true,
      en: { t: "Ransomware gang claims theft of Savona health authority scans",
        s: "The Rhysida ransomware group claims it stole about 193,000 diagnostic exams, with images and reports from 2004 to 2026, from the Savona local health authority in Liguria, and is asking for a ransom in bitcoin. Liguria Digitale, the regional IT company, says it is helping manage the emergency. The health authority says no theft has been confirmed and patients have not been harmed. The gang's claims have not been verified.",
        who: "Possibly patients who had scans or diagnostic tests with ASL 2 Savona. Nothing is confirmed yet.",
        todo: "Do not search for or open leaked files. Be wary of calls, emails or texts that mention your medical tests and ask for money or personal details." },
      it: { t: "Una gang ransomware rivendica il furto di esami dell'ASL di Savona",
        s: "Il gruppo ransomware Rhysida sostiene di aver rubato circa 193.000 esami diagnostici, con immagini e referti dal 2004 al 2026, all'ASL 2 di Savona in Liguria, e chiede un riscatto in bitcoin. Liguria Digitale, la società informatica della Regione, dice di collaborare alla gestione dell'emergenza. L'ASL afferma che non ci sono furti confermati né danni per gli utenti. Le affermazioni della gang non sono state verificate.",
        who: "Forse pazienti che hanno fatto esami diagnostici con l'ASL 2 di Savona. Non c'è ancora nulla di confermato.",
        todo: "Non cercare e non aprire file trapelati. Diffida di chiamate, email o SMS che citano i tuoi esami medici e chiedono denaro o dati personali." },
      src: "Cybersecurity360", u: "https://www.cybersecurity360.it/nuove-minacce/grave-attacco-allasl-di-savona-i-rischi-per-i-pazienti/"
    },
    {
      d: "2026-12-15", c: "AU", org: "Austin Health", k: "breach",
      en: { t: "Austin Health investigates a cyber incident that exposed internal information",
        s: "Austin Health, which runs the Austin Hospital and other sites in Melbourne, says it is investigating a cyber security incident that exposed internal information. Outside specialists are reviewing the affected files. It has not yet said what data was involved or who is affected, and says it will contact people directly once it knows more. Hospital services are running as normal.",
        who: "Possibly Austin Health patients and staff. Nothing about personal data is confirmed yet.",
        todo: "Keep going to your appointments as usual. Be wary of calls, texts or emails that mention your hospital visits and ask for payment or personal details." },
      it: { t: "Austin Health indaga su un incidente informatico che ha esposto informazioni interne",
        s: "Austin Health, che gestisce l'Austin Hospital e altre strutture a Melbourne, dice di indagare su un incidente informatico che ha esposto informazioni interne. Degli specialisti esterni stanno esaminando i file coinvolti. Non ha ancora detto quali dati siano coinvolti né chi sia interessato, e dice che contatterà direttamente le persone quando ne saprà di più. I servizi ospedalieri funzionano normalmente.",
        who: "Forse pazienti e personale di Austin Health. Non c'è ancora nulla di confermato sui dati personali.",
        todo: "Continua ad andare agli appuntamenti come sempre. Diffida di chiamate, SMS o email che citano le tue visite in ospedale e chiedono pagamenti o dati personali." },
      src: "SmartCompany", u: "https://www.smartcompany.com.au/information-technology/live-update-cybersecurity-incidents-and-breaches-december-15/"
    },
    {
      d: "2026-12-15", c: "AU", org: "Maytronics", k: "breach",
      en: { t: "Pool robot maker Maytronics reports access to Australian customer data",
        s: "Maytronics, which sells Dolphin robotic pool cleaners, reported that an unauthorised third party accessed data about its Australian customers and dealers. It says no payment or banking information was taken. It has not said how many people are affected.",
        who: "Australian Maytronics and Dolphin pool robot customers and dealers.",
        todo: "Be wary of emails or calls about your pool robot, warranty or service that ask you to pay or sign in through a link." },
      it: { t: "Il produttore di robot per piscine Maytronics segnala un accesso ai dati dei clienti australiani",
        s: "Maytronics, che vende i robot pulitori per piscine Dolphin, ha segnalato che una terza parte non autorizzata ha avuto accesso ai dati dei suoi clienti e rivenditori australiani. Dice che non sono stati presi dati di pagamento o bancari. Non ha detto quante persone siano coinvolte.",
        who: "Clienti e rivenditori australiani di Maytronics e dei robot Dolphin.",
        todo: "Diffida di email o chiamate sul robot della piscina, sulla garanzia o sull'assistenza che chiedono di pagare o accedere tramite un link." },
      src: "SmartCompany", u: "https://www.smartcompany.com.au/information-technology/live-update-cybersecurity-incidents-and-breaches-december-15/"
    },
    {
      d: "2026-12-14", c: "AU", org: "Australia Post", k: "breach",
      en: { t: "Stolen Australia Post data advertised for sale online",
        s: "The ABC found the Australia Post customer data advertised for sale on a dark web forum for 15,000 US dollars, from the same seller name that listed the Woolworths data. The ABC checked a sample and cybersecurity sources believe the listing is genuine. Australia Post says it is investigating with the authorities. There is no sign yet that the data has been sold.",
        who: "About 5 million Australia Post customers and current and former staff.",
        todo: "Expect more convincing parcel, delivery and refund scams that use your real name and address. Australia Post does not text links asking you to pay. Track parcels only in the official app." },
      it: { t: "I dati rubati ad Australia Post messi in vendita online",
        s: "L'ABC ha trovato i dati dei clienti di Australia Post in vendita su un forum del dark web per 15.000 dollari USA, con lo stesso nome di venditore che aveva messo in vendita i dati di Woolworths. L'ABC ha verificato un campione e fonti di sicurezza informatica ritengono l'annuncio autentico. Australia Post dice di indagare insieme alle autorità. Non ci sono ancora segnali che i dati siano stati venduti.",
        who: "Circa 5 milioni di clienti Australia Post e dipendenti attuali ed ex.",
        todo: "Aspettati truffe più credibili su pacchi, consegne e rimborsi che usano il tuo vero nome e indirizzo. Australia Post non manda link via SMS per chiedere pagamenti. Traccia i pacchi solo nell'app ufficiale." },
      src: "ABC News", u: "https://www.abc.net.au/news/2026-12-14/australia-post-data-for-sale-on-dark-web/107490980"
    },
    {
      d: "2026-12-14", c: "US", org: "MedCom Solutions", k: "breach",
      en: { t: "Health billing firm MedCom breach affects about 500,000 patients",
        s: "MedCom Solutions, a US healthcare billing software company, has told the US health department that a breach affects 503,779 people. The files were taken in September 2025 from servers run by a former hosting provider, not from MedCom's own network. Names, dates of birth, Social Security numbers, insurance details and medical information may be involved. Hospitals in Iowa and Georgia have confirmed their patients are affected.",
        who: "Patients of US hospitals that use MedCom Solutions.",
        todo: "If you get a notice, take up any free credit monitoring, freeze your credit and check your health insurance statements for treatments you did not receive." },
      it: { t: "La violazione di MedCom, società di fatturazione sanitaria, coinvolge circa 500.000 pazienti",
        s: "MedCom Solutions, una società statunitense di software per la fatturazione sanitaria, ha comunicato al Dipartimento della Salute USA che una violazione coinvolge 503.779 persone. I file sono stati presi a settembre 2025 da server gestiti da un ex fornitore di hosting, non dalla rete di MedCom. Possono essere coinvolti nomi, date di nascita, numeri di previdenza sociale (SSN), dati assicurativi e informazioni mediche. Ospedali in Iowa e Georgia hanno confermato che i loro pazienti sono coinvolti.",
        who: "Pazienti di ospedali statunitensi che usano MedCom Solutions.",
        todo: "Se ricevi una notifica, attiva l'eventuale monitoraggio del credito gratuito, blocca il credito e controlla gli estratti dell'assicurazione sanitaria per cure che non hai ricevuto." },
      src: "SecurityWeek", u: "https://www.securityweek.com/medcom-solutions-data-breach-affects-500000-people/"
    },
    {
      d: "2026-12-13", c: "UK", org: "Travelodge", k: "breach",
      en: { t: "Travelodge UK warns guests after its booking system is breached",
        s: "UK hotel chain Travelodge says early findings suggest names, phone numbers, addresses, emails and booking details, including hotel locations and stay dates, may have been accessed through its booking system. It says there is no sign that card or financial details were taken. It has paused online changes and cancellations, secured its systems and told the Information Commissioner's Office. The number of guests affected is not known.",
        who: "Travelodge UK guests. The number has not been given.",
        todo: "Expect fake messages that quote your real booking and ask you to pay again or confirm card details. Check any request directly with Travelodge through its official website or app." },
      it: { t: "Travelodge nel Regno Unito avvisa gli ospiti dopo una violazione del sistema di prenotazione",
        s: "La catena alberghiera britannica Travelodge dice che, secondo i primi risultati, attraverso il suo sistema di prenotazione potrebbero essere stati raggiunti nomi, numeri di telefono, indirizzi, email e dettagli delle prenotazioni, compresi hotel e date del soggiorno. Dice che non ci sono segnali che siano stati presi dati di carte o finanziari. Ha sospeso modifiche e cancellazioni online, messo in sicurezza i sistemi e informato l'autorità per la privacy (ICO). Il numero di ospiti coinvolti non è noto.",
        who: "Ospiti di Travelodge nel Regno Unito. Il numero non è stato comunicato.",
        todo: "Aspettati messaggi falsi che citano la tua vera prenotazione e chiedono di pagare di nuovo o confermare la carta. Verifica ogni richiesta direttamente con Travelodge dal sito o dall'app ufficiale." },
      src: "LBC", u: "https://www.lbc.co.uk/article/travelodge-cyber-attack-latest-data-breach-5HjdpMt_2/"
    },
    {
      d: "2026-12-11", c: "WW", org: "EVE Online", k: "breach",
      en: { t: "EVE Online breach links players' characters to their real identities",
        s: "Fenris Creations, the Icelandic developer of EVE Online, says an attacker used an internal login credential, accidentally exposed on one of its websites, to collect account data from 5 December. Emails, usernames and character names were taken, and some older accounts also had full names or dates of birth. Passwords and payment details were not exposed. It has not said how many players are affected.",
        who: "EVE Online and EVE Vanguard players.",
        todo: "Turn on two step sign in for your EVE account and change any password you reuse elsewhere. Be wary of emails or in game messages that try to use your real name." },
      it: { t: "Una violazione di EVE Online collega i personaggi dei giocatori alla loro vera identità",
        s: "Fenris Creations, lo sviluppatore islandese di EVE Online, dice che un attaccante ha usato una credenziale di accesso interna, esposta per errore su uno dei suoi siti, per raccogliere dati degli account dal 5 dicembre. Sono stati presi email, nomi utente e nomi dei personaggi, e per alcuni account più vecchi anche nome completo o data di nascita. Password e dati di pagamento non sono stati esposti. Non ha detto quanti giocatori siano coinvolti.",
        who: "Giocatori di EVE Online ed EVE Vanguard.",
        todo: "Attiva la verifica in due passaggi sull'account EVE e cambia ogni password che usi anche altrove. Diffida di email o messaggi nel gioco che usano il tuo vero nome." },
      src: "BleepingComputer", u: "https://www.bleepingcomputer.com/news/security/eve-online-data-breach-exposes-players-real-world-identities/"
    },
    {
      d: "2026-12-11", c: "UK", org: "Premier Inn", k: "breach",
      en: { t: "Premier Inn guest booking details accessed",
        s: "Premier Inn says an unauthorised third party accessed guest booking information, including personal details. No payment card or other financial details were accessed. It has paused online booking changes and cancellations while it investigates, and has not said how many guests are affected.",
        who: "Premier Inn guests in the UK. The number has not been given.",
        todo: "Be wary of emails, texts or WhatsApp messages that quote your booking and ask you to pay or confirm details. Manage bookings only through the official Premier Inn website or app." },
      it: { t: "Consultati i dati di prenotazione degli ospiti di Premier Inn",
        s: "Premier Inn dice che una terza parte non autorizzata ha avuto accesso alle informazioni sulle prenotazioni degli ospiti, compresi dati personali. Non sono stati raggiunti dati delle carte di pagamento o altri dati finanziari. Ha sospeso modifiche e cancellazioni online durante le indagini e non ha detto quanti ospiti siano coinvolti.",
        who: "Ospiti di Premier Inn nel Regno Unito. Il numero non è stato comunicato.",
        todo: "Diffida di email, SMS o messaggi WhatsApp che citano la tua prenotazione e chiedono di pagare o confermare dati. Gestisci le prenotazioni solo dal sito o dall'app ufficiale di Premier Inn." },
      src: "Computing", u: "https://www.computing.co.uk/news/2026/security/cyber-incident-spree-uk-airlines-retailers-nuclear-ahency"
    },
    {
      d: "2026-12-10", c: "WW", org: "Microsoft IIS servers", k: "attack",
      en: { t: "Critical Microsoft web server flaw NemesIIS under mass attack",
        s: "Attackers are widely exploiting NemesIIS, a critical flaw in classic ASP.NET on Microsoft IIS web servers that lets them take over a server with one web request and no login. Microsoft released a fix on 8 December, and attacks spread within days. Australian and US cyber agencies have warned that it is being actively exploited.",
        who: "Organisations that run websites on Windows servers with IIS and classic ASP.NET. Home users are not directly affected.",
        todo: "If you run such a server, install the December Microsoft update, restart the server and change your ASP.NET machine keys, as a patch alone does not undo a break in. Check for signs of compromise." },
      it: { t: "Una falla critica dei server web Microsoft, NemesIIS, sotto attacco di massa",
        s: "Gli attaccanti stanno sfruttando su larga scala NemesIIS, una falla critica di ASP.NET classico sui server web Microsoft IIS che permette di prendere il controllo di un server con una sola richiesta web e senza credenziali. Microsoft ha rilasciato una correzione l'8 dicembre, e gli attacchi si sono diffusi in pochi giorni. Le agenzie di sicurezza informatica australiana e statunitense hanno avvertito che la falla è sfruttata attivamente.",
        who: "Organizzazioni con siti su server Windows con IIS e ASP.NET classico. Gli utenti privati non sono colpiti direttamente.",
        todo: "Se gestisci un server di questo tipo, installa l'aggiornamento Microsoft di dicembre, riavvia il server e cambia le chiavi macchina ASP.NET, perché la sola patch non annulla un'intrusione. Cerca segni di compromissione." },
      src: "BleepingComputer", u: "https://www.bleepingcomputer.com/news/security/critical-nemesiis-microsoft-flaw-now-widely-exploited-in-attacks/"
    },
    {
      d: "2026-12-14", c: "AU", org: "Bunnings", k: "breach",
      en: { t: "Bunnings finds a second breach, this time in its online order systems",
        s: "Wesfarmers told the ASX that Bunnings found further unauthorised access, this time to the systems that process online orders on its websites, apps and Bunnings Marketplace in Australia and New Zealand. Names, home addresses, emails, phone numbers and order details were accessed. Dates of birth, passwords and card details were not. Bunnings says it is linked to the same cause as its earlier breach of about 70,000 records, and it is still working out how many customers are affected.",
        who: "Bunnings online and Marketplace customers in Australia and New Zealand. The number is not known yet.",
        todo: "Expect fake delivery, refund or order messages that quote your real order. Do not click links in them. Check orders only in the Bunnings app or website you already use." },
      it: { t: "Bunnings scopre una seconda violazione, questa volta nei sistemi degli ordini online",
        s: "Wesfarmers ha comunicato alla Borsa australiana che Bunnings ha scoperto un altro accesso non autorizzato, questa volta ai sistemi che gestiscono gli ordini online su siti, app e Bunnings Marketplace in Australia e Nuova Zelanda. Sono stati raggiunti nomi, indirizzi di casa, email, numeri di telefono e dettagli degli ordini. Date di nascita, password e dati delle carte no. Bunnings dice che la causa è la stessa della violazione precedente di circa 70.000 record, e sta ancora verificando quanti clienti siano coinvolti.",
        who: "Clienti online e del Marketplace di Bunnings in Australia e Nuova Zelanda. Il numero non è ancora noto.",
        todo: "Aspettati falsi messaggi su consegne, rimborsi o ordini che citano un tuo ordine reale. Non cliccare i link. Controlla gli ordini solo nell'app o sul sito Bunnings che usi già." },
      src: "iTnews", u: "https://www.itnews.com.au/news/bunnings-hack-hit-more-systems-in-ecommerce-stack-631099"
    },
    {
      d: "2026-12-14", c: "UK", org: "AJ Bell", k: "breach",
      en: { t: "AJ Bell says some customer data was accessed in a cyber attack",
        s: "UK investment platform AJ Bell says information about a small number of customers was reached by an unauthorised third party in an attack late last week. It took some online services offline over the weekend, and they are now running again. It says customer money and investments are secure, and it is working with the Information Commissioner's Office, the Financial Conduct Authority and the National Cyber Security Centre. It has not said what data was involved.",
        who: "A small number of AJ Bell customers. AJ Bell is contacting them directly.",
        todo: "Be especially careful with unexpected calls, emails or support messages that claim to be from AJ Bell. Never move money or share login codes because of one. Log in through the official app instead." },
      it: { t: "AJ Bell dice che alcuni dati dei clienti sono stati consultati in un attacco informatico",
        s: "La piattaforma di investimenti britannica AJ Bell dice che una terza parte non autorizzata ha raggiunto informazioni su un piccolo numero di clienti in un attacco alla fine della settimana scorsa. Nel fine settimana ha spento alcuni servizi online, che ora funzionano di nuovo. Dice che denaro e investimenti dei clienti sono al sicuro e che collabora con l'autorità per la privacy (ICO), l'autorità finanziaria (FCA) e il National Cyber Security Centre. Non ha detto quali dati siano coinvolti.",
        who: "Un piccolo numero di clienti AJ Bell. L'azienda li sta contattando direttamente.",
        todo: "Fai molta attenzione a chiamate, email o messaggi di assistenza inattesi che dicono di arrivare da AJ Bell. Non spostare mai denaro e non condividere codici di accesso per uno di questi. Entra invece dall'app ufficiale." },
      src: "ITV News", u: "https://www.itv.com/news/2026-12-14/aj-bell-reveals-some-customer-data-accessed-in-cyber-attack"
    },
    {
      d: "2026-12-14", c: "UK", org: "New Look", k: "attack",
      en: { t: "New Look shuts its website and app after a cyber incident",
        s: "Fashion retailer New Look stopped online trading after a cyber incident on Friday 11 December, and its website and app were still offline on 14 December. Stores are open. It says the shutdown is a precaution, outside security experts are helping and the authorities have been told. There is no date yet for online shopping to return, and it has not said whether customer data was taken.",
        who: "New Look online shoppers in the UK. Nothing about stolen data is confirmed.",
        todo: "Shop in store or wait for New Look to reopen online. Ignore emails or texts about New Look refunds, orders or discounts that ask you to log in or pay through a link." },
      it: { t: "New Look spegne sito e app dopo un incidente informatico",
        s: "La catena di moda New Look ha fermato le vendite online dopo un incidente informatico venerdì 11 dicembre, e il 14 dicembre sito e app erano ancora offline. I negozi sono aperti. Dice che lo spegnimento è una precauzione, che esperti di sicurezza esterni la stanno aiutando e che le autorità sono state informate. Non c'è ancora una data per il ritorno degli acquisti online, e non ha detto se siano stati presi dati dei clienti.",
        who: "Chi fa acquisti online da New Look nel Regno Unito. Non c'è nulla di confermato sul furto di dati.",
        todo: "Compra in negozio o aspetta la riapertura online. Ignora email o SMS su rimborsi, ordini o sconti New Look che chiedono di accedere o pagare tramite un link." },
      src: "ITV News", u: "https://www.itv.com/news/2026-12-14/new-look-investigating-cyber-incident-with-website-and-app-down"
    },
    {
      d: "2026-12-11", c: "US", org: "Deloitte", k: "breach",
      en: { t: "Deloitte says hackers reached US staff payroll records",
        s: "Deloitte's US firm says an unauthorised party got into internal payroll records, an incident it detected on 21 September. In November it found that names, Social Security numbers, dates of birth, bank details and pay information may be involved, plus some corporate card numbers without expiry dates or security codes. Deloitte says no client data or client systems were affected. It has not said how many people are affected or how the attackers got in.",
        who: "Current and past Deloitte employees in the US. Clients are not affected, Deloitte says.",
        todo: "If you work or worked for Deloitte in the US, take up the free credit monitoring, freeze your credit with the three credit bureaus and watch your bank account for unknown payments." },
      it: { t: "Deloitte dice che degli hacker hanno raggiunto i dati delle buste paga dei dipendenti USA",
        s: "La filiale statunitense di Deloitte dice che una parte non autorizzata è entrata nei dati interni delle buste paga, un incidente scoperto il 21 settembre. A novembre ha stabilito che possono essere coinvolti nomi, numeri di previdenza sociale (SSN), date di nascita, coordinate bancarie e dati sulla retribuzione, oltre ad alcuni numeri di carte aziendali senza data di scadenza né codice di sicurezza. Deloitte dice che dati e sistemi dei clienti non sono stati toccati. Non ha detto quante persone siano coinvolte né come siano entrati gli attaccanti.",
        who: "Dipendenti attuali e passati di Deloitte negli USA. Secondo Deloitte, i clienti non sono coinvolti.",
        todo: "Se lavori o hai lavorato per Deloitte negli USA, attiva il monitoraggio del credito gratuito, blocca il credito presso le tre agenzie e controlla il conto per pagamenti sconosciuti." },
      src: "BleepingComputer", u: "https://www.bleepingcomputer.com/news/security/deloitte-discloses-data-breach-affecting-employee-payroll-info/"
    },
    {
      d: "2026-12-14", c: "AU", org: "Origin Energy (1Bill)", k: "attack",
      en: { t: "Origin Energy takes its 1Bill app offline after unauthorised access",
        s: "Origin Energy says its subsidiary 1Bill, an app that helps households manage their bills, found unauthorised access to its customer systems during security testing. 1Bill's app and systems were taken offline as a precaution. Origin has not yet said how the attackers got in or what customer data was reached, and says the investigation is ongoing.",
        who: "People who use or have used the 1Bill app. Origin has not said whether its own energy accounts are affected.",
        todo: "Be wary of emails, texts or calls about your bills, refunds or payments that mention 1Bill or Origin. Do not click payment links in them. Log in through the official app or website instead." },
      it: { t: "Origin Energy spegne l'app 1Bill dopo un accesso non autorizzato",
        s: "Origin Energy dice che la sua controllata 1Bill, un'app che aiuta le famiglie a gestire le bollette, ha scoperto un accesso non autorizzato ai sistemi dei clienti durante dei test di sicurezza. App e sistemi di 1Bill sono stati spenti per precauzione. Origin non ha ancora detto come sono entrati gli attaccanti né quali dati dei clienti sono stati raggiunti, e dice che le indagini sono in corso.",
        who: "Chi usa o ha usato l'app 1Bill. Origin non ha detto se siano coinvolti i propri conti per l'energia.",
        todo: "Diffida di email, SMS o chiamate su bollette, rimborsi o pagamenti che citano 1Bill o Origin. Non cliccare i link di pagamento al loro interno. Entra invece dall'app o dal sito ufficiale." },
      src: "Bloomberg", u: "https://www.bloomberg.com/news/articles/2026-12-13/origin-energy-investigates-cyber-breach-at-1bill-subsidiary"
    },
    {
      d: "2026-12-14", c: "AU", org: "Australian Finance Group", k: "attack",
      en: { t: "Mortgage group AFG takes broker system offline after suspicious activity",
        s: "Australian Finance Group, a large mortgage broking group, says it found suspicious activity on 12 December and took its BrokerEngine system offline. The system is still unavailable and AFG expects the disruption to last through the week. It has not said whether any customer data was accessed.",
        who: "Mortgage brokers who use AFG systems, and possibly their home loan customers. Nothing about stolen data is confirmed.",
        todo: "Expect delays if your broker uses AFG. Be wary of messages about your home loan that ask you to pay, sign in or change bank details. Call your broker on a number you already know." },
      it: { t: "Il gruppo di mutui AFG spegne un sistema per i mediatori dopo attività sospette",
        s: "Australian Finance Group, un grande gruppo di mediazione di mutui, dice di aver scoperto attività sospette il 12 dicembre e di aver spento il suo sistema BrokerEngine. Il sistema è ancora non disponibile e AFG prevede disagi per tutta la settimana. Non ha detto se siano stati raggiunti dati dei clienti.",
        who: "I mediatori che usano i sistemi AFG, e forse i loro clienti con un mutuo. Non c'è nulla di confermato sul furto di dati.",
        todo: "Aspettati ritardi se il tuo mediatore usa AFG. Diffida dei messaggi sul mutuo che chiedono di pagare, accedere o cambiare coordinate bancarie. Chiama il tuo mediatore a un numero che conosci già." },
      src: "SmartCompany", u: "https://www.smartcompany.com.au/economy/live-update-cybersecurity-incidents-breaches-december-14/"
    },
    {
      d: "2026-12-13", c: "AU", org: "Monash IVF", k: "breach",
      en: { t: "Hackers publish Monash IVF patient data after the ransom deadline",
        s: "Monash IVF confirmed late on Sunday 13 December that the hackers carried out their threat and published stolen patient data online after it refused to pay. A NSW Supreme Court order already bans anyone from accessing or sharing the data, and the company warns that doing so risks contempt of court. Clinics remain open and stored eggs, sperm and embryos are safe. Monash IVF has not confirmed how many people are in the leak.",
        who: "Monash IVF patients, donors and people who made fertility enquiries.",
        todo: "Do not search for or open the leaked files. Expect scam or blackmail messages that mention your treatment, and do not pay or reply. Report them to Monash IVF using contact details you already know, and to the police." },
      it: { t: "Gli hacker pubblicano i dati dei pazienti di Monash IVF dopo la scadenza del riscatto",
        s: "Monash IVF ha confermato nella tarda serata di domenica 13 dicembre che gli hacker hanno messo in atto la minaccia e pubblicato online i dati dei pazienti rubati, dopo il rifiuto di pagare. Un'ordinanza della Corte Suprema del NSW vieta già a chiunque di consultare o condividere i dati, e l'azienda avverte che farlo espone al reato di oltraggio alla corte. Le cliniche restano aperte e ovuli, sperma ed embrioni conservati sono al sicuro. Monash IVF non ha confermato quante persone siano nella fuga di dati.",
        who: "Pazienti e donatori di Monash IVF e persone che hanno chiesto informazioni sulla fertilità.",
        todo: "Non cercare e non aprire i file trapelati. Aspettati messaggi truffa o di ricatto che citano le tue cure, e non pagare né rispondere. Segnalali a Monash IVF usando contatti che conosci già, e alla polizia." },
      src: "Capital Brief", u: "https://www.capitalbrief.com/briefing/hackers-leak-monash-ivf-patient-data-despite-court-injunction-fa9850a6-f668-4b6f-8c08-2a5a4d5bd963/"
    },
    {
      d: "2026-12-11", c: "US", org: "Avant", k: "breach",
      en: { t: "Online lender Avant breach affects nearly 11 million people",
        s: "US online lender Avant told the Oregon Department of Justice that a breach affected 10,986,148 people. An outside party used a vendor's login details to reach stored data, starting on 8 April, and Avant only spotted signs of it on 27 October. Depending on the person, names, dates of birth, Social Security numbers, contact details, government ID and bank account and routing numbers may be involved. Notices started going out on 7 December.",
        who: "About 11 million current and past Avant customers and applicants in the US.",
        todo: "If you get a notice, take up the free credit monitoring, freeze your credit with the three credit bureaus and watch your bank account. Expect loan and debt scams that know your details." },
      it: { t: "La violazione del prestatore online Avant coinvolge quasi 11 milioni di persone",
        s: "Il prestatore online statunitense Avant ha comunicato al Dipartimento di Giustizia dell'Oregon che una violazione ha coinvolto 10.986.148 persone. Una parte esterna ha usato le credenziali di un fornitore per raggiungere i dati salvati, a partire dall'8 aprile, e Avant se ne è accorta solo il 27 ottobre. A seconda della persona, possono essere coinvolti nomi, date di nascita, numeri di previdenza sociale (SSN), contatti, documenti d'identità e coordinate bancarie. Le notifiche sono partite il 7 dicembre.",
        who: "Circa 11 milioni di clienti e richiedenti, attuali e passati, di Avant negli USA.",
        todo: "Se ricevi una notifica, attiva il monitoraggio del credito gratuito, blocca il credito presso le tre agenzie e controlla il conto. Aspettati truffe su prestiti e debiti che conoscono i tuoi dati." },
      src: "SecurityWeek", u: "https://www.securityweek.com/avant-data-breach-impacts-close-to-11-million-people/"
    },
    {
      d: "2026-12-10", c: "US", org: "FBI", k: "breach",
      en: { t: "FBI jobs portal hack exposed at least 100,000 people",
        s: "The FBI has told Congress that a September hack of its recruitment portal exposed the personal information of at least 100,000 people, and that the real number is likely higher. A letter from Representative Jamie Raskin says the records include security clearance material for White House staff, federal judges and congressional staff. The FBI blames a contractor that did not install a security patch on an outside platform.",
        who: "People who applied for FBI jobs or went through related background checks. The final number is not known.",
        todo: "If you applied to the FBI, watch for official notices and be wary of messages that quote your application. Consider a credit freeze with the three credit bureaus." },
      it: { t: "L'attacco al portale lavoro dell'FBI ha esposto almeno 100.000 persone",
        s: "L'FBI ha comunicato al Congresso che un attacco di settembre al suo portale per le assunzioni ha esposto i dati personali di almeno 100.000 persone, e che il numero reale è probabilmente più alto. Una lettera del deputato Jamie Raskin dice che i documenti includono materiale per i nulla osta di sicurezza di personale della Casa Bianca, giudici federali e staff del Congresso. L'FBI dà la colpa a un appaltatore che non ha installato un aggiornamento di sicurezza su una piattaforma esterna.",
        who: "Chi si è candidato per lavorare all'FBI o ha fatto i relativi controlli. Il numero finale non è noto.",
        todo: "Se ti sei candidato all'FBI, attendi avvisi ufficiali e diffida dei messaggi che citano la tua candidatura. Valuta un blocco del credito presso le tre agenzie." },
      src: "TechCrunch", u: "https://techcrunch.com/2026/12/10/fbi-data-breach-exposed-personal-information-of-100000-people-lawmaker-says/"
    },
    {
      d: "2026-12-08", c: "WW", org: "NHN Payco", k: "breach",
      en: { t: "South Korean payment app Payco breach hits about 5.7 million users",
        s: "NHN Payco, a South Korean digital wallet and payment service, says malware planted by an unauthorised party exposed data of about 5.7 million users and 360,000 merchants. Reports say names, addresses, phone numbers and account numbers are involved, but the company says payment information was not taken. It removed the malware, fixed the weaknesses and reported the breach to Korean regulators. The figures are early and may change.",
        who: "Payco users and merchants in South Korea.",
        todo: "If you use Payco, change your password, turn on two step sign in and be wary of texts or calls that claim to be from Payco or your bank." },
      it: { t: "La violazione dell'app di pagamento coreana Payco colpisce circa 5,7 milioni di utenti",
        s: "NHN Payco, un servizio sudcoreano di portafoglio digitale e pagamenti, dice che un malware installato da una parte non autorizzata ha esposto i dati di circa 5,7 milioni di utenti e 360.000 esercenti. Secondo le fonti sono coinvolti nomi, indirizzi, numeri di telefono e numeri di conto, ma l'azienda dice che i dati di pagamento non sono stati presi. Ha rimosso il malware, corretto le falle e segnalato la violazione alle autorità coreane. I numeri sono preliminari e potrebbero cambiare.",
        who: "Utenti ed esercenti Payco in Corea del Sud.",
        todo: "Se usi Payco, cambia la password, attiva la verifica in due passaggi e diffida di SMS o chiamate che dicono di arrivare da Payco o dalla tua banca." },
      src: "The Korea Times", u: "https://koreatimes.co.kr/southkorea/law-crime/20261208/personal-info-of-some-57-mil-digital-wallet-service-users-breached-in-cyberattack"
    },
    {
      d: "2026-12-12", c: "UK", org: "UK Atomic Energy Authority", k: "attack",
      en: { t: "UK Atomic Energy Authority suspends some work after a cyber incident",
        s: "The UK Atomic Energy Authority, which runs fusion research, paused some operations and switched off some Microsoft services after a cyber incident found earlier in the week. On Saturday it said the incident is contained and it is starting a phased return to normal. It says its sites remain safe, and the National Cyber Security Centre is helping. It has not said whether any data was taken.",
        who: "Staff and partners of the UK Atomic Energy Authority. No impact on the public has been reported.",
        todo: "Nothing to do for the public. Ignore messages about the incident that ask for logins or payments." },
      it: { t: "L'autorità britannica per l'energia atomica sospende alcune attività dopo un incidente informatico",
        s: "La UK Atomic Energy Authority, che si occupa di ricerca sulla fusione, ha sospeso alcune attività e spento alcuni servizi Microsoft dopo un incidente informatico scoperto all'inizio della settimana. Sabato ha detto che l'incidente è contenuto e che sta iniziando un ritorno graduale alla normalità. Dice che i suoi siti restano sicuri, e il National Cyber Security Centre la sta aiutando. Non ha detto se siano stati presi dati.",
        who: "Personale e partner della UK Atomic Energy Authority. Non sono segnalate conseguenze per i cittadini.",
        todo: "I cittadini non devono fare nulla. Ignora i messaggi sull'incidente che chiedono credenziali o pagamenti." },
      src: "ITV News", u: "https://www.itv.com/news/2026-12-12/cybersecurity-incident-that-hit-uks-nuclear-agency-contained"
    },
    {
      d: "2026-12-11", c: "UK", org: "Labour Party", k: "attack",
      en: { t: "Labour Party takes campaign systems offline after a cyber incident",
        s: "The UK Labour Party took eight digital tools offline after a cyber incident, including Contact Creator, which holds contact details of members and supporters. It has reported the incident to the Information Commissioner's Office and the National Cyber Security Centre. It is not yet known whether any personal data was taken, and the party says it will contact anyone affected directly.",
        who: "Possibly Labour members, supporters and volunteers. Nothing about stolen data is confirmed yet.",
        todo: "Be wary of emails, texts or calls that claim to come from Labour and ask for donations, logins or personal details. Contact the party through its official website." },
      it: { t: "Il Partito Laburista spegne i sistemi della campagna dopo un incidente informatico",
        s: "Il Partito Laburista britannico ha messo offline otto strumenti digitali dopo un incidente informatico, tra cui Contact Creator, che contiene i contatti di iscritti e sostenitori. Ha segnalato l'incidente all'autorità per la privacy (ICO) e al National Cyber Security Centre. Non si sa ancora se siano stati presi dati personali, e il partito dice che contatterà direttamente chi è coinvolto.",
        who: "Forse iscritti, sostenitori e volontari laburisti. Non c'è ancora nulla di confermato sul furto di dati.",
        todo: "Diffida di email, SMS o chiamate che dicono di arrivare dal Partito Laburista e chiedono donazioni, credenziali o dati personali. Contatta il partito dal sito ufficiale." },
      src: "Breach News", u: "https://breachnews.com/cyber-attacks/labour-party-cyber-incident-digital-tools-offline/"
    },
    {
      d: "2026-12-10", c: "AU", org: "Boost Juice", k: "breach",
      en: { t: "About 15,000 Boost Juice rewards members' details exposed",
        s: "Retail Zoo, which runs Boost Juice, says a cyber incident at an outside company that supports its Vibe Rewards loyalty program affected about 15,000 customers. Reported details include names, dates of birth, gender, mobile numbers, emails and postcodes. No passwords or payment details were accessed, and stores and app ordering are working as normal.",
        who: "About 15,000 Boost Juice Vibe Rewards members in Australia.",
        todo: "Treat unexpected texts or emails that use your name or birthday with care, especially rewards or prize offers. Check any notice in the Boost app or on the official website." },
      it: { t: "Esposti i dati di circa 15.000 iscritti al programma fedeltà di Boost Juice",
        s: "Retail Zoo, che gestisce Boost Juice, dice che un incidente informatico presso una società esterna che supporta il programma fedeltà Vibe Rewards ha coinvolto circa 15.000 clienti. Tra i dati segnalati ci sono nomi, date di nascita, genere, numeri di cellulare, email e codici postali. Non sono stati raggiunti password o dati di pagamento, e negozi e ordini dall'app funzionano normalmente.",
        who: "Circa 15.000 iscritti a Boost Juice Vibe Rewards in Australia.",
        todo: "Fai attenzione a SMS o email inattesi che usano il tuo nome o la tua data di nascita, soprattutto offerte di premi. Verifica ogni avviso nell'app Boost o sul sito ufficiale." },
      src: "Ticker News", u: "https://tickernews.co/boost-juice-rewards-program-hacked-15000-members-affected/"
    },
    {
      d: "2026-12-09", c: "AU", org: "TFE Hotels", k: "breach",
      en: { t: "Adina, Vibe and Travelodge guest booking details accessed",
        s: "TFE Hotels, which runs Adina, Vibe and Travelodge hotels, says an outside party got into guest reservation details on 7 December through a third party platform behind its guest app. Names, contact details, stay dates and booking references may have been seen. Card, bank and ID details were not involved, and its own systems were not affected. The app has been restricted for now.",
        who: "Guests of TFE Hotels brands, including Adina, Vibe, Travelodge and Hannah St Hotel. The number has not been given.",
        todo: "Be wary of emails, texts, WhatsApp messages or calls that quote your booking. Scammers may ask you to pay again or confirm card details. Check any request directly with the hotel." },
      it: { t: "Consultati i dati di prenotazione degli ospiti di Adina, Vibe e Travelodge",
        s: "TFE Hotels, che gestisce gli hotel Adina, Vibe e Travelodge, dice che il 7 dicembre una parte esterna è entrata nei dati delle prenotazioni tramite una piattaforma di terzi usata dalla sua app per gli ospiti. Potrebbero essere stati visti nomi, contatti, date del soggiorno e codici di prenotazione. Carte, dati bancari e documenti non sono coinvolti, e i sistemi interni non sono stati colpiti. L'app per ora è limitata.",
        who: "Ospiti dei marchi TFE Hotels, tra cui Adina, Vibe, Travelodge e Hannah St Hotel. Il numero non è stato comunicato.",
        todo: "Diffida di email, SMS, messaggi WhatsApp o chiamate che citano la tua prenotazione. I truffatori possono chiederti di pagare di nuovo o di confermare la carta. Verifica ogni richiesta direttamente con l'hotel." },
      src: "Travel Weekly", u: "https://travelweekly.com.au/tfe-hotels-confirms-data-breach-with-hannah-st-hotel-and-adina-guests-among-those-notified/"
    },
    {
      d: "2026-12-09", c: "AU", org: "McPherson's", k: "attack",
      en: { t: "Cyber attack stops McPherson's from sending out orders",
        s: "McPherson's, the company behind brands such as Manicare and Swisspers, told the ASX that someone got unauthorised access to its IT systems. Orders placed from 9 December could not be sent out. It says the incident is contained and specialists are investigating, but it has not yet said whether customer or other personal data was reached.",
        who: "Shops and customers waiting on McPherson's orders. Whether any personal data was taken is not known yet.",
        todo: "Expect delays on orders. Be wary of messages about McPherson's orders or invoices that ask you to pay or change bank details." },
      it: { t: "Un attacco informatico blocca le spedizioni di McPherson's",
        s: "McPherson's, l'azienda dietro marchi come Manicare e Swisspers, ha comunicato alla Borsa australiana che qualcuno ha avuto accesso non autorizzato ai suoi sistemi informatici. Gli ordini effettuati dal 9 dicembre non sono potuti partire. Dice che l'incidente è contenuto e che degli esperti stanno indagando, ma non ha ancora detto se siano stati raggiunti dati dei clienti o altri dati personali.",
        who: "Negozi e clienti in attesa di ordini McPherson's. Non si sa ancora se siano stati presi dati personali.",
        todo: "Aspettati ritardi negli ordini. Diffida dei messaggi su ordini o fatture McPherson's che chiedono di pagare o di cambiare coordinate bancarie." },
      src: "SmartCompany", u: "https://www.smartcompany.com.au/information-technology/one-week-18-businesses-customer-records-list-of-australia-cyber-breach-attack/"
    },
    {
      d: "2026-12-09", c: "AU", org: "Megaport", k: "attack",
      en: { t: "Megaport finds attackers in servers it runs for customers",
        s: "Network company Megaport told the ASX it is investigating a cyber incident in its Latitude.sh computing environment, where it rents servers to customers. At least five servers were compromised, out of about 13,000 customer servers checked so far. Its core network is separate and was not affected, and it has told the Australian Cyber Security Centre.",
        who: "Businesses that rent Latitude.sh servers from Megaport. Megaport has not said whether personal data was taken.",
        todo: "If your business uses Latitude.sh, check your servers for unusual activity and change any passwords and keys stored on them. Home users do not need to do anything." },
      it: { t: "Megaport trova degli attaccanti nei server che gestisce per i clienti",
        s: "La società di rete Megaport ha comunicato alla Borsa australiana di indagare su un incidente informatico nel suo ambiente di calcolo Latitude.sh, dove affitta server ai clienti. Almeno cinque server sono stati compromessi, su circa 13.000 server dei clienti controllati finora. La rete principale è separata e non è stata colpita, e l'azienda ha avvisato l'Australian Cyber Security Centre.",
        who: "Le aziende che affittano server Latitude.sh da Megaport. Megaport non ha detto se siano stati presi dati personali.",
        todo: "Se la tua azienda usa Latitude.sh, controlla i server per attività insolite e cambia password e chiavi salvate su di essi. Gli utenti privati non devono fare nulla." },
      src: "Megaport ASX announcement", u: "https://announcements.asx.com.au/asxpdf/20261209/pdf/077n3ls9tdxg8n.pdf"
    },
    {
      d: "2026-12-09", c: "UK", org: "Hargreaves Lansdown", k: "breach",
      en: { t: "Hargreaves Lansdown confirms customers' personal data was accessed",
        s: "UK investment platform Hargreaves Lansdown says an unauthorised third party accessed some customers' data, including names, dates of birth, National Insurance numbers and account information. It says client money and investments are safe, the access has stopped and the Information Commissioner's Office has been told. It has not said how many customers are affected.",
        who: "Some Hargreaves Lansdown customers. The number has not been given.",
        todo: "Expect scam calls and emails that know your details and pretend to be Hargreaves Lansdown. Never move money or share login codes because of a call. Log in through the official app instead." },
      it: { t: "Hargreaves Lansdown conferma l'accesso ai dati personali dei clienti",
        s: "La piattaforma di investimenti britannica Hargreaves Lansdown dice che una terza parte non autorizzata ha avuto accesso ai dati di alcuni clienti, tra cui nomi, date di nascita, numeri di previdenza sociale (National Insurance) e dati dei conti. Dice che denaro e investimenti dei clienti sono al sicuro, che l'accesso è cessato e che l'autorità per la privacy (ICO) è stata informata. Non ha detto quanti clienti siano coinvolti.",
        who: "Alcuni clienti di Hargreaves Lansdown. Il numero non è stato comunicato.",
        todo: "Aspettati chiamate ed email truffa che conoscono i tuoi dati e fingono di essere Hargreaves Lansdown. Non spostare mai denaro e non condividere codici di accesso per una telefonata. Entra invece dall'app ufficiale." },
      src: "ITV News", u: "https://www.itv.com/news/2026-12-09/investment-giant-hargreaves-lansdown-hit-by-cyber-attack"
    },
    {
      d: "2026-12-12", c: "AU", org: "Tasmanian Government", k: "attack",
      en: { t: "Hackers get into an internal Tasmanian Government IT system",
        s: "An internal Tasmanian Government IT system was hacked overnight on Friday 11 December. The government says no personal data was compromised, government services were not disrupted and the public does not need to do anything. It has not said which department was hit.",
        who: "The government says no members of the public are affected.",
        todo: "Nothing to do for now. Ignore any message about the hack that asks for personal details or payments." },
      it: { t: "Hacker in un sistema informatico interno del governo della Tasmania",
        s: "Un sistema informatico interno del governo della Tasmania è stato violato nella notte di venerdì 11 dicembre. Il governo dice che nessun dato personale è stato compromesso, che i servizi pubblici non si sono fermati e che i cittadini non devono fare nulla. Non ha detto quale dipartimento sia stato colpito.",
        who: "Secondo il governo, nessun cittadino è coinvolto.",
        todo: "Per ora non serve fare nulla. Ignora i messaggi sull'attacco che chiedono dati personali o pagamenti." },
      src: "ABC News", u: "https://www.abc.net.au/news/2026-12-12/tasmanian-government-cyber-attack/107493074"
    },
    {
      d: "2026-12-12", c: "EU", org: "LOT Polish Airlines", k: "breach",
      en: { t: "LOT passenger data taken through the company that handles its claims",
        s: "LOT's parent company, Polish Aviation Group, says attackers used logins stolen from the outside company that handles LOT passenger claims to get into some airline data. Some data was downloaded before access was cut off. It has not said how many passengers are affected or what was taken, and it has reported the incident to Poland's data protection authority.",
        who: "Some LOT passengers, especially people who made a claim. The number is not known yet.",
        todo: "Be wary of emails or calls about LOT refunds, compensation or claims. Do not share card details or logins, and check any claim directly on the official LOT website." },
      it: { t: "Dati dei passeggeri LOT presi tramite la società che gestisce i reclami",
        s: "La capogruppo di LOT, Polish Aviation Group, dice che gli attaccanti hanno usato credenziali rubate alla società esterna che gestisce i reclami dei passeggeri per entrare in alcuni dati della compagnia. Alcuni dati sono stati scaricati prima che l'accesso venisse bloccato. Non ha detto quanti passeggeri siano coinvolti né quali dati siano stati presi, e ha segnalato l'incidente all'autorità polacca per la protezione dei dati.",
        who: "Alcuni passeggeri LOT, in particolare chi ha presentato un reclamo. Il numero non è ancora noto.",
        todo: "Diffida di email o chiamate su rimborsi, risarcimenti o reclami LOT. Non condividere dati della carta o credenziali, e verifica ogni pratica direttamente sul sito ufficiale LOT." },
      src: "Reuters via The Star", u: "https://www.thestar.com.my/tech/tech-news/2026/12/12/lot-polish-airlines-external-service-provider-hit-by-cyberattack-pgl-says"
    },
    {
      d: "2026-12-11", c: "AU", org: "Queensland Department of Justice", k: "breach",
      en: { t: "Victims' names and children's court files accessed after a phishing call",
        s: "A Queensland Department of Justice staff member was tricked by a Microsoft Teams call from someone pretending to be IT support, and shared their screen and login. About 11,300 documents were then accessed, including judgments from closed and children's courts. They held confidential details of at least 12 victims or witnesses of crime, and the department is still checking about 2,700 Beenleigh Magistrates Court files.",
        who: "At least 12 victims and witnesses of crime, plus people named in the court files still being checked. The department is contacting the people affected.",
        todo: "If you have a matter in the Queensland courts, watch for a letter or call from the department and confirm it on the department's official number. Real IT support never needs your password or your screen." },
      it: { t: "Nomi di vittime e atti del tribunale dei minori consultati dopo una chiamata di phishing",
        s: "Un dipendente del Dipartimento della Giustizia del Queensland è stato ingannato da una chiamata su Microsoft Teams di una persona che fingeva di essere del supporto informatico, e ha condiviso schermo e credenziali. Sono stati poi consultati circa 11.300 documenti, tra cui sentenze di udienze a porte chiuse e del tribunale dei minori. Contenevano dati riservati di almeno 12 vittime o testimoni di reati, e il dipartimento sta ancora controllando circa 2.700 fascicoli del tribunale di Beenleigh.",
        who: "Almeno 12 vittime e testimoni di reati, più le persone citate nei fascicoli ancora in verifica. Il dipartimento sta contattando le persone coinvolte.",
        todo: "Se hai una causa nei tribunali del Queensland, aspettati una lettera o una chiamata dal dipartimento e verificala al numero ufficiale. Il vero supporto informatico non ha mai bisogno della tua password o del tuo schermo." },
      src: "ABC News", u: "https://www.abc.net.au/news/2026-12-11/qld-department-of-justice-cyber-attack/107487414"
    },
    {
      d: "2026-12-11", c: "AU", org: "Attorney-General's Department", k: "breach",
      en: { t: "Family dispute resolution practitioners' details accessed in a federal breach",
        s: "The federal Attorney-General's Department says someone gained unauthorised access to personal information on its Family Dispute Resolution Register, which lists about 2,500 accredited practitioners. The register holds no client information or financial records. It and some other systems were taken offline, and the register is expected to stay offline until at least Tuesday 15 December.",
        who: "About 2,500 accredited family dispute resolution practitioners. Their clients' details are not on the register.",
        todo: "If you are on the register, be especially alert to unexpected emails, calls or texts, and reset your password when the register comes back online." },
      it: { t: "Dati dei mediatori familiari consultati in una violazione al governo federale",
        s: "Il Dipartimento del Procuratore Generale australiano dice che qualcuno ha avuto accesso non autorizzato ai dati personali del registro dei mediatori familiari (Family Dispute Resolution Register), che elenca circa 2.500 professionisti accreditati. Il registro non contiene dati dei clienti né dati finanziari. Il registro e alcuni altri sistemi sono stati messi offline, e il registro dovrebbe restare offline almeno fino a martedì 15 dicembre.",
        who: "Circa 2.500 mediatori familiari accreditati. I dati dei loro clienti non sono nel registro.",
        todo: "Se sei nel registro, fai molta attenzione a email, chiamate o SMS inattesi, e cambia la password quando il registro torna online." },
      src: "Attorney-General's Department", u: "https://www.ag.gov.au/about-us/publications/family-dispute-resolution-register-cyber-security-incident-statement"
    },
    {
      d: "2026-12-11", c: "AU", org: "Mind Australia", k: "breach", un: true,
      en: { t: "Mental health provider Mind Australia investigates data theft claims",
        s: "A ransomware group listed Mind Australia on its leak site. Mind Australia says it is urgently checking whether the claims are true with cyber security specialists, and will contact people directly if personal data was affected. Its services are running as normal. The same group has claimed attacks on Estia Health and Regis Healthcare.",
        who: "Possibly clients and staff. Mind Australia supports more than 25,000 people a year. Nothing is confirmed yet.",
        todo: "If you use Mind Australia, be careful with unexpected messages about your care, NDIS plan or payments, and do not open links or attachments in them." },
      it: { t: "Il servizio di salute mentale Mind Australia indaga su un presunto furto di dati",
        s: "Un gruppo ransomware ha inserito Mind Australia nel suo sito dove pubblica i dati rubati. Mind Australia dice di stare verificando con urgenza, insieme a esperti di sicurezza informatica, se le affermazioni sono vere, e che contatterà direttamente le persone se dati personali risulteranno coinvolti. I servizi funzionano normalmente. Lo stesso gruppo ha rivendicato attacchi a Estia Health e Regis Healthcare.",
        who: "Forse clienti e personale. Mind Australia assiste più di 25.000 persone l'anno. Per ora non c'è nulla di confermato.",
        todo: "Se usi i servizi di Mind Australia, fai attenzione ai messaggi inattesi su cure, piano NDIS o pagamenti, e non aprire link o allegati." },
      src: "Cyber Daily", u: "https://www.cyberdaily.au/security/14565-mind-australia-confirms-cyber-investigation-underway-in-wake-of-ransomware-claims"
    },
    {
      d: "2026-12-10", c: "UK", org: "Travis Perkins", k: "attack",
      en: { t: "Builders' merchant Travis Perkins confirms a cyber incident",
        s: "Travis Perkins says it was alerted to a cyber security incident on its systems and has brought in independent specialists. Its website went down on the afternoon of Thursday 10 December, but it says it is still trading. The B&Q and Wickes websites also went offline around the same time, and neither company has confirmed a cyber incident. A criminal group claims it took some staff records, but this is not confirmed.",
        who: "Travis Perkins trade customers and staff. Whether any data was taken is not confirmed.",
        todo: "Be wary of emails or calls about your Travis Perkins account, invoices or changes to payment details. Confirm any change of bank details by phoning your branch." },
      it: { t: "Il distributore edile Travis Perkins conferma un incidente informatico",
        s: "Travis Perkins dice di essere stata avvisata di un incidente di sicurezza informatica sui suoi sistemi e di aver chiamato esperti indipendenti. Il sito è andato offline nel pomeriggio di giovedì 10 dicembre, ma l'azienda dice di continuare a lavorare. Anche i siti di B&Q e Wickes sono andati offline più o meno nello stesso momento, e nessuna delle due aziende ha confermato un incidente informatico. Un gruppo criminale sostiene di aver preso alcuni dati del personale, ma non è confermato.",
        who: "Clienti professionali e dipendenti di Travis Perkins. Non è confermato se siano stati presi dati.",
        todo: "Diffida di email o chiamate sul tuo conto Travis Perkins, su fatture o su cambi dei dati di pagamento. Conferma ogni cambio di coordinate bancarie telefonando alla tua filiale." },
      src: "Insight DIY", u: "https://www.insightdiy.co.uk/news/travis-perkins-confirms-cyber-incident-as-bq-wickes-websites-down/17128.htm"
    },
    {
      d: "2026-12-09", c: "WW", org: "HashiCorp", k: "attack",
      en: { t: "HashiCorp takes its HCP Terraform cloud service offline after a break in",
        s: "HashiCorp, owned by IBM, suspended its HCP Terraform cloud service after attackers got unauthorised access to it. It has not said when they got in or whether customer data was reached. Days earlier, attackers had also abused two HashiCorp bot accounts to run credential stealing code across 12 of its software projects. Versions of its products that companies run themselves are not affected.",
        who: "Companies that use HCP Terraform to manage their cloud systems. HashiCorp says it will contact customers if their data is found to be affected.",
        todo: "If your company uses HCP Terraform, check its activity logs, lock Terraform providers to known versions, get them only from official sources and pause automatic upgrades for now. Home users do not need to do anything." },
      it: { t: "HashiCorp spegne il servizio cloud HCP Terraform dopo un'intrusione",
        s: "HashiCorp, di proprietà di IBM, ha sospeso il servizio cloud HCP Terraform dopo che degli attaccanti vi hanno avuto accesso non autorizzato. Non ha detto quando sono entrati né se abbiano raggiunto dati dei clienti. Pochi giorni prima, gli attaccanti avevano anche usato due account automatici di HashiCorp per far girare codice che ruba credenziali in 12 dei suoi progetti software. Le versioni dei prodotti che le aziende gestiscono in proprio non sono coinvolte.",
        who: "Le aziende che usano HCP Terraform per gestire i propri sistemi cloud. HashiCorp dice che contatterà i clienti se risulterà che i loro dati sono coinvolti.",
        todo: "Se la tua azienda usa HCP Terraform, controlla i registri delle attività, blocca i provider Terraform su versioni note, scaricali solo da fonti ufficiali e sospendi per ora gli aggiornamenti automatici. Gli utenti privati non devono fare nulla." },
      src: "BleepingComputer", u: "https://www.bleepingcomputer.com/news/security/hashicorp-confirms-terraform-cloud-breach-suspends-services/"
    },
    {
      d: "2026-12-12", c: "IT", org: "Provincia di Bolzano", k: "attack",
      en: { t: "Cyber attack takes some Bolzano province services offline",
        s: "The South Tyrol provincial government and its IT company, Informatica Alto Adige, were hit by a cyber attack. Some online services were switched off while the problem was dealt with. On 16 December the province said the attack was contained and most services were back, with a few still limited. It says there is no sign of a data leak so far.",
        who: "Residents and businesses using the province's online services.",
        todo: "Nothing to do for now. Use only the official province website, and ignore emails or calls about the attack that ask for logins or payments." },
      it: { t: "Attacco informatico, alcuni servizi della Provincia di Bolzano offline",
        s: "La Provincia autonoma di Bolzano e la sua società informatica, Informatica Alto Adige, hanno subito un attacco informatico. Alcuni servizi online sono stati spenti mentre si risolveva il problema. Il 16 dicembre la Provincia ha detto che l'attacco è stato contenuto e che la maggior parte dei servizi è di nuovo disponibile, mentre alcuni hanno ancora limitazioni. Dice che finora non ci sono indicazioni di fughe di dati.",
        who: "Cittadini e imprese che usano i servizi online della Provincia.",
        todo: "Per ora non serve fare nulla. Usa solo il sito ufficiale della Provincia e ignora email o telefonate sull'attacco che chiedono credenziali o pagamenti." },
      src: "ANSA", u: "https://www.ansa.it/trentino/notizie/2026/12/16/attacco-informatico-alla-provincia-di-bolzano-servizi-ripristinati_713633cc-5a22-402b-a538-99c4b3e3f439.html"
    },
    {
      d: "2026-12-12", c: "UK", org: "Jet2", k: "breach",
      en: { t: "Jet2 customers caught in the Apexx payment company breach",
        s: "Jet2 says about 75,000 customers were affected by the breach at payment provider Apexx, the same company behind the Ryanair breach. For 23 customers, payment details were taken.",
        who: "About 75,000 Jet2 customers. 23 of them had card details taken.",
        todo: "Check your card statements. If Jet2 tells you your card was involved, ask your bank for a new card. Expect fake emails about refunds or bookings." },
      it: { t: "Clienti Jet2 coinvolti nella violazione della società di pagamenti Apexx",
        s: "Jet2 dice che circa 75.000 clienti sono stati colpiti dalla violazione di Apexx, la stessa società di pagamenti dietro la violazione di Ryanair. Per 23 clienti sono stati sottratti i dati di pagamento.",
        who: "Circa 75.000 clienti Jet2. A 23 di loro sono stati sottratti i dati della carta.",
        todo: "Controlla gli estratti conto della carta. Se Jet2 ti dice che la tua carta è coinvolta, chiedi alla banca una carta nuova. Aspettati email false su rimborsi o prenotazioni." },
      src: "ITV News", u: "https://www.itv.com/news/2026-12-12/wizz-air-jet2-and-gumtree-among-the-latest-firms-hit-by-data-breaches"
    },
    {
      d: "2026-12-12", c: "UK", org: "Boots Online Doctor", k: "breach",
      en: { t: "Boots Online Doctor warns health records may have been accessed",
        s: "Boots says health information, medicines and consultation history held by its Online Doctor service may have been accessed.",
        who: "People who have used Boots Online Doctor. The number has not been given.",
        todo: "Watch for messages that mention your medicines or health to make you trust them. Boots will not ask you to log in through a link in a text." },
      it: { t: "Boots Online Doctor: i dati sanitari potrebbero essere stati consultati",
        s: "Boots dice che dati sanitari, farmaci e storico delle visite del servizio Online Doctor potrebbero essere stati consultati.",
        who: "Chi ha usato Boots Online Doctor. Il numero non è stato comunicato.",
        todo: "Diffida dei messaggi che citano i tuoi farmaci o la tua salute per farsi credere. Boots non ti chiederà di accedere tramite un link in un SMS." },
      src: "ITV News", u: "https://www.itv.com/news/2026-12-12/wizz-air-jet2-and-gumtree-among-the-latest-firms-hit-by-data-breaches"
    },
    {
      d: "2026-12-12", c: "UK", org: "Gumtree", k: "breach",
      en: { t: "Gumtree says some user data was copied",
        s: "Gumtree confirmed that some data was copied from its systems. It has not said exactly what was taken.",
        who: "Gumtree users. The number has not been given.",
        todo: "Change your Gumtree password, and the same password anywhere else you used it. Be wary of buyers or sellers who move you off the site or send payment links." },
      it: { t: "Gumtree dice che alcuni dati degli utenti sono stati copiati",
        s: "Gumtree ha confermato che alcuni dati sono stati copiati dai suoi sistemi. Non ha detto con precisione cosa è stato sottratto.",
        who: "Gli utenti di Gumtree. Il numero non è stato comunicato.",
        todo: "Cambia la password di Gumtree, e la stessa password ovunque l'hai usata. Diffida di chi ti sposta fuori dal sito o ti manda link di pagamento." },
      src: "ITV News", u: "https://www.itv.com/news/2026-12-12/wizz-air-jet2-and-gumtree-among-the-latest-firms-hit-by-data-breaches"
    },
    {
      d: "2026-12-11", c: "EU", org: "Ryanair", k: "breach",
      en: { t: "Ryanair passenger details taken through its payment provider",
        s: "Payment company Apexx was breached, exposing about 500,000 Ryanair passengers. Names, contact details and booking references were taken. Ryanair says no payment details were involved. The Irish Data Protection Commission has been told and Ryanair has stopped using Apexx.",
        who: "About 500,000 Ryanair passengers.",
        todo: "Expect convincing fake emails or texts that quote your real booking reference. Do not pay or log in from a link. Go to the Ryanair app or website yourself." },
      it: { t: "Dati dei passeggeri Ryanair sottratti tramite il fornitore dei pagamenti",
        s: "La società di pagamenti Apexx è stata violata, esponendo circa 500.000 passeggeri Ryanair. Sono stati sottratti nomi, recapiti e codici di prenotazione. Ryanair dice che i dati di pagamento non sono coinvolti. Il Garante irlandese è stato informato e Ryanair ha smesso di usare Apexx.",
        who: "Circa 500.000 passeggeri Ryanair.",
        todo: "Aspettati email o SMS falsi molto credibili che citano il tuo vero codice di prenotazione. Non pagare e non accedere da un link. Apri tu l'app o il sito Ryanair." },
      src: "RTÉ", u: "https://www.rte.ie/news/ireland/2026/1211/1602644-ryanair-data-breach-customers/"
    },
    {
      d: "2026-12-11", c: "AU", org: "David Jones", k: "breach",
      en: { t: "David Jones customer records accessed",
        s: "David Jones found someone had got into a system holding customer information. Names, emails, postal addresses, phone numbers, dates of birth, past purchases and rewards details were exposed. Customers are being asked to reset their account passwords. The number affected has not been given.",
        who: "David Jones customers with an online account or rewards membership.",
        todo: "Reset your David Jones password, and change it anywhere else you used the same one. Be wary of messages that mention your past purchases." },
      it: { t: "Violati i dati dei clienti di David Jones",
        s: "David Jones ha scoperto un accesso non autorizzato a un sistema con i dati dei clienti. Sono stati esposti nomi, email, indirizzi, numeri di telefono, date di nascita, acquisti passati e dati del programma fedeltà. Ai clienti viene chiesto di reimpostare la password. Il numero delle persone coinvolte non è stato comunicato.",
        who: "Clienti David Jones con un account online o una tessera fedeltà.",
        todo: "Reimposta la password di David Jones e cambiala ovunque hai usato la stessa. Diffida dei messaggi che citano i tuoi acquisti passati." },
      src: "1News", u: "https://www.1news.co.nz/2026/12/12/david-jones-the-latest-victim-of-cyber-breach-customer-info-exposed/"
    },
    {
      d: "2026-12-11", c: "AU", org: "Virgin Australia", k: "breach",
      en: { t: "Virgin Australia staff details exposed through an outside platform",
        s: "A platform run by another company held names, work emails and job titles of current and former Virgin Australia staff and contractors, and it was breached. Virgin says customers are not affected and its own systems are secure.",
        who: "Current and former Virgin Australia employees and contractors. Not customers.",
        todo: "If you worked there, expect targeted phishing that uses your job title. Check any request for money or logins with a phone call to a number you already know." },
      it: { t: "Esposti i dati del personale Virgin Australia tramite una piattaforma esterna",
        s: "Una piattaforma gestita da un'altra azienda conteneva nomi, email di lavoro e ruoli di dipendenti e collaboratori, attuali ed ex, di Virgin Australia, ed è stata violata. Virgin dice che i clienti non sono coinvolti e che i suoi sistemi sono sicuri.",
        who: "Dipendenti e collaboratori Virgin Australia, attuali ed ex. Non i clienti.",
        todo: "Se ci hai lavorato, aspettati phishing mirato che usa il tuo ruolo. Verifica ogni richiesta di soldi o credenziali con una telefonata a un numero che conosci già." },
      src: "SBS News", u: "https://www.sbs.com.au/news/article/cyber-attacks-cause-mass-disruption-worldwide-as-more-australian-companies-breached/aqxajbe94"
    },
    {
      d: "2026-12-11", c: "AU", org: "Crown Resorts", k: "breach",
      en: { t: "Crown Rewards members' details exposed at an outside provider",
        s: "Crown says customer information held by another company was accessed. It covers details collected when people joined Crown Rewards or had a card reprinted. What was exposed varies from person to person. Crown is contacting those affected by email or SMS.",
        who: "Some Crown Rewards members. The number has not been confirmed.",
        todo: "Read any message from Crown carefully, and do not click links in it. Log in to Crown Rewards yourself if you want to check your account." },
      it: { t: "Esposti i dati dei membri Crown Rewards presso un fornitore esterno",
        s: "Crown dice che sono stati consultati dati dei clienti custoditi da un'altra azienda. Riguardano i dati raccolti all'iscrizione a Crown Rewards o alla ristampa della tessera. I dati esposti variano da persona a persona. Crown sta contattando gli interessati via email o SMS.",
        who: "Alcuni membri Crown Rewards. Il numero non è stato confermato.",
        todo: "Leggi con attenzione ogni messaggio di Crown e non cliccare i link. Se vuoi controllare il tuo account, accedi tu a Crown Rewards." },
      src: "Asia Gaming Brief", u: "https://asgam.com/2026/12/11/crown-resorts-among-growing-list-of-australian-companies-breached-by-wave-of-cyber-attacks/"
    },
    {
      d: "2026-12-10", c: "US", org: "US Cyber Command", k: "attack", un: true,
      en: { t: "Reports say a foreign state hacked US Cyber Command networks",
        s: "NBC News reported that a foreign adversary broke into two internal, unclassified networks at US Cyber Command, the military's cyber unit. This has not been officially confirmed. Separately, the Pentagon took some software offline after a supplier reported that its code had been tampered with.",
        who: "US military systems. No impact on the public has been reported.",
        todo: "Nothing for you to do. It shows that even the best defended networks get breached." },
      it: { t: "Secondo indiscrezioni uno Stato straniero ha violato le reti del Cyber Command USA",
        s: "NBC News riferisce che un avversario straniero è entrato in due reti interne non classificate del Cyber Command, il comando cyber delle forze armate USA. La notizia non è stata confermata ufficialmente. A parte, il Pentagono ha spento alcuni software dopo che un fornitore ha segnalato una manomissione del codice.",
        who: "Sistemi militari USA. Non sono segnalati effetti sul pubblico.",
        todo: "Non devi fare nulla. Dimostra che anche le reti più protette possono essere violate." },
      src: "BleepingComputer", u: "https://www.bleepingcomputer.com/news/security/hackers-reportedly-breach-us-cyber-command-target-pentagon/"
    },
    {
      d: "2026-12-10", c: "AU", org: "Bunnings", k: "breach",
      en: { t: "Bunnings breach hits about 70,000 customers and suppliers",
        s: "A weakness in Bunnings website and app accounts let someone reach the details of about 70,000 customers and suppliers in Australia and New Zealand. Names, emails and some phone numbers were exposed. Passwords and card details are reported not to be involved.",
        who: "About 70,000 Bunnings customers and suppliers in Australia and New Zealand.",
        todo: "Be wary of unexpected emails or texts that look like Bunnings, especially order, delivery or prize messages. Use the official app or website." },
      it: { t: "Violazione Bunnings: coinvolti circa 70.000 clienti e fornitori",
        s: "Una falla negli account del sito e dell'app di Bunnings ha permesso di accedere ai dati di circa 70.000 clienti e fornitori in Australia e Nuova Zelanda. Sono stati esposti nomi, email e alcuni numeri di telefono. Secondo quanto riportato, password e carte non sono coinvolte.",
        who: "Circa 70.000 clienti e fornitori Bunnings in Australia e Nuova Zelanda.",
        todo: "Diffida di email o SMS inattesi che sembrano di Bunnings, soprattutto su ordini, consegne o premi. Usa l'app o il sito ufficiale." },
      src: "iTnews", u: "https://www.itnews.com.au/news/bunnings-data-breach-impacts-70000-customers-and-suppliers-631034"
    },
    {
      d: "2026-12-10", c: "WW", org: "Changi Airport", k: "breach",
      en: { t: "Passport details of about 1.7 million Changi Airport travellers stolen",
        s: "Singapore's Changi Airport Group found intruders in a cloud system on 6 December and said four days later that flight booking data, including passport details, of about 1.7 million passengers was taken. Card and bank details were not taken and flights ran normally.",
        who: "About 1.7 million people who flew through Singapore Changi. Which dates and airlines are covered has not been said.",
        todo: "If you flew through Changi, expect scam calls and emails pretending to be an airline or the airport. Your passport number alone cannot be used to travel, but keep an eye out for identity misuse." },
      it: { t: "Rubati i dati del passaporto di circa 1,7 milioni di viaggiatori a Changi",
        s: "Il gestore dell'aeroporto Changi di Singapore ha scoperto intrusi in un sistema cloud il 6 dicembre e quattro giorni dopo ha comunicato il furto dei dati di prenotazione, compresi i dati del passaporto, di circa 1,7 milioni di passeggeri. Carte e conti bancari non sono stati toccati e i voli sono proseguiti regolarmente.",
        who: "Circa 1,7 milioni di persone transitate a Singapore Changi. Non è stato detto quali date e compagnie sono coinvolte.",
        todo: "Se sei passato da Changi, aspettati telefonate ed email truffa che fingono di essere una compagnia aerea o l'aeroporto. Il solo numero del passaporto non basta per viaggiare, ma tieni d'occhio eventuali furti d'identità." },
      src: "Business Insurance", u: "https://www.businessinsurance.com/singapores-changi-airport-investigates-breach-of-1-7-million-passengers-data/"
    },
    {
      d: "2026-12-10", c: "WW", org: "Nestlé", k: "breach", un: true,
      en: { t: "Nestlé confirms hackers reached staff, consumer and partner data",
        s: "Nestlé confirmed that an outsider accessed some company data, including employee details and some consumer and partner data. Two criminal groups claim the attack. One claims 51 GB of files and an 80 million dollar ransom demand, which Nestlé has not confirmed.",
        who: "Some Nestlé staff, consumers and business partners. Numbers have not been given.",
        todo: "If you have dealt with Nestlé directly, for example a competition or customer service, be wary of messages that use that." },
      it: { t: "Nestlé conferma che gli hacker hanno raggiunto dati di dipendenti, consumatori e partner",
        s: "Nestlé ha confermato un accesso esterno ad alcuni dati aziendali, tra cui dati dei dipendenti e alcuni dati di consumatori e partner. Due gruppi criminali rivendicano l'attacco. Uno parla di 51 GB di file e di un riscatto da 80 milioni di dollari, cose che Nestlé non ha confermato.",
        who: "Alcuni dipendenti, consumatori e partner di Nestlé. I numeri non sono stati comunicati.",
        todo: "Se hai avuto contatti diretti con Nestlé, per esempio un concorso o il servizio clienti, diffida dei messaggi che li citano." },
      src: "SecurityWeek", u: "https://www.securityweek.com/nestle-confirms-hackers-accessed-employee-and-consumer-data/"
    },
    {
      d: "2026-12-09", c: "AU", org: "NAB", k: "outage",
      en: { t: "Attack floods NAB and knocks out online banking",
        s: "From about 4:45pm on 9 December a flood of junk traffic (a DDoS attack) took NAB's online banking down. Service came back that night. NAB says no customer data was taken. Two other big banks fought off similar attacks.",
        who: "NAB customers who could not use online banking that evening.",
        todo: "Nothing was stolen, so there is nothing to change. Ignore any text that says you must log in to fix your account after the outage." },
      it: { t: "Un attacco blocca l'home banking di NAB",
        s: "Dalle 16:45 circa del 9 dicembre un'ondata di traffico inutile (un attacco DDoS) ha bloccato l'home banking di NAB. Il servizio è tornato la sera stessa. NAB dice che nessun dato dei clienti è stato sottratto. Altre due grandi banche hanno respinto attacchi simili.",
        who: "I clienti NAB che quella sera non hanno potuto usare l'home banking.",
        todo: "Non è stato rubato nulla, quindi non c'è niente da cambiare. Ignora gli SMS che dicono che devi accedere per sistemare il conto dopo il disservizio." },
      src: "ABC News", u: "https://www.abc.net.au/news/2026-12-09/nab-online-banking-down-with-company-racing-to-restore-services/107481196"
    },
    {
      d: "2026-12-09", c: "AU", org: "4WD Supacentre", k: "breach",
      en: { t: "Card details skimmed at 4WD Supacentre's online checkout",
        s: "Someone secretly changed the 4WD Supacentre (Adventure Kings) website so that card details typed at checkout could be captured, reportedly between 30 November and 9 December. Names, addresses, emails and phone numbers may also be exposed. The online store was taken offline.",
        who: "People who bought from the 4WD Supacentre website, reportedly between 30 November and 9 December. The number has not been given.",
        todo: "If you bought online in that window, call your bank, ask for a new card and check for payments you do not recognise. The company set up a help line on 1800 840 291. IDCARE gives free help on 1800 595 160." },
      it: { t: "Dati delle carte rubati al checkout online di 4WD Supacentre",
        s: "Qualcuno ha modificato di nascosto il sito di 4WD Supacentre (Adventure Kings) per catturare i dati delle carte inseriti al checkout, secondo quanto riportato tra il 30 novembre e il 9 dicembre. Potrebbero essere esposti anche nomi, indirizzi, email e numeri di telefono. Il negozio online è stato chiuso.",
        who: "Chi ha comprato sul sito di 4WD Supacentre, secondo quanto riportato tra il 30 novembre e il 9 dicembre. Il numero non è stato comunicato.",
        todo: "Se hai comprato online in quel periodo, chiama la banca, chiedi una carta nuova e controlla i pagamenti che non riconosci. L'azienda ha attivato un numero di assistenza, 1800 840 291. IDCARE offre aiuto gratuito al 1800 595 160." },
      src: "4X4 Australia", u: "https://www.4x4australia.com.au/news/4wd-supacentre-cyber-attack-credit-card-details"
    },
    {
      d: "2026-12-08", c: "AU", org: "Australia Post", k: "breach",
      en: { t: "Australia Post breach exposes about 5 million customers",
        s: "Through an outside supplier, attackers reached the names, addresses, emails and delivery instructions of about 5 million customers. Details of hundreds of thousands of current and former staff, including phone numbers, dates of birth and pay, were also exposed. Deliveries were not affected. The CEO apologised for the slow notice.",
        who: "About 5 million Australia Post customers, plus current and former staff.",
        todo: "Fake parcel texts will get more convincing now that scammers have real addresses. Australia Post does not text links asking you to pay or update details. Track parcels only in the official app." },
      it: { t: "Violazione di Australia Post: esposti circa 5 milioni di clienti",
        s: "Attraverso un fornitore esterno, gli attaccanti hanno raggiunto nomi, indirizzi, email e istruzioni di consegna di circa 5 milioni di clienti. Sono stati esposti anche i dati di centinaia di migliaia di dipendenti attuali ed ex, compresi telefono, data di nascita e stipendio. Le consegne non hanno subito problemi. L'amministratore delegato si è scusato per il ritardo nella comunicazione.",
        who: "Circa 5 milioni di clienti Australia Post, più dipendenti attuali ed ex.",
        todo: "Gli SMS falsi sui pacchi diventeranno più credibili ora che i truffatori hanno indirizzi veri. Australia Post non manda link per pagare o aggiornare i dati. Traccia i pacchi solo nell'app ufficiale." },
      src: "ABC News", u: "https://www.abc.net.au/news/2026-12-08/australia-post-hack-exposes-data-of-5-million-australians/107477284"
    },
    {
      d: "2026-12-08", c: "AU", org: "Woolworths", k: "outage",
      en: { t: "Second attack shuts Woolworths online shopping",
        s: "Days after its customer database breach, a second cyber attack found on 8 December forced Woolworths to take its online shopping and some systems used by stores offline. Stores stayed open. Woolworths says the shutdown cost about 180 million dollars in sales between 8 and 13 December. On 16 December it said online shopping will not come back until the new year, and will return in stages once it is safe.",
        who: "Woolworths and Big W online shoppers and Everyday Rewards members.",
        todo: "Shop in store or wait for the official all clear. Ignore texts offering refunds or bonus points for the disruption." },
      it: { t: "Un secondo attacco blocca la spesa online di Woolworths",
        s: "Pochi giorni dopo la violazione del database clienti, un secondo attacco informatico scoperto l'8 dicembre ha costretto Woolworths a spegnere la spesa online e alcuni sistemi usati dai negozi. I negozi sono rimasti aperti. Woolworths dice che il blocco è costato circa 180 milioni di dollari di vendite tra l'8 e il 13 dicembre. Il 16 dicembre ha detto che la spesa online non tornerà prima del nuovo anno e riprenderà per gradi quando sarà sicura.",
        who: "Chi fa acquisti online da Woolworths e Big W e i membri Everyday Rewards.",
        todo: "Fai la spesa in negozio o aspetta la comunicazione ufficiale. Ignora gli SMS che offrono rimborsi o punti extra per il disservizio." },
      src: "ABC News", u: "https://www.abc.net.au/news/2026-12-16/woolworths-delays-online-shopping-restart-until-2027/107501788"
    },
    {
      d: "2026-12-06", c: "WW", org: "LG Energy Solution", k: "attack", un: true,
      en: { t: "Cyber attack halts LG Energy Solution battery plants",
        s: "LG's battery maker detected an attack early on 6 December and shut its network around the world, stopping production at several plants. Some reports say all 15 plants. The Akira ransomware group claims to have stolen 1.7 TB of data, which LG has not confirmed.",
        who: "The company and its staff. No impact on the public has been reported.",
        todo: "Nothing for you to do." },
      it: { t: "Un attacco informatico ferma le fabbriche di batterie di LG Energy Solution",
        s: "Il produttore di batterie di LG ha rilevato un attacco all'alba del 6 dicembre e ha spento la rete in tutto il mondo, fermando la produzione in diversi stabilimenti. Alcune fonti parlano di tutti i 15. Il gruppo ransomware Akira dice di aver rubato 1,7 TB di dati, cosa che LG non ha confermato.",
        who: "L'azienda e i suoi dipendenti. Non sono segnalati effetti sul pubblico.",
        todo: "Non devi fare nulla." },
      src: "TechRadar", u: "https://www.techradar.com/pro/security/ransomware-attack-hits-lg-battery-subsidiary"
    },
    {
      d: "2026-12-07", c: "IT", org: "Postepay e Intesa Sanpaolo", k: "breach",
      en: { t: "18,313 Italian payment cards compromised, including 7,437 Postepay cards",
        s: "Card details of 18,313 Italian payment cards were stolen between 17 and 25 November, according to a report published on 7 December. They include 7,437 Postepay cards and 2,026 Intesa Sanpaolo cards.",
        who: "Holders of the affected cards. Banks normally contact those involved.",
        todo: "Check your card movements in the official app. If you see something you do not recognise, block the card from the app and call your bank. Never give a code from an SMS to someone who calls you." },
      it: { t: "Compromesse 18.313 carte italiane, tra cui 7.437 Postepay",
        s: "I dati di 18.313 carte di pagamento italiane sono stati rubati tra il 17 e il 25 novembre, secondo un rapporto pubblicato il 7 dicembre. Tra queste ci sono 7.437 carte Postepay e 2.026 carte Intesa Sanpaolo.",
        who: "I titolari delle carte coinvolte. Di solito le banche contattano gli interessati.",
        todo: "Controlla i movimenti della carta nell'app ufficiale. Se vedi qualcosa che non riconosci, blocca la carta dall'app e chiama la banca. Non dare mai un codice ricevuto via SMS a chi ti telefona." },
      src: "Fanpage", u: "https://www.fanpage.it/innovazione/tecnologia/in-italia-violate-7-437-postepay-e-2-026-carte-intesa-sanpaolo-nel-maxi-furto-con-lintelligenza-artificiale/"
    },
    {
      d: "2026-12-06", c: "IT", org: "Caffè Carraro", k: "breach",
      en: { t: "Card skimming code found on the Caffè Carraro online shop",
        s: "Malicious code on the Caffè Carraro online shop captured customer data, including payment details, between 21 July and 24 November.",
        who: "People who bought from the Caffè Carraro online shop in that period.",
        todo: "If you bought there in that window, ask your bank for a new card and check past statements." },
      it: { t: "Codice per rubare le carte trovato nello shop online di Caffè Carraro",
        s: "Un codice malevolo nello shop online di Caffè Carraro ha catturato dati dei clienti, compresi i dati di pagamento, tra il 21 luglio e il 24 novembre.",
        who: "Chi ha comprato nello shop online di Caffè Carraro in quel periodo.",
        todo: "Se hai comprato lì in quel periodo, chiedi alla banca una carta nuova e controlla gli estratti conto passati." },
      src: "Il Giornale di Vicenza", u: "https://www.ilgiornaledivicenza.it/territorio-vicentino/schio/attacco-informatico-carraro-sottratti-dati-clienti-web-1.13204577"
    },
    {
      d: "2026-12-05", c: "IT", org: "Mooney", k: "breach", un: true,
      en: { t: "Mooney confirms a cyber attack and data theft",
        s: "Payments company Mooney confirmed it was attacked and that data was stolen. The attackers claim to have 66 GB, which has not been confirmed.",
        who: "Mooney customers may be involved. The company has not said who.",
        todo: "Expect fake messages that look like Mooney or a payment receipt. Never pay or confirm anything from a link. Check in the official app." },
      it: { t: "Mooney conferma un attacco informatico e il furto di dati",
        s: "La società di pagamenti Mooney ha confermato l'attacco e il furto di dati. Gli attaccanti dicono di avere 66 GB, cosa non confermata.",
        who: "Potrebbero essere coinvolti clienti Mooney. L'azienda non ha detto chi.",
        todo: "Aspettati messaggi falsi che sembrano di Mooney o ricevute di pagamento. Non pagare e non confermare nulla da un link. Controlla nell'app ufficiale." },
      src: "Cybersecurity360", u: "https://www.cybersecurity360.it/nuove-minacce/mooney-conferma-lattacco-informatico-e-il-furto-di-dati-cosa-sappiamo/"
    },
    {
      d: "2026-12-04", c: "AU", org: "Woolworths", k: "breach",
      en: { t: "Woolworths Everyday Rewards database breached",
        s: "Woolworths said criminals got into a database of about 14 million customer and member records. Names, dates of birth, home addresses, emails, phone numbers and Everyday Rewards card numbers were exposed. Cards, bank details and passwords were not. 14 million is the number of records, and Woolworths is still working out how many people that is. A sample of the data was posted online. On 16 December Woolworths said a court order bans anyone from accessing or sharing the stolen data. A researcher says the data was briefly open on the internet and holds more than Woolworths has disclosed, such as pet insurance telehealth records and parcel tracking records. Woolworths says these reports are unverified.",
        who: "Everyday Rewards members and Woolworths customers.",
        todo: "Woolworths will never ask for your password or send you a link to log in. Use only the official app. IDCARE gives free help on 1800 595 160." },
      it: { t: "Violato il database Everyday Rewards di Woolworths",
        s: "Woolworths ha detto che dei criminali sono entrati in un database con circa 14 milioni di record di clienti e iscritti. Sono stati esposti nomi, date di nascita, indirizzi, email, numeri di telefono e numeri delle tessere Everyday Rewards. Carte, conti e password no. 14 milioni è il numero di record, e Woolworths sta ancora verificando quante persone sono. Un campione dei dati è stato pubblicato online. Il 16 dicembre Woolworths ha detto che un ordine del tribunale vieta a chiunque di accedere ai dati rubati o di diffonderli. Un ricercatore dice che i dati sono rimasti per poco tempo aperti su internet e contengono più di quanto Woolworths abbia dichiarato, come dati del servizio veterinario online dell'assicurazione per animali e dati di tracciamento dei pacchi. Woolworths dice che queste notizie non sono verificate.",
        who: "Membri Everyday Rewards e clienti Woolworths.",
        todo: "Woolworths non ti chiederà mai la password e non ti manderà link per accedere. Usa solo l'app ufficiale. IDCARE offre aiuto gratuito al 1800 595 160." },
      src: "ABC News", u: "https://www.abc.net.au/news/2026-12-16/stolen-data-from-woolworths-hack-allegedly-made-public/107505124"
    },
    {
      d: "2026-12-04", c: "AU", org: "Monash IVF", k: "breach",
      en: { t: "Monash IVF patient data copied by hackers",
        s: "Monash IVF told the ASX that attackers got in on 1 and 2 December, through a staff member being tricked and a website weakness, and copied patient information. Clinical audit files and fertility enquiry details are involved, and reports say Medicare numbers and some bank details too. Embryos, eggs and sperm were not affected and clinics stayed open.",
        who: "Some Monash IVF patients and people who made enquiries. The full number is still being worked out.",
        todo: "If you are a patient, watch for messages that use your treatment details. Monash IVF will contact you directly. Ask your bank to watch your account if you are told bank details were involved." },
      it: { t: "Hacker copiano i dati dei pazienti di Monash IVF",
        s: "Monash IVF ha comunicato alla Borsa australiana che gli attaccanti sono entrati l'1 e il 2 dicembre, ingannando un dipendente e sfruttando una falla del sito, e hanno copiato dati dei pazienti. Sono coinvolti file di audit clinico e richieste di informazioni sulla fertilità, e secondo alcune fonti anche numeri Medicare e alcuni dati bancari. Embrioni, ovuli e sperma non sono stati toccati e le cliniche sono rimaste aperte.",
        who: "Alcuni pazienti di Monash IVF e persone che hanno chiesto informazioni. Il numero totale è ancora in verifica.",
        todo: "Se sei paziente, diffida dei messaggi che usano i dettagli delle tue cure. Monash IVF ti contatterà direttamente. Se ti dicono che sono coinvolti i tuoi dati bancari, chiedi alla banca di sorvegliare il conto." },
      src: "iTnews", u: "https://www.itnews.com.au/news/monash-ivf-says-social-engineering-helped-hackers-copy-patient-data-630868"
    },
    {
      d: "2026-11-24", c: "US", org: "CIA and ODNI", k: "attack", un: true,
      en: { t: "Intelligence system used by the CIA breached",
        s: "US officials confirmed an intrusion into an unclassified system the CIA and the Office of the Director of National Intelligence use to study public information online. Classified systems were not affected. Reports from unnamed sources say the attackers used an AI hacking tool called ARTEX and that China may be behind it. None of that is confirmed.",
        who: "US intelligence agencies. No impact on the public has been reported.",
        todo: "Nothing for you to do." },
      it: { t: "Violato un sistema di intelligence usato dalla CIA",
        s: "Funzionari USA hanno confermato un'intrusione in un sistema non classificato che la CIA e l'Ufficio del Direttore dell'intelligence nazionale usano per analizzare informazioni pubbliche online. I sistemi classificati non sono stati toccati. Fonti anonime dicono che gli attaccanti hanno usato uno strumento di hacking basato sull'IA chiamato ARTEX e che dietro potrebbe esserci la Cina. Nulla di questo è confermato.",
        who: "Le agenzie di intelligence USA. Non sono segnalati effetti sul pubblico.",
        todo: "Non devi fare nulla." },
      src: "Defense One", u: "https://www.defenseone.com/threats/2026/11/cia-odni-unclassified-intelligence-system-hacked/417445/"
    },
    {
      "d": "2026-12-11",
      "c": "AU",
      "org": "Monash IVF",
      "k": "breach",
      "un": true,
      "en": {
        "t": "Hackers threaten to publish Monash IVF patient data, court blocks it",
        "s": "The hackers behind the Monash IVF breach demanded a ransom by Sunday 13 December and threatened to release the data of more than 18,000 patients. Their figures have not been checked independently. On 11 December, Monash IVF won an interim order from the NSW Supreme Court that bans anyone from publishing or sharing the stolen data.",
        "who": "Monash IVF patients and people who made fertility enquiries.",
        "todo": "Do not go looking for leaked files: sharing them is now against a court order. Watch for messages that mention your treatment and contact Monash IVF only through numbers you already know."
      },
      "it": {
        "t": "Gli hacker minacciano di pubblicare i dati dei pazienti di Monash IVF, il tribunale lo vieta",
        "s": "Gli hacker dietro la violazione di Monash IVF hanno chiesto un riscatto entro domenica 13 dicembre, minacciando di diffondere i dati di oltre 18.000 pazienti. I loro numeri non sono stati verificati in modo indipendente. L'11 dicembre Monash IVF ha ottenuto dalla Corte Suprema del NSW un'ordinanza provvisoria che vieta a chiunque di pubblicare o condividere i dati rubati.",
        "who": "Pazienti di Monash IVF e persone che hanno chiesto informazioni sulla fertilità.",
        "todo": "Non cercare i file trapelati: condividerli ora viola un ordine del tribunale. Diffida dei messaggi che citano le tue cure e contatta Monash IVF solo ai numeri che conosci già."
      },
      "src": "ABC News",
      "u": "https://www.abc.net.au/news/2026-12-10/monash-ivf-hacker-threatens-data-release/107484078"
    },
    {
      "d": "2026-12-10",
      "c": "EU",
      "org": "Wizz Air",
      "k": "breach",
      "en": {
        "t": "Wizz Air customer emails and scrambled passwords taken",
        "s": "Wizz Air said someone reached the email addresses and password hashes of some customer accounts. A hash is a scrambled form of the password, but weak passwords can sometimes be worked out from it. Card details were not involved.",
        "who": "Some Wizz Air account holders. The number has not been given.",
        "todo": "Change your Wizz Air password, and change it anywhere else you used the same one. Turn on two step login where you can. Expect fake flight change or refund emails."
      },
      "it": {
        "t": "Sottratte email e password cifrate dei clienti Wizz Air",
        "s": "Wizz Air ha detto che qualcuno ha raggiunto gli indirizzi email e le password cifrate (hash) di alcuni account. L'hash è una forma rimescolata della password, ma quelle deboli a volte si possono ricavare. I dati delle carte non sono coinvolti.",
        "who": "Alcuni titolari di account Wizz Air. Il numero non è stato comunicato.",
        "todo": "Cambia la password di Wizz Air e cambiala ovunque hai usato la stessa. Attiva la verifica in due passaggi dove puoi. Aspettati email false su cambi volo o rimborsi."
      },
      "src": "ITV News",
      "u": "https://www.itv.com/news/2026-12-12/wizz-air-jet2-and-gumtree-among-the-latest-firms-hit-by-data-breaches"
    },
    {
      "d": "2026-12-10",
      "c": "AU",
      "org": "4Cyte Pathology",
      "k": "breach",
      "un": true,
      "en": {
        "t": "4Cyte Pathology investigates a claimed theft of lab data",
        "s": "Pathology company 4Cyte said someone got unauthorised access to part of its systems. A criminal group called 2027 Dataleaks claims to hold staff records and thousands of lab test rows. 4Cyte is checking those claims. Its testing services are running normally.",
        "who": "Possibly some 4Cyte patients and staff. Nothing has been confirmed.",
        "todo": "4Cyte says it will tell anyone affected. Until then, be wary of calls or messages that mention your test results."
      },
      "it": {
        "t": "4Cyte Pathology indaga su un presunto furto di dati di laboratorio",
        "s": "Il laboratorio di analisi 4Cyte ha detto che qualcuno ha avuto accesso non autorizzato a una parte dei suoi sistemi. Un gruppo criminale chiamato 2027 Dataleaks dice di avere schede del personale e migliaia di righe di esami. 4Cyte sta verificando. I servizi di analisi funzionano normalmente.",
        "who": "Forse alcuni pazienti e dipendenti di 4Cyte. Nulla è confermato.",
        "todo": "4Cyte dice che avviserà gli interessati. Nel frattempo diffida di telefonate o messaggi che citano i tuoi esami."
      },
      "src": "Cyber Daily",
      "u": "https://www.cyberdaily.au/security/14556-exclusive-4cyte-pathology-investigating-data-breach-hacker-claims-lab-data-exposed"
    },
    {
      "d": "2026-12-09",
      "c": "AU",
      "org": "Cabrini Health",
      "k": "breach",
      "en": {
        "t": "Cabrini confirms some patient information was in hacked data",
        "s": "Melbourne hospital group Cabrini found someone using one administrative staff account on 3 December. On 9 December it confirmed that some limited patient information was in the data involved. It has not said how many patients or what kind of information. The 2027 Dataleaks group lists Cabrini on its leak site.",
        "who": "Some Cabrini patients and staff. Cabrini will contact those at risk directly.",
        "todo": "Be careful with unexpected emails, calls or texts that claim to be from Cabrini. Call the hospital on its listed number if you are unsure."
      },
      "it": {
        "t": "Cabrini conferma che alcuni dati dei pazienti erano tra quelli violati",
        "s": "Il gruppo ospedaliero Cabrini di Melbourne ha scoperto il 3 dicembre che qualcuno usava l'account di un dipendente amministrativo. Il 9 dicembre ha confermato che tra i dati coinvolti c'erano alcune informazioni limitate sui pazienti. Non ha detto quanti pazienti né quali dati. Il gruppo 2027 Dataleaks elenca Cabrini sul suo sito di fughe di dati.",
        "who": "Alcuni pazienti e dipendenti di Cabrini. Cabrini contatterà direttamente chi è a rischio.",
        "todo": "Fai attenzione a email, telefonate o SMS inattesi che dicono di essere di Cabrini. Se hai dubbi chiama l'ospedale al numero ufficiale."
      },
      "src": "Breach News",
      "u": "https://breachnews.com/breaches/2027-dataleaks-australian-healthcare-leak-claims/"
    },
    {
      "d": "2026-12-09",
      "c": "AU",
      "org": "Estia Health",
      "k": "breach",
      "un": true,
      "en": {
        "t": "Aged care provider Estia Health responds to a cyber incident",
        "s": "Estia Health said an outside party got unauthorised access to its systems and that someone is claiming online to hold some of its information. The 2027 Dataleaks group listed Estia on 6 December. The investigation is ongoing and no data has been confirmed. Care services are not affected.",
        "who": "Possibly residents, families and staff. Nothing has been confirmed yet.",
        "todo": "Estia says it will never ask for passwords, bank details or payments by phone, email, text or WhatsApp. Treat any such request as a scam."
      },
      "it": {
        "t": "La rete di RSA Estia Health gestisce un incidente informatico",
        "s": "Estia Health ha detto che un soggetto esterno ha avuto accesso non autorizzato ai suoi sistemi e che qualcuno sostiene online di avere alcuni suoi dati. Il gruppo 2027 Dataleaks ha elencato Estia il 6 dicembre. L'indagine è in corso e nessun dato è stato confermato. L'assistenza non ha subito effetti.",
        "who": "Forse ospiti, familiari e personale. Nulla è ancora confermato.",
        "todo": "Estia dice che non chiederà mai password, dati bancari o pagamenti per telefono, email, SMS o WhatsApp. Considera ogni richiesta del genere una truffa."
      },
      "src": "Cyber Daily",
      "u": "https://www.cyberdaily.au/security/14553-exclusive-estia-health-regis-healthcare-investigating-data-breaches-as-cyber-extortionist-lists-8-aussie-healthcare-providers"
    },
    {
      "d": "2026-12-09",
      "c": "AU",
      "org": "Regis Healthcare",
      "k": "breach",
      "en": {
        "t": "Regis Healthcare says some staff, resident and visitor data was hit",
        "s": "Aged care provider Regis had a cyber incident on 1 December. It says some limited employee, resident and visitor data was affected, but no clinical records, identity documents, government numbers or bank details. Care was not disrupted. The 2027 Dataleaks group also lists Regis on its leak site.",
        "who": "Some Regis employees, residents and visitors.",
        "todo": "Watch for messages pretending to be Regis, especially ones asking for money or logins. Regis posts updates on regis.com.au."
      },
      "it": {
        "t": "Regis Healthcare: colpiti alcuni dati di personale, ospiti e visitatori",
        "s": "La rete di RSA Regis ha subito un incidente informatico il 1° dicembre. Dice che sono coinvolti alcuni dati limitati di dipendenti, ospiti e visitatori, ma non cartelle cliniche, documenti d'identità, numeri governativi o dati bancari. L'assistenza non si è interrotta. Anche Regis compare sul sito del gruppo 2027 Dataleaks.",
        "who": "Alcuni dipendenti, ospiti e visitatori di Regis.",
        "todo": "Diffida dei messaggi che fingono di essere Regis, soprattutto se chiedono soldi o credenziali. Regis pubblica aggiornamenti su regis.com.au."
      },
      "src": "Cyber Daily",
      "u": "https://www.cyberdaily.au/security/14553-exclusive-estia-health-regis-healthcare-investigating-data-breaches-as-cyber-extortionist-lists-8-aussie-healthcare-providers"
    },
    {
      "d": "2026-12-05",
      "c": "AU",
      "org": "Village Roadshow Theme Parks",
      "k": "breach",
      "en": {
        "t": "Theme park customers exposed through ticketing company accesso",
        "s": "Village Roadshow Theme Parks (Movie World, Sea World, Wet'n'Wild) confirmed that its customers' personal information was accessed through a breach at its ticketing provider, accesso. It says there is no sign that card or bank details were involved. SEA LIFE Sydney Aquarium is also understood to be affected, along with LEGOLAND parks overseas.",
        "who": "Some Village Roadshow theme park customers. The number has not been given.",
        "todo": "If your pass barcode was affected you will be sent a new one. Be wary of ticket deals or refund messages that arrive out of the blue."
      },
      "it": {
        "t": "Clienti dei parchi a tema esposti tramite la società di biglietti accesso",
        "s": "Village Roadshow Theme Parks (Movie World, Sea World, Wet'n'Wild) ha confermato che i dati dei suoi clienti sono stati consultati in una violazione del suo fornitore di biglietti, accesso. Dice che non ci sono segni di coinvolgimento di carte o conti. Sarebbe coinvolto anche l'acquario SEA LIFE di Sydney, oltre ai parchi LEGOLAND all'estero.",
        "who": "Alcuni clienti dei parchi Village Roadshow. Il numero non è stato comunicato.",
        "todo": "Se il codice a barre del tuo abbonamento è coinvolto, te ne manderanno uno nuovo. Diffida di offerte sui biglietti o messaggi di rimborso inattesi."
      },
      "src": "Australasian Leisure Management",
      "u": "https://www.ausleisure.com.au/news/village-roadshow-theme-parks-confirms-customer-data-exposure-in-accesso-cyber-security-incident"
    },
    {
      "d": "2026-12-05",
      "c": "AU",
      "org": "PetSure",
      "k": "breach",
      "en": {
        "t": "PetSure veterinary claim documents accessed",
        "s": "Pet insurer PetSure found on 2 December that intruders had reached cloud storage holding veterinary claim documents. Mostly names, postal addresses, emails and phone numbers were involved, with more information in a very small number of cases. There is no sign that policies or customer accounts were accessed. PetSure handles pet insurance sold under brands such as Medibank, Bupa and HCF.",
        "who": "A limited number of pet insurance customers. PetSure has contacted those it believes are affected.",
        "todo": "If you get a message about this, check it is real using the support number in PetSure's own notice, not one in the message."
      },
      "it": {
        "t": "Consultati i documenti dei rimborsi veterinari di PetSure",
        "s": "L'assicurazione per animali PetSure ha scoperto il 2 dicembre che degli intrusi avevano raggiunto un archivio cloud con documenti dei rimborsi veterinari. Si tratta soprattutto di nomi, indirizzi, email e numeri di telefono, con altri dati in pochissimi casi. Non ci sono segni di accesso a polizze o account. PetSure gestisce polizze vendute con marchi come Medibank, Bupa e HCF.",
        "who": "Un numero limitato di clienti con assicurazione per animali. PetSure ha contattato chi ritiene coinvolto.",
        "todo": "Se ricevi un messaggio su questo, verifica che sia vero con il numero di assistenza indicato nell'avviso ufficiale di PetSure, non con quello nel messaggio."
      },
      "src": "Alias News",
      "u": "https://aliasnews.com/petsure-veterinary-claim-documents-breach/"
    },
    {
      "d": "2026-12-04",
      "c": "AU",
      "org": "Dan Murphy's",
      "k": "breach",
      "en": {
        "t": "Dan Murphy's loyalty members' details accessed",
        "s": "Dan Murphy's found on 2 December that someone had got into customer data from its My Dan's membership program. It says fewer than 0.5 percent of members may be affected, reportedly under 20,000 people. No payment details or passwords were taken and the breach is contained. Affected customers have been contacted.",
        "who": "A small share of My Dan's members, reportedly under 20,000.",
        "todo": "Be wary of texts offering free member deals that ask for a small payment. Dan Murphy's has not sent any such offer."
      },
      "it": {
        "t": "Consultati i dati dei soci fedeltà di Dan Murphy's",
        "s": "Dan Murphy's ha scoperto il 2 dicembre un accesso ai dati del suo programma fedeltà My Dan's. Dice che potrebbe essere coinvolto meno dello 0,5 per cento dei soci, secondo le fonti meno di 20.000 persone. Pagamenti e password non sono stati sottratti e la violazione è contenuta. I clienti coinvolti sono stati contattati.",
        "who": "Una piccola parte dei soci My Dan's, secondo le fonti meno di 20.000.",
        "todo": "Diffida degli SMS che offrono regali ai soci in cambio di un piccolo pagamento. Dan Murphy's non ha mandato offerte del genere."
      },
      "src": "InDaily",
      "u": "https://www.indailysa.com.au/news/just-in/2026/12/04/dan-murphys-loyalty-members-targeted-in-data-breach"
    },
    {
      "d": "2026-12-04",
      "c": "US",
      "org": "Liberty Mutual",
      "k": "breach",
      "un": true,
      "en": {
        "t": "Hackers email Liberty Mutual customers claiming to have photos of their homes",
        "s": "A group called Redwire started emailing Liberty Mutual customers, claiming it stole insurance claim records and over 250,000 photos of homes from a company that handles photo uploads in the Liberty Mutual app. Liberty Mutual is investigating and has not confirmed the claims.",
        "who": "Possibly Liberty Mutual customers who uploaded claim photos. Numbers are not confirmed.",
        "todo": "Do not reply to or pay anyone who emails you about this. Report the email to Liberty Mutual through its official website."
      },
      "it": {
        "t": "Hacker scrivono ai clienti Liberty Mutual dicendo di avere foto delle loro case",
        "s": "Un gruppo chiamato Redwire ha iniziato a scrivere ai clienti Liberty Mutual, sostenendo di aver rubato pratiche di sinistro e oltre 250.000 foto di abitazioni da una società che gestisce il caricamento delle foto nell'app Liberty Mutual. Liberty Mutual sta indagando e non ha confermato.",
        "who": "Forse i clienti Liberty Mutual che hanno caricato foto di sinistri. I numeri non sono confermati.",
        "todo": "Non rispondere e non pagare chi ti scrive su questo. Segnala l'email a Liberty Mutual tramite il sito ufficiale."
      },
      "src": "BleepingComputer",
      "u": "https://www.bleepingcomputer.com/news/security/liberty-mutual-investigates-data-breach-after-hackers-email-customers/"
    },
    {
      "d": "2026-12-03",
      "c": "US",
      "org": "DoorDash",
      "k": "breach",
      "en": {
        "t": "DoorDash says attackers using AI tools took customer contact details",
        "s": "DoorDash said attackers who used AI tools probed its systems from 22 October to 25 November and took customer names, emails, phone numbers and delivery addresses. Some driver records were also reached. Cards, passwords and full bank details were not. Have I Been Pwned later loaded about 274 million email addresses linked to the breach, which is not the same as 274 million people.",
        "who": "DoorDash customers worldwide, including Australia, and some drivers.",
        "todo": "Check your email at the breach checker on this site. DoorDash will never ask for your password or a sign in code. Expect convincing fake delivery messages."
      },
      "it": {
        "t": "DoorDash: attaccanti con strumenti di IA hanno preso i contatti dei clienti",
        "s": "DoorDash ha detto che degli attaccanti con strumenti di IA hanno sondato i suoi sistemi dal 22 ottobre al 25 novembre e hanno preso nomi, email, numeri di telefono e indirizzi di consegna dei clienti. Sono stati raggiunti anche alcuni dati dei fattorini. Carte, password e dati bancari completi no. Have I Been Pwned ha poi caricato circa 274 milioni di indirizzi email collegati, che non equivalgono a 274 milioni di persone.",
        "who": "Clienti DoorDash in tutto il mondo, Australia compresa, e alcuni fattorini.",
        "todo": "Controlla la tua email con il controllo violazioni di questo sito. DoorDash non ti chiederà mai la password o un codice di accesso. Aspettati falsi messaggi di consegna molto credibili."
      },
      "src": "BleepingComputer",
      "u": "https://www.bleepingcomputer.com/news/security/doordash-discloses-data-breach-caused-by-ai-powered-cyberattack/"
    },
    {
      "d": "2026-12-03",
      "c": "AU",
      "org": "Albury Wodonga Health",
      "k": "breach",
      "un": true,
      "en": {
        "t": "Albury Wodonga Health investigates access to internal information",
        "s": "Albury Wodonga Health said it learned of unauthorised access to internal information on 1 December and is working out what was involved. Patient care was not disrupted. The 2027 Dataleaks group later listed it and claims to hold pathology, emergency and maternity records for thousands of patients. Those claims are not confirmed.",
        "who": "Possibly patients of the Albury and Wodonga hospitals. Nothing has been confirmed.",
        "todo": "Be wary of calls or messages that mention your hospital visit, tests or a birth. Check with the hospital on its listed number."
      },
      "it": {
        "t": "Albury Wodonga Health indaga su un accesso a informazioni interne",
        "s": "Albury Wodonga Health ha detto di aver scoperto il 1° dicembre un accesso non autorizzato a informazioni interne e sta verificando cosa è coinvolto. L'assistenza ai pazienti non si è interrotta. Il gruppo 2027 Dataleaks l'ha poi elencata e sostiene di avere esami di laboratorio, accessi in pronto soccorso e dati di maternità di migliaia di pazienti. Queste affermazioni non sono confermate.",
        "who": "Forse pazienti degli ospedali di Albury e Wodonga. Nulla è confermato.",
        "todo": "Diffida di telefonate o messaggi che citano un tuo ricovero, esami o un parto. Verifica con l'ospedale al numero ufficiale."
      },
      "src": "The Border Mail",
      "u": "https://www.bordermail.com.au/story/9406482/albury-wodonga-health-investigates-cyber-security-breach/"
    },
    {
      "d": "2026-12-02",
      "c": "AU",
      "org": "Murdoch University",
      "k": "breach",
      "en": {
        "t": "Murdoch University student and staff data caught in the Turnitin breach",
        "s": "Murdoch University told students and staff that some of its data was exposed in a breach at Turnitin, the plagiarism checking service. Attackers had access to parts of Turnitin's systems for about 54 days from 1 October. Murdoch's own network was not breached and passwords were not affected. Exactly which details were taken is still being confirmed.",
        "who": "Murdoch University students and staff, and Turnitin users at other universities.",
        "todo": "Watch for phishing emails that mention Turnitin or your assignments. Log in only through your university's usual portal."
      },
      "it": {
        "t": "Dati di studenti e personale della Murdoch University nella violazione di Turnitin",
        "s": "La Murdoch University ha comunicato a studenti e personale che alcuni suoi dati sono stati esposti in una violazione di Turnitin, il servizio antiplagio. Gli attaccanti hanno avuto accesso a parti dei sistemi di Turnitin per circa 54 giorni dal 1° ottobre. La rete della Murdoch non è stata violata e le password non sono coinvolte. Quali dati siano stati presi è ancora in verifica.",
        "who": "Studenti e personale della Murdoch University, e utenti di Turnitin in altre università.",
        "todo": "Diffida delle email di phishing che citano Turnitin o i tuoi elaborati. Accedi solo dal solito portale dell'università."
      },
      "src": "Murdoch University",
      "u": "https://www.murdoch.edu.au/mymurdoch/announcements/cybersecurity-incident--turnitin"
    }
  ]
};
