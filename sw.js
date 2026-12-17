/* ExposedYet service worker: network first (always fresh when online), cached copy when offline. Same-origin only. */
const CACHE = "exposedyet-v37";
const CORE = ["./", "index.html", "check.html", "passwords.html", "link-checker.html", "phishing.html", "footprint.html", "checklist.html", "glossary.html", "about.html", "privacy.html", "terms.html", "help.html", "phone-check.html", "remove-my-data.html", "find-my-accounts.html", "scam-simulator.html", "scam-guides.html", "tools.html", "404.html",
  "assets/css/style.css?v=37", "assets/js/common.js?v=37", "assets/js/passwords.js?v=37", "assets/js/wordlist.js?v=37", "assets/js/linkcheck.js?v=37", "assets/js/scamtools.js?v=37",
  "assets/js/phishing.js?v=37", "assets/js/checklist.js?v=37", "assets/js/footprint.js?v=37", "assets/js/breachdb.js?v=37", "assets/js/glossary.js?v=37", "assets/js/home.js?v=37", "scams.html", "assets/js/scams.js?v=37", "assets/js/news.js?v=37", "assets/js/news-feed.js?v=37", "assets/js/help.js?v=37", "assets/js/cleanlink.js?v=37", "assets/js/photo.js?v=37", "assets/js/theme.js?v=37", "assets/img/sample-photo.jpg", "assets/js/phone.js?v=37", "assets/js/removal.js?v=37", "assets/js/accounts.js?v=37", "assets/js/check.js?v=37", "assets/js/homechecks.js?v=37", "assets/js/mobileapp.js?v=37", "assets/js/simulator.js?v=37", "assets/js/guides-list.js?v=37", "favicon.svg", "icon-192.png", "assets/fonts/inter-latin.woff2", "assets/fonts/jetbrains-mono-latin.woff2", "assets/js/i18n-it.js?v=37", "it/", "it/index.html", "it/check.html", "it/passwords.html", "it/link-checker.html", "it/phishing.html", "it/scams.html", "it/footprint.html", "it/checklist.html", "it/glossary.html", "it/about.html", "it/privacy.html", "it/terms.html", "it/help.html", "it/phone-check.html", "it/remove-my-data.html", "it/find-my-accounts.html", "it/tools.html", "it/scam-simulator.html", "it/guide-truffe.html"];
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
