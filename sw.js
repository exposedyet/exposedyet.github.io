/* ExposedYet service worker: network first (always fresh when online), cached copy when offline. Same-origin only. */
const CACHE = "exposedyet-v43";
const CORE = ["./", "index.html", "check.html", "passwords.html", "link-checker.html", "phishing.html", "footprint.html", "checklist.html", "glossary.html", "about.html", "privacy.html", "terms.html", "help.html", "phone-check.html", "remove-my-data.html", "scan-me.html", "find-my-accounts.html", "scam-simulator.html", "scam-guides.html", "tools.html", "404.html",
  "assets/css/style.css?v=43", "assets/js/common.js?v=43", "assets/js/passwords.js?v=43", "assets/js/wordlist.js?v=43", "assets/js/linkcheck.js?v=43", "assets/js/scamtools.js?v=43",
  "assets/js/phishing.js?v=43", "assets/js/checklist.js?v=43", "assets/js/footprint.js?v=43", "assets/js/breachdb.js?v=43", "assets/js/glossary.js?v=43", "assets/js/home.js?v=43", "scams.html", "assets/js/scams.js?v=43", "assets/js/news.js?v=43", "assets/js/news-feed.js?v=43", "assets/js/help.js?v=43", "assets/js/cleanlink.js?v=43", "assets/js/photo.js?v=43", "assets/js/theme.js?v=43", "assets/img/sample-photo.jpg", "assets/js/phone.js?v=43", "assets/js/removal.js?v=43", "assets/js/scanme.js?v=43", "assets/js/accounts.js?v=43", "assets/js/check.js?v=43", "assets/js/homechecks.js?v=43", "assets/js/mobileapp.js?v=43", "assets/js/simulator.js?v=43", "assets/js/guides-list.js?v=43", "favicon.svg", "icon-192.png", "assets/fonts/inter-latin.woff2", "assets/fonts/jetbrains-mono-latin.woff2", "assets/js/i18n-it.js?v=43", "it/", "it/index.html", "it/check.html", "it/passwords.html", "it/link-checker.html", "it/phishing.html", "it/scams.html", "it/footprint.html", "it/checklist.html", "it/glossary.html", "it/about.html", "it/privacy.html", "it/terms.html", "it/help.html", "it/phone-check.html", "it/remove-my-data.html", "it/scan-me.html", "it/find-my-accounts.html", "it/tools.html", "it/scam-simulator.html", "it/guide-truffe.html"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never touch third party requests
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: req.mode === "navigate" }).then((hit) => hit || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
